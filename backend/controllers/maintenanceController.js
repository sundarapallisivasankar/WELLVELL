const asyncHandler = require('express-async-handler');
const MaintenanceProject = require('../models/MaintenanceProject');
const CompanyTransaction = require('../models/CompanyTransaction');
const { suspendProject, resumeProject } = require('../services/maintenanceService');
const { round2 } = require('../utils/finance');

const clean = (v, max = 300) => String(v ?? '').trim().slice(0, max);

const sanitizeProject = (doc) => {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const key = obj.renderApiKey || '';
  delete obj.renderApiKey;
  return {
    ...obj,
    hasRenderApiKey: Boolean(key),
    renderApiKeyMasked: key ? `••••${key.slice(-4)}` : '',
  };
};

exports.listProjects = asyncHandler(async (req, res) => {
  const items = await MaintenanceProject.find().select('+renderApiKey').sort('nextDueAt -createdAt').lean();
  res.json({ success: true, data: items.map(sanitizeProject) });
});

exports.createProject = asyncHandler(async (req, res) => {
  const projectName = clean(req.body.projectName, 160);
  const clientName = clean(req.body.clientName, 160);
  if (!projectName || !clientName) {
    res.status(400);
    throw new Error('Project name and client name are required.');
  }
  const monthlyFee = Number(req.body.monthlyFee);
  if (!Number.isFinite(monthlyFee) || monthlyFee < 0) {
    res.status(400);
    throw new Error('Enter a valid monthly maintenance fee.');
  }
  const billingCycleDays = Math.max(1, Number(req.body.billingCycleDays) || 30);
  const nextDueAt = req.body.nextDueAt
    ? new Date(req.body.nextDueAt)
    : new Date(Date.now() + billingCycleDays * 86400000);

  const project = await MaintenanceProject.create({
    projectName,
    clientName,
    clientEmail: clean(req.body.clientEmail, 160),
    frontendUrl: clean(req.body.frontendUrl, 300),
    backendUrl: clean(req.body.backendUrl, 300),
    renderServiceId: clean(req.body.renderServiceId, 120),
    renderApiKey: clean(req.body.renderApiKey, 200),
    monthlyFee: round2(monthlyFee),
    billingCycleDays,
    nextDueAt,
    autoShutdown: req.body.autoShutdown !== false,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: sanitizeProject(project), message: 'Maintenance project added.' });
});

exports.updateProject = asyncHandler(async (req, res) => {
  const project = await MaintenanceProject.findById(req.params.id).select('+renderApiKey');
  if (!project) {
    res.status(404);
    throw new Error('Maintenance project not found.');
  }
  if (req.body.projectName !== undefined) project.projectName = clean(req.body.projectName, 160) || project.projectName;
  if (req.body.clientName !== undefined) project.clientName = clean(req.body.clientName, 160) || project.clientName;
  if (req.body.clientEmail !== undefined) project.clientEmail = clean(req.body.clientEmail, 160);
  if (req.body.frontendUrl !== undefined) project.frontendUrl = clean(req.body.frontendUrl, 300);
  if (req.body.backendUrl !== undefined) project.backendUrl = clean(req.body.backendUrl, 300);
  if (req.body.renderServiceId !== undefined) project.renderServiceId = clean(req.body.renderServiceId, 120);
  if (req.body.renderApiKey && !String(req.body.renderApiKey).startsWith('••••')) {
    project.renderApiKey = clean(req.body.renderApiKey, 200);
  }
  if (req.body.monthlyFee !== undefined) {
    const fee = Number(req.body.monthlyFee);
    if (!Number.isFinite(fee) || fee < 0) {
      res.status(400);
      throw new Error('Enter a valid monthly fee.');
    }
    project.monthlyFee = round2(fee);
  }
  if (req.body.billingCycleDays !== undefined) {
    project.billingCycleDays = Math.max(1, Number(req.body.billingCycleDays) || 30);
  }
  if (req.body.nextDueAt) project.nextDueAt = new Date(req.body.nextDueAt);
  if (req.body.autoShutdown !== undefined) project.autoShutdown = !!req.body.autoShutdown;

  await project.save();
  res.json({ success: true, data: sanitizeProject(project), message: 'Maintenance project updated.' });
});

exports.deleteProject = asyncHandler(async (req, res) => {
  const deleted = await MaintenanceProject.findByIdAndDelete(req.params.id);
  if (!deleted) {
    res.status(404);
    throw new Error('Maintenance project not found.');
  }
  res.json({ success: true, message: 'Maintenance project deleted.' });
});

exports.recordPaymentAndRevoke = asyncHandler(async (req, res) => {
  const project = await MaintenanceProject.findById(req.params.id).select('+renderApiKey');
  if (!project) {
    res.status(404);
    throw new Error('Maintenance project not found.');
  }
  const amount = round2(req.body.amount !== undefined ? Number(req.body.amount) : project.monthlyFee);
  if (!Number.isFinite(amount) || amount <= 0) {
    res.status(400);
    throw new Error('Maintenance payment amount must be greater than zero.');
  }

  const now = new Date();
  const baseDate = project.status === 'suspended' ? now.getTime() : Math.max(now.getTime(), new Date(project.nextDueAt).getTime());
  project.lastPaidAt = now;
  project.nextDueAt = new Date(baseDate + project.billingCycleDays * 86400000);

  await CompanyTransaction.create({
    type: 'maintenance-fee',
    direction: 'credit',
    amount,
    category: 'Monthly maintenance fee',
    description: `Maintenance fee for ${project.projectName} (${project.clientName})`,
    clientName: project.clientName,
    projectName: project.projectName,
    paymentMethod: clean(req.body.method, 80),
    reference: clean(req.body.reference, 160),
    transactionDate: now,
    createdBy: req.user._id,
  });

  if (project.status === 'suspended' || req.body.resume === true) {
    await resumeProject(project, 'Payment received — backend resumed and timer restarted.');
  } else {
    project.lastActionNote = 'Payment received — timer extended.';
    project.lastActionAt = now;
    await project.save();
  }

  res.json({
    success: true,
    data: sanitizeProject(project),
    message: 'Maintenance fee added to Company Balance and timer restarted.',
  });
});

exports.suspendNow = asyncHandler(async (req, res) => {
  const project = await MaintenanceProject.findById(req.params.id).select('+renderApiKey');
  if (!project) {
    res.status(404);
    throw new Error('Maintenance project not found.');
  }
  await suspendProject(project, 'Manually suspended by admin.');
  res.json({ success: true, data: sanitizeProject(project), message: 'Backend suspended.' });
});

exports.resumeNow = asyncHandler(async (req, res) => {
  const project = await MaintenanceProject.findById(req.params.id).select('+renderApiKey');
  if (!project) {
    res.status(404);
    throw new Error('Maintenance project not found.');
  }
  await resumeProject(project, 'Manually resumed by admin.');
  res.json({ success: true, data: sanitizeProject(project), message: 'Backend resumed.' });
});
