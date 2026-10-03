const asyncHandler = require('express-async-handler');
const crypto = require('crypto');
const Employee = require('../models/Employee');
const User = require('../models/User');
const Referral = require('../models/Referral');
const Commission = require('../models/Commission');
const CompanyTransaction = require('../models/CompanyTransaction');
const Announcement = require('../models/Announcement');
const EmailTemplate = require('../models/EmailTemplate');
const { sendTemplatedEmail } = require('../services/emailService');

const clean = (v, max = 1000) => String(v ?? '').trim().slice(0, max);
const referralCode = () => `WV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
const tempPassword = () => `${crypto.randomBytes(7).toString('base64url')}!7a`;
const employeeFor = async (user) => {
  const employee = await Employee.findOne({ $or: [{ portalUser: user._id }, { _id: user.employee }] });
  if (!employee) throw Object.assign(new Error('Employee profile not found'), { statusCode: 404 });
  return employee;
};

exports.ensureReferralCode = async (employee) => {
  if (!employee.referralCode) { employee.referralCode = referralCode(); await employee.save(); }
  return employee.referralCode;
};

exports.adminDashboard = asyncHandler(async (req, res) => {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const [today, totals, commissionTotals, ledger] = await Promise.all([
    Referral.countDocuments({ createdAt: { $gte: start } }),
    Referral.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$projectRevenue' }, profit: { $sum: '$netCompanyProfit' } } }]),
    Commission.aggregate([{ $group: { _id: '$status', amount: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    CompanyTransaction.aggregate([{ $group: { _id: '$direction', amount: { $sum: '$amount' } } }]),
  ]);
  const credits = ledger.find((x) => x._id === 'credit')?.amount || 0;
  const debits = ledger.find((x) => x._id === 'debit')?.amount || 0;
  res.json({ success: true, data: { today, referrals: totals, commissions: commissionTotals, company: { credits, debits, balance: credits - debits } } });
});

exports.listReferrals = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = Math.min(100, Math.max(10, Number(req.query.limit) || 25));
  const filter = {}; if (req.query.status) filter.status = req.query.status; if (req.query.employee) filter.employee = req.query.employee;
  const [data, total] = await Promise.all([
    Referral.find(filter).populate('employee', 'employeeId name referralCode').populate('quote', 'fullName email projectType status').sort('-createdAt').skip((page - 1) * limit).limit(limit).lean(),
    Referral.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

exports.updateReferral = asyncHandler(async (req, res) => {
  const referral = await Referral.findById(req.params.id);
  if (!referral) { res.status(404); throw new Error('Referral not found'); }
  const allowedStatuses = Referral.schema.path('status').enumValues;
  if (req.body.status && allowedStatuses.includes(req.body.status) && req.body.status !== referral.status) {
    referral.status = req.body.status; referral.history.push({ status: referral.status, note: clean(req.body.note, 500), by: req.user._id });
    if (referral.status === 'project-completed') referral.completedAt = new Date();
    if (referral.status === 'client-paid') referral.clientPaidAt = new Date();
  }
  ['projectRevenue', 'projectCosts', 'developerCost'].forEach((key) => { if (req.body[key] != null) referral[key] = Math.max(0, Number(req.body[key]) || 0); });
  referral.netCompanyProfit = Math.max(0, referral.projectRevenue - referral.projectCosts - referral.developerCost);
  referral.notes = req.body.notes === undefined ? referral.notes : clean(req.body.notes, 3000);
  await referral.save();
  res.json({ success: true, data: referral });
});

exports.createCommission = asyncHandler(async (req, res) => {
  const referral = await Referral.findById(req.params.id).populate('employee');
  if (!referral?.employee) { res.status(400); throw new Error('This referral is independent and has no ambassador commission'); }
  if (!referral.completedAt || !referral.clientPaidAt) { res.status(409); throw new Error('Project completion and client payment must both be confirmed'); }
  const existing = await Commission.findOne({ referral: referral._id });
  if (existing) { res.status(409); throw new Error('Commission already exists for this referral'); }
  const completed = await Referral.countDocuments({ employee: referral.employee._id, completedAt: { $ne: null }, clientPaidAt: { $ne: null }, _id: { $ne: referral._id } });
  const rate = completed >= 10 ? 10 : completed >= 5 ? 7 : 5;
  const amount = Math.round(referral.netCompanyProfit * rate) / 100;
  const commission = await Commission.create({ employee: referral.employee._id, referral: referral._id, basisAmount: referral.netCompanyProfit, rate, amount });
  referral.companyRetainedProfit = Math.max(0, referral.netCompanyProfit - amount); referral.status = 'commission-approved';
  referral.history.push({ status: referral.status, note: `Commission created at ${rate}%`, by: req.user._id }); await referral.save();
  await CompanyTransaction.create({ type: 'project-profit', direction: 'credit', amount: referral.companyRetainedProfit, category: 'Net project profit', description: `Retained profit for ${referral.referralNumber}`, referral: referral._id, commission: commission._id, createdBy: req.user._id });
  res.status(201).json({ success: true, data: commission });
});

exports.listCommissions = asyncHandler(async (req, res) => {
  const filter = {}; if (req.query.status) filter.status = req.query.status; if (req.query.employee) filter.employee = req.query.employee;
  const data = await Commission.find(filter).populate('employee', 'employeeId name payout').populate('referral', 'referralNumber clientSnapshot').sort('-createdAt').lean();
  res.json({ success: true, data });
});

exports.updateCommission = asyncHandler(async (req, res) => {
  const commission = await Commission.findById(req.params.id);
  if (!commission) { res.status(404); throw new Error('Commission not found'); }
  const allowed = ['approved', 'scheduled', 'paid', 'cancelled', 'disputed'];
  if (req.body.status && allowed.includes(req.body.status)) commission.status = req.body.status;
  commission.paymentMethod = clean(req.body.paymentMethod, 80) || commission.paymentMethod;
  commission.transactionReference = clean(req.body.transactionReference, 160) || commission.transactionReference;
  commission.notes = req.body.notes === undefined ? commission.notes : clean(req.body.notes, 1000);
  if (commission.status === 'approved') { commission.approvedAt = new Date(); commission.approvedBy = req.user._id; }
  if (commission.status === 'paid' && !commission.paidAt) {
    commission.paidAt = new Date(); commission.paidBy = req.user._id;
    await Referral.findByIdAndUpdate(commission.referral, { status: 'commission-paid', $push: { history: { status: 'commission-paid', note: 'Commission payment recorded', by: req.user._id } } });
  }
  await commission.save(); res.json({ success: true, data: commission });
});

exports.listLedger = asyncHandler(async (req, res) => { const data = await CompanyTransaction.find().sort('-transactionDate').limit(500).lean(); res.json({ success: true, data }); });
exports.addExpense = asyncHandler(async (req, res) => {
  const type = ['expense', 'maintenance', 'adjustment'].includes(req.body.type) ? req.body.type : 'expense';
  const item = await CompanyTransaction.create({ type, direction: 'debit', amount: Math.max(0, Number(req.body.amount) || 0), category: clean(req.body.category, 100), description: clean(req.body.description, 500), transactionDate: req.body.transactionDate || new Date(), createdBy: req.user._id });
  res.status(201).json({ success: true, data: item });
});

exports.createPortalAccount = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) { res.status(404); throw new Error('Employee not found'); }
  if (employee.portalUser) { res.status(409); throw new Error('Portal account already exists'); }
  const password = tempPassword();
  const user = await User.create({ name: employee.name, email: clean(req.body.email || employee.personalEmail, 254).toLowerCase(), password, role: 'employee', employee: employee._id, mustChangePassword: true });
  employee.portalUser = user._id; await exports.ensureReferralCode(employee);
  const template = await EmailTemplate.findOne({ key: 'employee_onboarding' });
  if (template) await sendTemplatedEmail({ template, to: user.email, data: { employeeName: employee.name, employeeId: employee.employeeId, loginEmail: user.email, temporaryPassword: password, portalUrl: `${process.env.CLIENT_URL || 'https://wellvell.tech'}/portal/${employee.employeeId}` } });
  res.status(201).json({ success: true, data: { userId: user._id, email: user.email, temporaryPassword: password, referralCode: employee.referralCode } });
});

exports.setEmployeeAccess = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee?.portalUser) { res.status(404); throw new Error('Employee portal account not found'); }
  const active = !!req.body.active;
  await User.findByIdAndUpdate(employee.portalUser, { isActive: active, $inc: { tokenVersion: 1 } });
  res.json({ success: true, message: active ? 'Portal access enabled' : 'Portal access blocked' });
});

exports.portalOverview = asyncHandler(async (req, res) => {
  const employee = await employeeFor(req.user); await exports.ensureReferralCode(employee);
  const [referrals, commissions, announcements] = await Promise.all([
    Referral.find({ employee: employee._id }).select('referralNumber clientSnapshot status createdAt').sort('-createdAt').lean(),
    Commission.find({ employee: employee._id }).select('amount rate status paidAt createdAt referral').sort('-createdAt').lean(),
    Announcement.find({ $or: [{ audience: 'all-employees' }, { audience: 'campus-ambassadors' }], $and: [{ $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] }] }).select('-reads').sort({ pinned: -1, publishedAt: -1 }).limit(30).lean(),
  ]);
  res.json({ success: true, data: { employee, account: { email: req.user.email, mustChangePassword: req.user.mustChangePassword, notificationPreferences: req.user.notificationPreferences }, referrals, commissions, announcements, referralUrl: `${process.env.CLIENT_URL || 'https://wellvell.tech'}/quote?ref=${employee.referralCode}` } });
});

exports.updateOwnProfile = asyncHandler(async (req, res) => {
  const employee = await employeeFor(req.user);
  if (req.body.name) employee.name = clean(req.body.name, 120); if (req.body.phone !== undefined) employee.phone = clean(req.body.phone, 30);
  const profile = req.body.profile || {}; ['institution', 'course', 'graduationYear', 'address', 'emergencyContact', 'profilePhoto'].forEach((k) => { if (profile[k] !== undefined) employee.profile[k] = clean(profile[k], k === 'address' ? 500 : 200); });
  const payout = req.body.payout || {}; ['upiId', 'paymentNumber', 'provider'].forEach((k) => { if (payout[k] !== undefined) employee.payout[k] = clean(payout[k], 120); });
  await employee.save(); await User.findByIdAndUpdate(req.user._id, { name: employee.name, phone: employee.phone, notificationPreferences: req.body.notificationPreferences || req.user.notificationPreferences });
  res.json({ success: true, data: employee });
});

exports.exportCommissionStatement = asyncHandler(async (req, res) => {
  const employee = await employeeFor(req.user); const rows = await Commission.find({ employee: employee._id }).populate('referral', 'referralNumber clientSnapshot').sort('-createdAt').lean();
  const csv = ['Referral,Client,Rate,Basis,Commission,Status,Created,Paid', ...rows.map((x) => [x.referral?.referralNumber, x.referral?.clientSnapshot?.name, `${x.rate}%`, x.basisAmount, x.amount, x.status, x.createdAt?.toISOString(), x.paidAt?.toISOString() || ''].map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(','))].join('\n');
  res.set({ 'Content-Type': 'text/csv', 'Content-Disposition': `attachment; filename="${employee.employeeId}-commissions.csv"` }).send(csv);
});

exports.listAnnouncements = asyncHandler(async (req, res) => { const data = await Announcement.find().sort({ pinned: -1, publishedAt: -1 }).lean(); res.json({ success: true, data }); });
exports.createAnnouncement = asyncHandler(async (req, res) => { const item = await Announcement.create({ title: clean(req.body.title, 180), body: clean(req.body.body, 10000), audience: req.body.audience, pinned: !!req.body.pinned, expiresAt: req.body.expiresAt || null, createdBy: req.user._id }); res.status(201).json({ success: true, data: item }); });
