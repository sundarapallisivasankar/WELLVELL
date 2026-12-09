const crypto = require('crypto');
const asyncHandler = require('express-async-handler');
const ClientProject = require('../models/ClientProject');
const CompanyTransaction = require('../models/CompanyTransaction');
const Product = require('../models/Product');
const ProductSale = require('../models/ProductSale');
const {
  MANUAL_LEDGER_TYPES,
  resolveDirection,
  recalculateProjectFinancials,
  round2,
} = require('../utils/finance');

const clean = (v, max = 500) => String(v ?? '').trim().slice(0, max);
const generateProjectCode = () => `PRJ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

/** Validates and normalizes a manual ledger payload for create or update. */
const parseManualEntry = (body, existing = null) => {
  const type = body.type ?? existing?.type ?? 'expense';
  if (!MANUAL_LEDGER_TYPES.has(type)) {
    throw Object.assign(new Error('Unsupported manual transaction type.'), { statusCode: 400 });
  }
  const amount = body.amount !== undefined ? Number(body.amount) : existing?.amount;
  if (!Number.isFinite(amount) || amount <= 0) {
    throw Object.assign(new Error('Enter an amount greater than zero.'), { statusCode: 400 });
  }
  const description = body.description !== undefined ? clean(body.description, 500) : existing?.description;
  if (!description) {
    throw Object.assign(new Error('Transaction description is required.'), { statusCode: 400 });
  }
  const direction = resolveDirection(type, body.direction ?? existing?.direction);
  return {
    type,
    direction,
    amount: round2(amount),
    category: body.category !== undefined ? clean(body.category, 100) : (existing?.category || ''),
    description,
    clientName: body.clientName !== undefined ? clean(body.clientName, 160) : (existing?.clientName || ''),
    projectName: body.projectName !== undefined ? clean(body.projectName, 160) : (existing?.projectName || ''),
    paymentMethod: body.paymentMethod !== undefined ? clean(body.paymentMethod, 80) : (existing?.paymentMethod || ''),
    reference: body.reference !== undefined ? clean(body.reference, 160) : (existing?.reference || ''),
    transactionDate: body.transactionDate ? new Date(body.transactionDate) : (existing?.transactionDate || new Date()),
  };
};

exports.getSummary = asyncHandler(async (req, res) => {
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [ledgerAgg, projectAgg] = await Promise.all([
    CompanyTransaction.aggregate([
      {
        $facet: {
          totals: [{ $group: { _id: '$direction', amount: { $sum: '$amount' } } }],
          month: [
            { $match: { transactionDate: { $gte: monthStart } } },
            { $group: { _id: '$direction', amount: { $sum: '$amount' } } },
          ],
          byType: [{ $group: { _id: { type: '$type', direction: '$direction' }, amount: { $sum: '$amount' }, count: { $sum: 1 } } }],
        },
      },
    ]),
    ClientProject.aggregate([
      { $match: { projectStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: null,
          agreed: { $sum: '$agreedAmount' },
          paid: { $sum: '$totalPaid' },
          pending: { $sum: '$pendingAmount' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const facet = ledgerAgg[0] || {};
  const sumDir = (rows, dir) => round2(rows?.find((r) => r._id === dir)?.amount || 0);
  const credits = sumDir(facet.totals, 'credit');
  const debits = sumDir(facet.totals, 'debit');
  const proj = projectAgg[0] || { agreed: 0, paid: 0, pending: 0, count: 0 };

  res.json({
    success: true,
    data: {
      balance: round2(credits - debits),
      credits,
      debits,
      thisMonthCredits: sumDir(facet.month, 'credit'),
      thisMonthDebits: sumDir(facet.month, 'debit'),
      pendingReceivables: round2(proj.pending),
      projectsTotalAgreed: round2(proj.agreed),
      projectsTotalPaid: round2(proj.paid),
      activeProjectsCount: proj.count,
      byType: (facet.byType || []).map((row) => ({
        type: row._id.type,
        direction: row._id.direction,
        amount: round2(row.amount),
        count: row.count,
      })),
    },
  });
});

exports.listLedger = asyncHandler(async (req, res) => {
  const filter = {};
  if (['credit', 'debit'].includes(req.query.direction)) filter.direction = req.query.direction;
  if (req.query.type) filter.type = req.query.type;
  if (req.query.from || req.query.to) {
    filter.transactionDate = {};
    if (req.query.from) filter.transactionDate.$gte = new Date(req.query.from);
    if (req.query.to) {
      const to = new Date(req.query.to);
      to.setHours(23, 59, 59, 999);
      filter.transactionDate.$lte = to;
    }
  }
  if (req.query.search) {
    const rx = new RegExp(clean(req.query.search, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ description: rx }, { category: rx }, { clientName: rx }, { projectName: rx }, { reference: rx }];
  }
  const limit = Math.min(500, Math.max(10, Number(req.query.limit) || 200));
  const data = await CompanyTransaction.find(filter)
    .populate('clientProject', 'projectCode clientName projectName agreedAmount totalPaid pendingAmount')
    .populate('referral', 'referralNumber clientSnapshot')
    .sort('-transactionDate -createdAt')
    .limit(limit)
    .lean();

  res.json({ success: true, data });
});

exports.addLedgerEntry = asyncHandler(async (req, res) => {
  const payload = parseManualEntry(req.body);
  const item = await CompanyTransaction.create({ ...payload, createdBy: req.user._id });
  res.status(201).json({ success: true, data: item, message: `${payload.direction === 'credit' ? 'Income' : 'Spending'} recorded.` });
});

exports.updateLedgerEntry = asyncHandler(async (req, res) => {
  const item = await CompanyTransaction.findOne({ _id: req.params.id, type: { $in: [...MANUAL_LEDGER_TYPES] } });
  if (!item) {
    res.status(404);
    throw new Error('Editable ledger entry not found. Auto-settled project credits cannot be edited here.');
  }
  Object.assign(item, parseManualEntry(req.body, item));
  await item.save();
  res.json({ success: true, data: item, message: 'Ledger entry updated.' });
});

exports.deleteLedgerEntry = asyncHandler(async (req, res) => {
  const item = await CompanyTransaction.findOneAndDelete({ _id: req.params.id, type: { $in: [...MANUAL_LEDGER_TYPES] } });
  if (!item) {
    res.status(404);
    throw new Error('Deletable ledger entry not found.');
  }
  res.json({ success: true, message: 'Ledger entry deleted.' });
});

exports.listProjects = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  if (req.query.projectStatus) filter.projectStatus = req.query.projectStatus;
  const data = await ClientProject.find(filter).sort('-createdAt').limit(200).lean();
  res.json({ success: true, data });
});

exports.createProject = asyncHandler(async (req, res) => {
  const clientName = clean(req.body.clientName, 160);
  const projectName = clean(req.body.projectName, 160);
  if (!clientName || !projectName) {
    res.status(400);
    throw new Error('Client name and project name are required.');
  }
  const initialPayment = Number(req.body.initialPayment || 0);
  const payments = initialPayment > 0
    ? [{ amount: round2(initialPayment), paidAt: req.body.paidAt || new Date(), method: clean(req.body.paymentMethod, 80), reference: clean(req.body.reference, 160), note: 'Initial payment', recordedBy: req.user._id }]
    : [];

  const totals = recalculateProjectFinancials({
    agreedAmount: req.body.agreedAmount,
    directCosts: req.body.directCosts || 0,
    developerCost: req.body.developerCost || 0,
    payments,
  });

  const project = await ClientProject.create({
    projectCode: generateProjectCode(),
    clientName,
    clientEmail: clean(req.body.clientEmail, 160),
    clientPhone: clean(req.body.clientPhone, 40),
    organization: clean(req.body.organization, 160),
    projectName,
    category: clean(req.body.category, 80),
    ...totals,
    payments,
    notes: clean(req.body.notes, 2000),
    createdBy: req.user._id,
  });

  if (initialPayment > 0) {
    await CompanyTransaction.create({
      type: 'project-payment',
      direction: 'credit',
      amount: round2(initialPayment),
      category: 'Client project payment',
      description: `Payment for ${project.projectName} (${project.projectCode})`,
      clientName: project.clientName,
      projectName: project.projectName,
      paymentMethod: clean(req.body.paymentMethod, 80),
      reference: clean(req.body.reference, 160),
      clientProject: project._id,
      transactionDate: req.body.paidAt || new Date(),
      createdBy: req.user._id,
    });
  }

  res.status(201).json({ success: true, data: project, message: 'Client project created.' });
});

exports.updateProject = asyncHandler(async (req, res) => {
  const project = await ClientProject.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error('Client project not found.');
  }
  if (req.body.clientName !== undefined) project.clientName = clean(req.body.clientName, 160) || project.clientName;
  if (req.body.projectName !== undefined) project.projectName = clean(req.body.projectName, 160) || project.projectName;
  if (req.body.projectStatus && ['planned', 'in-progress', 'completed', 'cancelled'].includes(req.body.projectStatus)) {
    project.projectStatus = req.body.projectStatus;
  }
  if (req.body.notes !== undefined) project.notes = clean(req.body.notes, 2000);

  const totals = recalculateProjectFinancials({
    agreedAmount: req.body.agreedAmount ?? project.agreedAmount,
    directCosts: req.body.directCosts ?? project.directCosts,
    developerCost: req.body.developerCost ?? project.developerCost,
    payments: project.payments,
  });
  Object.assign(project, totals);
  await project.save();
  res.json({ success: true, data: project, message: 'Client project updated.' });
});

exports.addProjectPayment = asyncHandler(async (req, res) => {
  const project = await ClientProject.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error('Client project not found.');
  }
  const amount = Number(req.body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    res.status(400);
    throw new Error('Payment amount must be greater than zero.');
  }
  const paidAt = req.body.paidAt ? new Date(req.body.paidAt) : new Date();
  const method = clean(req.body.method, 80);
  const reference = clean(req.body.reference, 160);
  const note = clean(req.body.note, 500);

  project.payments.push({ amount: round2(amount), paidAt, method, reference, note, recordedBy: req.user._id });
  Object.assign(project, recalculateProjectFinancials({
    agreedAmount: project.agreedAmount,
    directCosts: project.directCosts,
    developerCost: project.developerCost,
    payments: project.payments,
  }));
  await project.save();

  await CompanyTransaction.create({
    type: 'project-payment',
    direction: 'credit',
    amount: round2(amount),
    category: 'Client project payment',
    description: note ? `${project.projectName} (${project.projectCode}) — ${note}` : `Payment for ${project.projectName} (${project.projectCode})`,
    clientName: project.clientName,
    projectName: project.projectName,
    paymentMethod: method,
    reference,
    clientProject: project._id,
    transactionDate: paidAt,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: project, message: 'Payment recorded and credited to company balance.' });
});

exports.listProducts = asyncHandler(async (req, res) => {
  const [products, recentSales] = await Promise.all([
    Product.find().sort('-createdAt').limit(200).lean(),
    ProductSale.find().populate('product', 'name sku').sort('-soldAt -createdAt').limit(100).lean(),
  ]);
  res.json({ success: true, data: { products, recentSales } });
});

exports.createProduct = asyncHandler(async (req, res) => {
  const name = clean(req.body.name, 160);
  if (!name) {
    res.status(400);
    throw new Error('Product name is required.');
  }
  const initialBuildCost = Math.max(0, Number(req.body.buildCost) || 0);
  const product = await Product.create({
    name,
    sku: clean(req.body.sku, 40).toUpperCase(),
    category: clean(req.body.category, 80),
    buildCost: round2(initialBuildCost),
    unitPrice: round2(Math.max(0, Number(req.body.unitPrice) || 0)),
    stock: Math.max(0, Number(req.body.stock) || 0),
    status: ['building', 'ready', 'discontinued'].includes(req.body.status) ? req.body.status : 'building',
    notes: clean(req.body.notes, 1000),
    createdBy: req.user._id,
  });

  if (initialBuildCost > 0) {
    await CompanyTransaction.create({
      type: 'product-build',
      direction: 'debit',
      amount: round2(initialBuildCost),
      category: 'Product manufacturing',
      description: `Initial build cost for ${product.name}`,
      projectName: product.name,
      product: product._id,
      transactionDate: new Date(),
      createdBy: req.user._id,
    });
  }

  res.status(201).json({ success: true, data: product, message: 'Product created.' });
});

exports.addProductBuildCost = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }
  const amount = Number(req.body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    res.status(400);
    throw new Error('Build cost amount must be greater than zero.');
  }
  const description = clean(req.body.description, 500) || `Build cost for ${product.name}`;
  product.buildCost = round2(product.buildCost + amount);
  if (req.body.addStock) product.stock += Math.max(0, Number(req.body.addStock) || 0);
  await product.save();

  await CompanyTransaction.create({
    type: 'product-build',
    direction: 'debit',
    amount: round2(amount),
    category: clean(req.body.category, 100) || 'Product manufacturing',
    description,
    projectName: product.name,
    product: product._id,
    transactionDate: req.body.transactionDate ? new Date(req.body.transactionDate) : new Date(),
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: product, message: 'Build cost debited from company balance.' });
});

exports.recordProductSale = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }
  const buyerName = clean(req.body.buyerName, 160);
  const quantity = Math.max(1, Number(req.body.quantity) || 1);
  const totalAmount = Number(req.body.totalAmount ?? quantity * product.unitPrice);
  if (!buyerName) {
    res.status(400);
    throw new Error('Buyer name is required.');
  }
  if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
    res.status(400);
    throw new Error('Sale total must be greater than zero.');
  }

  const soldAt = req.body.soldAt ? new Date(req.body.soldAt) : new Date();
  const sale = await ProductSale.create({
    product: product._id,
    buyerName,
    quantity,
    unitPrice: round2(totalAmount / quantity),
    totalAmount: round2(totalAmount),
    method: clean(req.body.method, 80),
    reference: clean(req.body.reference, 160),
    note: clean(req.body.note, 500),
    soldAt,
    recordedBy: req.user._id,
  });

  product.unitsSold += quantity;
  product.totalRevenue = round2(product.totalRevenue + totalAmount);
  product.stock = Math.max(0, product.stock - quantity);
  await product.save();

  await CompanyTransaction.create({
    type: 'product-sale',
    direction: 'credit',
    amount: round2(totalAmount),
    category: 'Product sales',
    description: `Sold ${quantity} × ${product.name} to ${buyerName}`,
    clientName: buyerName,
    projectName: product.name,
    paymentMethod: clean(req.body.method, 80),
    reference: clean(req.body.reference, 160),
    product: product._id,
    transactionDate: soldAt,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: { product, sale }, message: 'Sale recorded and credited to company balance.' });
});
