const asyncHandler = require('express-async-handler');
const EmailTemplate = require('../models/EmailTemplate');
const { sendTemplatedEmail } = require('../services/emailService');
const { renderBrandedEmail } = require('../services/emailBrand');
const { success, created } = require('../utils/apiResponse');

// Sample data used for previews / test sends so an admin can see
// realistic output without needing a real lead on hand.
const SAMPLE_DATA = {
  clientName: 'Aravind',
  projectType: 'Web Application',
  projectName: 'Wellvell Client Portal',
  amount: '₹45,000',
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN'),
  paymentLink: 'https://wellvell.com/pay/sample-invoice',
  employeeName: 'Nekkanti Lasya Snehitha',
  employeeId: 'WV-2026-0002',
  loginEmail: 'employee@example.com',
  temporaryPassword: 'Temporary!27',
  portalUrl: 'https://wellvell.tech/portal/WV-2026-0002',
};

// Turns a display name into a stable, unique key (e.g. "Project Kickoff!"
// -> "project_kickoff", or "project_kickoff_2" if that's already taken).
const slugifyKey = async (name) => {
  const base = String(name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'template';

  let key = base;
  let suffix = 2;
  while (await EmailTemplate.findOne({ key })) {
    key = `${base}_${suffix}`;
    suffix += 1;
  }
  return key;
};

// GET /api/email-templates — admin
exports.getEmailTemplates = asyncHandler(async (req, res) => {
  const templates = await EmailTemplate.find().sort('key');
  success(res, 200, templates, { count: templates.length });
});

// POST /api/email-templates — admin, write only. Lets an admin add a
// custom template beyond the 3 core lifecycle ones; key is derived
// from the name so the admin never has to think about identifiers.
exports.createEmailTemplate = asyncHandler(async (req, res) => {
  const { name, description, subject, heading, body, ctaLabel, ctaUrl, placeholders } = req.body;
  if (!name || !subject || !heading || !body) {
    res.statusCode = 400;
    throw new Error('name, subject, heading and body are required');
  }

  const key = await slugifyKey(name);
  const template = await EmailTemplate.create({
    key,
    name,
    description,
    subject,
    heading,
    body,
    ctaLabel,
    ctaUrl,
    placeholders: Array.isArray(placeholders) ? placeholders : [],
  });
  created(res, template);
});

// DELETE /api/email-templates/:key — admin, write only. The 3 core
// lifecycle templates can't be deleted since the quote/contact
// send-flow assumes they exist.
exports.deleteEmailTemplate = asyncHandler(async (req, res) => {
  const template = await EmailTemplate.findOne({ key: req.params.key });
  if (!template) {
    res.statusCode = 404;
    throw new Error('Email template not found');
  }
  if (template.isCore) {
    res.statusCode = 400;
    throw new Error('This is a core lifecycle template and cannot be deleted.');
  }
  await template.deleteOne();
  success(res, 200, { key: req.params.key, deleted: true });
});

// GET /api/email-templates/:key — admin
exports.getEmailTemplate = asyncHandler(async (req, res) => {
  const template = await EmailTemplate.findOne({ key: req.params.key });
  if (!template) {
    res.statusCode = 404;
    throw new Error('Email template not found');
  }
  success(res, 200, template);
});

// PUT /api/email-templates/:key — admin, write only. Keys/placeholders
// are fixed (seeded on boot); only the copy fields are editable.
exports.updateEmailTemplate = asyncHandler(async (req, res) => {
  const { name, description, subject, heading, body, ctaLabel, ctaUrl } = req.body;
  const template = await EmailTemplate.findOneAndUpdate(
    { key: req.params.key },
    { name, description, subject, heading, body, ctaLabel, ctaUrl },
    { new: true, runValidators: true }
  );
  if (!template) {
    res.statusCode = 404;
    throw new Error('Email template not found');
  }
  success(res, 200, template);
});

// POST /api/email-templates/:key/test — admin, write only. Sends the
// current template (rendered with sample data) to the logged-in
// admin's own email, or an explicit ?to= override.
exports.sendTestEmail = asyncHandler(async (req, res) => {
  const template = await EmailTemplate.findOne({ key: req.params.key });
  if (!template) {
    res.statusCode = 404;
    throw new Error('Email template not found');
  }

  const to = req.body.to || req.user.email;
  const result = await sendTemplatedEmail({ template, to, data: SAMPLE_DATA });
  success(res, 200, { to, ...result });
});

// GET /api/email-templates/:key/preview — admin, renders sample HTML
// inline for a live preview in the admin UI (iframe srcDoc source).
exports.previewEmailTemplate = asyncHandler(async (req, res) => {
  const template = await EmailTemplate.findOne({ key: req.params.key });
  if (!template) {
    res.statusCode = 404;
    throw new Error('Email template not found');
  }
  const { html } = renderBrandedEmail(template, SAMPLE_DATA);
  success(res, 200, { html });
});
