const asyncHandler = require('express-async-handler');
const QuoteRequest = require('../models/QuoteRequest');
const Notification = require('../models/Notification');
const Visitor = require('../models/Visitor');
const EmailTemplate = require('../models/EmailTemplate');
const { sendEmail, sendTemplatedEmail } = require('../services/emailService');
const { verifyOtp } = require('../services/otpService');
const { success, created } = require('../utils/apiResponse');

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
    visitorId: req.visitorId,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });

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
