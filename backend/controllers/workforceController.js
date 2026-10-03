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
const { calculateSettlement } = require('../utils/finance');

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

const settleReferral = async (referral, userId) => {
  if (!referral.completedAt || !referral.clientPaidAt) return { settled: false, commission: null };
  const existingCommission = await Commission.findOne({ referral: referral._id });
  const financialChanged = existingCommission && (existingCommission.basisAmount !== referral.netCompanyProfit);
  if (financialChanged && existingCommission.status === 'paid') {
    throw Object.assign(new Error('This commission is already paid. Add a finance adjustment instead of changing settled project values.'), { statusCode: 409 });
  }
  const completedCount = referral.employee ? await Referral.countDocuments({ employee: referral.employee, completedAt: { $ne: null }, clientPaidAt: { $ne: null }, _id: { $ne: referral._id } }) : 0;
  const settlement = calculateSettlement({ revenue: referral.projectRevenue, projectCosts: referral.projectCosts, developerCost: referral.developerCost, completedCount, hasEmployee: !!referral.employee });
  referral.developerCost = settlement.developerCost;
  referral.netCompanyProfit = settlement.netProfit;
  referral.companyRetainedProfit = settlement.retainedProfit;
  let commission = null;
  if (referral.employee) {
    commission = await Commission.findOneAndUpdate(
      { referral: referral._id },
      { $set: { employee: referral.employee, basisAmount: settlement.netProfit, rate: settlement.rate, amount: settlement.commissionAmount, currency: 'INR' }, $setOnInsert: { status: 'eligible' } },
      { upsert: true, new: true, runValidators: true }
    );
  }
  await CompanyTransaction.findOneAndUpdate(
    { referral: referral._id, type: 'project-profit' },
    { $set: { direction: 'credit', amount: settlement.retainedProfit, category: 'Net project profit', description: `Retained profit for ${referral.referralNumber}`, commission: commission?._id || null, transactionDate: referral.clientPaidAt, createdBy: userId } },
    { upsert: true, new: true, runValidators: true }
  );
  if (!referral.history.some((entry) => entry.status === 'settled')) referral.history.push({ status: 'settled', note: referral.employee ? `Commission calculated at ${settlement.rate}% and company profit credited.` : 'Independent project profit credited.', by: userId });
  await referral.save();
  return { settled: true, commission, settlement };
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
  const existingCommission = await Commission.findOne({ referral: referral._id });
  const financialKeys = ['projectRevenue', 'projectCosts', 'developerCost'];
  const changesPaidSettlement = existingCommission?.status === 'paid' && financialKeys.some((key) => req.body[key] != null && Number(req.body[key]) !== referral[key]);
  if (changesPaidSettlement) { res.status(409); throw new Error('This commission is already paid. Add a company adjustment instead of rewriting settled project values.'); }
  const allowedStatuses = Referral.schema.path('status').enumValues;
  if (req.body.status && !allowedStatuses.includes(req.body.status)) { res.status(400); throw new Error('Select a valid referral status.'); }
  if (existingCommission && req.body.status && !['client-paid', 'commission-approved', 'commission-paid'].includes(req.body.status)) { res.status(409); throw new Error('This referral is already financially settled. Update or cancel its commission instead of moving the referral backward.'); }
  if (req.body.status && allowedStatuses.includes(req.body.status) && req.body.status !== referral.status) {
    referral.status = req.body.status; referral.history.push({ status: referral.status, note: clean(req.body.note, 500), by: req.user._id });
    if (referral.status === 'project-completed') referral.completedAt = referral.completedAt || new Date();
    if (referral.status === 'client-paid') { referral.completedAt = referral.completedAt || new Date(); referral.clientPaidAt = referral.clientPaidAt || new Date(); }
  }
  if (req.body.status === 'client-paid') { referral.completedAt = referral.completedAt || new Date(); referral.clientPaidAt = referral.clientPaidAt || new Date(); }
  ['projectRevenue', 'projectCosts'].forEach((key) => { if (req.body[key] != null) referral[key] = Math.max(0, Number(req.body[key]) || 0); });
  if (req.body.developerCostOverridden === false) {
    referral.developerCostOverridden = false;
    referral.developerCost = Math.max(0, Math.round((referral.projectRevenue - referral.projectCosts) * 50) / 100);
  } else if (req.body.developerCost != null) {
    referral.developerCost = Math.max(0, Number(req.body.developerCost) || 0);
    referral.developerCostOverridden = req.body.developerCostOverridden !== undefined ? !!req.body.developerCostOverridden : true;
  } else if (!referral.developerCostOverridden) {
    referral.developerCost = Math.max(0, Math.round((referral.projectRevenue - referral.projectCosts) * 50) / 100);
  }
  referral.netCompanyProfit = Math.max(0, referral.projectRevenue - referral.projectCosts - referral.developerCost);
  referral.notes = req.body.notes === undefined ? referral.notes : clean(req.body.notes, 3000);
  if (referral.completedAt && referral.clientPaidAt) calculateSettlement({ revenue: referral.projectRevenue, projectCosts: referral.projectCosts, developerCost: referral.developerCost, completedCount: 0, hasEmployee: !!referral.employee });
  await referral.save();
  const result = await settleReferral(referral, req.user._id);
  res.json({ success: true, data: referral, settlement: result.settled ? result.settlement : null, message: result.settled ? 'Referral saved. Commission and company profit were updated.' : 'Referral saved.' });
});

exports.createCommission = asyncHandler(async (req, res) => {
  const referral = await Referral.findById(req.params.id).populate('employee');
  if (!referral?.employee) { res.status(400); throw new Error('This referral is independent and has no ambassador commission'); }
  if (!referral.completedAt || !referral.clientPaidAt) { res.status(409); throw new Error('Project completion and client payment must both be confirmed'); }
  const result = await settleReferral(referral, req.user._id);
  res.status(200).json({ success: true, data: result.commission, settlement: result.settlement, message: 'Commission and company profit are up to date.' });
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
  const amount = Number(req.body.amount); const description = clean(req.body.description, 500);
  if (!Number.isFinite(amount) || amount <= 0) { res.status(400); throw new Error('Enter a spending amount greater than zero.'); }
  if (!description) { res.status(400); throw new Error('Spending description is required.'); }
  const item = await CompanyTransaction.create({ type, direction: 'debit', amount, category: clean(req.body.category, 100), description, transactionDate: req.body.transactionDate || new Date(), createdBy: req.user._id });
  res.status(201).json({ success: true, data: item });
});
exports.updateExpense = asyncHandler(async (req, res) => {
  const item = await CompanyTransaction.findOne({ _id: req.params.id, type: { $in: ['expense', 'maintenance', 'adjustment'] } });
  if (!item) { res.status(404); throw new Error('Editable spending record not found. Project-profit credits cannot be edited here.'); }
  if (req.body.amount !== undefined) { const amount = Number(req.body.amount); if (!Number.isFinite(amount) || amount <= 0) { res.status(400); throw new Error('Enter an amount greater than zero.'); } item.amount = amount; }
  if (req.body.type && ['expense', 'maintenance', 'adjustment'].includes(req.body.type)) item.type = req.body.type;
  if (req.body.category !== undefined) item.category = clean(req.body.category, 100);
  if (req.body.description !== undefined) item.description = clean(req.body.description, 500);
  if (req.body.transactionDate) item.transactionDate = req.body.transactionDate;
  await item.save(); res.json({ success: true, data: item, message: 'Spending updated.' });
});
exports.deleteExpense = asyncHandler(async (req, res) => {
  const item = await CompanyTransaction.findOneAndDelete({ _id: req.params.id, type: { $in: ['expense', 'maintenance', 'adjustment'] } });
  if (!item) { res.status(404); throw new Error('Deletable spending record not found. Project-profit credits cannot be deleted here.'); }
  res.json({ success: true, message: 'Spending deleted.' });
});

exports.createPortalAccount = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) { res.status(404); throw new Error('Employee not found'); }
  if (employee.portalUser) {
    const linkedUser = await User.findById(employee.portalUser);
    if (linkedUser) { res.status(409); throw new Error('Portal access already exists. Use reset password or access controls.'); }
    employee.portalUser = undefined;
  }
  const email = clean(req.body.email || employee.workEmail || employee.personalEmail, 254).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) { res.status(400); throw new Error('Enter a valid portal login email.'); }
  const emailOwner = await User.findOne({ email });
  if (emailOwner) { res.status(409); throw new Error(emailOwner.employee?.equals(employee._id) ? 'This employee already has a portal account. Refresh the employee record.' : 'This email already belongs to another account. Use a different portal email.'); }
  const password = tempPassword();
  const user = await User.create({ name: employee.name, email, password, role: 'employee', employee: employee._id, mustChangePassword: true });
  employee.portalUser = user._id;
  try { await exports.ensureReferralCode(employee); } catch (error) { await User.findByIdAndDelete(user._id); throw error; }
  const template = await EmailTemplate.findOne({ key: 'employee_onboarding' });
  const delivery = template ? await sendTemplatedEmail({ template, to: user.email, data: { employeeName: employee.name, employeeId: employee.employeeId, loginEmail: user.email, temporaryPassword: password, portalUrl: `${process.env.CLIENT_URL || 'https://wellvell.tech'}/portal/${employee.employeeId}` } }) : { sent: false, reason: 'onboarding-template-missing' };
  res.status(201).json({ success: true, data: { userId: user._id, email: user.email, temporaryPassword: password, referralCode: employee.referralCode, emailSent: delivery.sent }, message: delivery.sent ? 'Portal created and onboarding email sent.' : 'Portal created, but the onboarding email was not delivered. Share the temporary password securely.' });
});

exports.resetEmployeePassword = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee?.portalUser) { res.status(404); throw new Error('Create portal access before resetting a password.'); }
  const portalUser = await User.findById(employee.portalUser).select('+password +tokenVersion');
  if (!portalUser) { res.status(404); throw new Error('The linked portal account is missing. Contact support to repair the employee link.'); }
  const password = tempPassword();
  portalUser.password = password; portalUser.mustChangePassword = true; portalUser.isActive = true; portalUser.tokenVersion = (portalUser.tokenVersion || 0) + 1;
  await portalUser.save();
  const template = await EmailTemplate.findOne({ key: 'employee_onboarding' });
  const delivery = template ? await sendTemplatedEmail({ template, to: portalUser.email, data: { employeeName: employee.name, employeeId: employee.employeeId, loginEmail: portalUser.email, temporaryPassword: password, portalUrl: `${process.env.CLIENT_URL || 'https://wellvell.tech'}/portal/${employee.employeeId}` } }) : { sent: false };
  res.json({ success: true, data: { email: portalUser.email, temporaryPassword: password, emailSent: delivery.sent }, message: delivery.sent ? 'Sessions revoked, password reset and email sent.' : 'Sessions revoked and password reset, but email delivery failed. Share the temporary password securely.' });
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
    Announcement.find({ audience: { $in: /campus ambassador/i.test(employee.jobTitle) ? ['all-employees', 'campus-ambassadors'] : ['all-employees'] }, $and: [{ $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] }] }).select('-reads').sort({ pinned: -1, publishedAt: -1 }).limit(30).lean(),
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
const announcementPayload = (body) => {
  const linkUrl = clean(body.linkUrl, 1000);
  if (linkUrl) { try { const url = new URL(linkUrl); if (!['http:', 'https:'].includes(url.protocol)) throw new Error(); } catch { throw Object.assign(new Error('Announcement link must be a valid HTTP or HTTPS URL.'), { statusCode: 400 }); } }
  return { title: clean(body.title, 180), body: clean(body.body, 10000), audience: body.audience === 'campus-ambassadors' ? body.audience : 'all-employees', pinned: !!body.pinned, linkUrl, linkLabel: clean(body.linkLabel, 80), expiresAt: body.expiresAt || null };
};
exports.createAnnouncement = asyncHandler(async (req, res) => { const payload = announcementPayload(req.body); if (!payload.title || !payload.body) { res.status(400); throw new Error('Announcement title and message are required.'); } const item = await Announcement.create({ ...payload, createdBy: req.user._id }); res.status(201).json({ success: true, data: item, message: 'Announcement published.' }); });
exports.updateAnnouncement = asyncHandler(async (req, res) => { const payload = announcementPayload(req.body); if (!payload.title || !payload.body) { res.status(400); throw new Error('Announcement title and message are required.'); } const item = await Announcement.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true }); if (!item) { res.status(404); throw new Error('Announcement not found.'); } res.json({ success: true, data: item, message: 'Announcement updated.' }); });
exports.deleteAnnouncement = asyncHandler(async (req, res) => { const item = await Announcement.findByIdAndDelete(req.params.id); if (!item) { res.status(404); throw new Error('Announcement not found.'); } res.json({ success: true, message: 'Announcement deleted.' }); });
