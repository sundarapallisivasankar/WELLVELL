const asyncHandler = require('express-async-handler');
const QuoteRequest = require('../models/QuoteRequest');
const Notification = require('../models/Notification');
const Visitor = require('../models/Visitor');
const EmailTemplate = require('../models/EmailTemplate');
const { sendEmail, sendTemplatedEmail } = require('../services/emailService');
const { verifyOtp } = require('../services/otpService');
const { success, created } = require('../utils/apiResponse');
const Employee = require('../models/Employee');
const Referral = require('../models/Referral');
const crypto = require('crypto');
const mongoose = require('mongoose');

const resolveReferrer = async (input) => {
  const value = String(input || '').trim().toUpperCase();
  if (!value) return null;
  let filter;
  if (/^\d{8}$/.test(value)) filter = { employeeId: `WV-${value.slice(0, 4)}-${value.slice(4)}` };
  else if (/^WV-\d{4}-\d{4}$/.test(value)) filter = { employeeId: value };
  else filter = { referralCode: value };
  return Employee.findOne({ ...filter, status: { $in: ['preboarding', 'active', 'on-leave'] } });
};

// POST /api/quotes — public, called from the multi-step Free Quote form
exports.createQuoteRequest = asyncHandler(async (req, res) => {
  const { emailVerificationToken, emailVerificationOtp, ...quoteFields } = req.body;

  // Re-check server-side rather than trusting that the client only
  // reaches this endpoint after its own OTP step passed - the token is
  // tamper-evident (AES-GCM) and time-boxed, so this is cheap insurance
  // against someone calling the API directly with an unverified email.
  const otpCheck = verifyOtp({ email: quoteFields.email, otp: emailVerificationOtp, token: emailVerificationToken });
  if (!otpCheck.valid) {
    res.statusCode = 400;
    throw new Error(otpCheck.reason || 'Email verification failed - please verify your email again');
  }

  const quote = await QuoteRequest.create({
    ...quoteFields,
    leadSource: 'website',
    entryMethod: 'website-form',
    visitorId: req.visitorId,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });
  const employee = await resolveReferrer(quoteFields.referralInput);
  const referral = await Referral.create({
    referralNumber: `WVR-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    employee: employee?._id || null, employeeIdSnapshot: employee?.employeeId || '', quote: quote._id,
    source: employee ? (String(quoteFields.referralInput).toUpperCase().startsWith('WV-') && !/^WV-\d{4}-/.test(String(quoteFields.referralInput).toUpperCase()) ? 'link' : 'id') : 'independent',
    clientSnapshot: { name: quote.fullName, email: quote.email, phone: quote.phone, organization: quote.organization, projectType: quote.projectType },
    status: employee ? 'validated' : 'submitted', history: [{ status: employee ? 'validated' : 'submitted', note: employee ? `Matched ${employee.employeeId}` : 'Independent lead' }],
  });
  quote.referral = referral._id; await quote.save();

  // Notify the team a new lead came in, and send the branded "welcome"
  // lifecycle template to the client (editable from the admin portal's
  // Email Templates page). Both are safe to fail silently if
  // BREVO_API_KEY isn't set.
  await sendEmail({
    to: process.env.EMAIL_FROM || 'team@yourstartup.dev',
    subject: `New quote request from ${quote.fullName}`,
    text: `${quote.fullName} (${quote.email}) requested a quote for a ${quote.projectType} project.`,
  });
  const welcomeTemplate = await EmailTemplate.findOne({ key: 'welcome' });
  if (welcomeTemplate) {
    await sendTemplatedEmail({
      template: welcomeTemplate,
      to: quote.email,
      data: { clientName: quote.fullName, projectType: quote.projectType },
    });
  }

  await Notification.create({
    title: 'New quote request',
    message: `${quote.fullName} requested a quote for a ${quote.projectType} project.`,
    type: 'new-quote',
    link: `/admin/quotes/${quote._id}`,
  });

  if (req.visitorId) {
    await Visitor.findOneAndUpdate({ visitorId: req.visitorId }, { convertedToQuote: true });
  }

  created(res, quote);
});

// POST /api/quotes/admin/manual — admin-created WhatsApp, phone,
// email, social, existing-client or offline lead. Uses the same Quote
// and Referral records as the public form, without OTP verification.
exports.createManualQuoteRequest = asyncHandler(async (req, res) => {
  const fullName = String(req.body.fullName || '').trim();
  const phone = String(req.body.phone || '').replace(/[\s()-]/g, '');
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!fullName || !phone || !req.body.projectType) { res.status(400); throw new Error('Client name, WhatsApp/mobile number and project type are required.'); }
  if (!/^\+?\d{7,15}$/.test(phone)) { res.status(400); throw new Error('Enter a valid WhatsApp or mobile number.'); }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) { res.status(400); throw new Error('Enter a valid email address or leave it empty.'); }
  const duplicateConditions = [{ phone }]; if (email) duplicateConditions.push({ email });
  const duplicates = await QuoteRequest.find({ $or: duplicateConditions }).select('_id fullName email phone projectType status createdAt').sort('-createdAt').limit(5).lean();
  if (duplicates.length && !req.body.allowDuplicate) {
    res.status(409);
    const recent = duplicates[0];
    throw new Error(`Possible duplicate: ${recent.fullName} already has a ${recent.projectType} lead from ${new Date(recent.createdAt).toLocaleDateString('en-IN')}. Confirm creation if this is a different project.`);
  }
  const employee = await resolveReferrer(req.body.referralInput);
  if (req.body.referralInput && !employee) { res.status(400); throw new Error('No active employee matches that referral ID or code. Leave it empty for an independent lead.'); }
  const allowedSources = new Set(['whatsapp', 'phone', 'email', 'instagram', 'social-media', 'existing-client', 'offline', 'other']);
  const leadSource = allowedSources.has(req.body.leadSource) ? req.body.leadSource : 'whatsapp';
  let quote; let referral;
  await mongoose.connection.transaction(async (session) => {
    [quote] = await QuoteRequest.create([{
      fullName, phone, email: email || undefined, organization: String(req.body.organization || '').trim(), projectType: req.body.projectType,
      expectedFeatures: String(req.body.expectedFeatures || '').trim(), budgetRange: req.body.budgetRange || undefined, timeline: req.body.timeline || undefined,
      additionalNotes: String(req.body.additionalNotes || '').trim(), referralInput: String(req.body.referralInput || '').trim(),
      leadSource, entryMethod: 'admin-manual', sourceReference: String(req.body.sourceReference || '').trim(), createdBy: req.user._id,
      status: 'new', isRead: true,
    }], { session });
    [referral] = await Referral.create([{
      referralNumber: `WVR-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      employee: employee?._id || null, employeeIdSnapshot: employee?.employeeId || '', quote: quote._id,
      source: employee ? 'admin' : 'independent', clientSnapshot: { name: fullName, email, phone, organization: quote.organization, projectType: quote.projectType },
      status: employee ? 'validated' : 'submitted', history: [{ status: employee ? 'validated' : 'submitted', note: employee ? `Manual ${leadSource} lead matched to ${employee.employeeId}.` : `Independent ${leadSource} lead added manually.`, by: req.user._id }],
    }], { session });
    quote.referral = referral._id; await quote.save({ session });
  });
  await Notification.create({ title: `Manual ${leadSource} lead added`, message: `${fullName} was added by ${req.user.name}.`, type: 'new-quote', link: `/quotes` });
  res.status(201).json({ success: true, data: quote, message: employee ? `Lead created and attributed to ${employee.name}.` : 'Independent lead created successfully.' });
});

// GET /api/quotes — admin-only, lists all leads
exports.getQuoteRequests = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const quotes = await QuoteRequest.find(filter).sort('-createdAt');
  success(res, 200, quotes, { count: quotes.length });
});

// GET /api/quotes/:id — admin-only
exports.getQuoteRequest = asyncHandler(async (req, res) => {
  const quote = await QuoteRequest.findById(req.params.id);
  if (!quote) {
    res.statusCode = 404;
    throw new Error('Quote request not found');
  }
  success(res, 200, quote);
});

// PUT /api/quotes/:id — admin-only, update status/notes
exports.updateQuoteRequest = asyncHandler(async (req, res) => {
  const quote = await QuoteRequest.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!quote) {
    res.statusCode = 404;
    throw new Error('Quote request not found');
  }
  success(res, 200, quote);
});

// POST /api/quotes/:id/reply — admin-only, replies to the client by
// email and keeps a record of the reply on the request itself.
exports.replyToQuoteRequest = asyncHandler(async (req, res) => {
  const { message } = req.body;
  if (!message) {
    res.statusCode = 400;
    throw new Error('Reply message is required');
  }

  const quote = await QuoteRequest.findById(req.params.id);
  if (!quote) {
    res.statusCode = 404;
    throw new Error('Quote request not found');
  }
  if (!quote.email) { res.statusCode = 400; throw new Error('Add an email address to this lead before sending an email reply.'); }

  await sendEmail({
    to: quote.email,
    subject: 'Re: Your quote request — Wellvell',
    text: message,
  });

  quote.replies.push({ message, sentBy: req.user._id });
  if (quote.status === 'new') quote.status = 'contacted';
  await quote.save();

  success(res, 200, quote);
});

// POST /api/quotes/:id/send-template — admin-only. Manually sends one
// of the lifecycle templates (payment_details, thank_you, or a re-send
// of welcome) to this lead, merging the lead's own fields with any
// extra data the admin supplies (amount, dueDate, paymentLink, etc.).
exports.sendQuoteTemplateEmail = asyncHandler(async (req, res) => {
  const { templateKey, data } = req.body;
  if (!templateKey) {
    res.statusCode = 400;
    throw new Error('templateKey is required');
  }

  const quote = await QuoteRequest.findById(req.params.id);
  if (!quote) {
    res.statusCode = 404;
    throw new Error('Quote request not found');
  }
  if (!quote.email) { res.statusCode = 400; throw new Error('Add an email address to this lead before sending a template email.'); }

  const template = await EmailTemplate.findOne({ key: templateKey });
  if (!template) {
    res.statusCode = 404;
    throw new Error('Email template not found');
  }

  const mergedData = {
    clientName: quote.fullName,
    projectType: quote.projectType,
    projectName: quote.projectType,
    ...(data || {}),
  };

  const result = await sendTemplatedEmail({ template, to: quote.email, data: mergedData });

  quote.templateEmailsSent.push({ templateKey, sentBy: req.user._id });
  await quote.save();

  success(res, 200, { quote, ...result });
});
