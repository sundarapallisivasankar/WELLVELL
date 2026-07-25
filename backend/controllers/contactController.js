const asyncHandler = require('express-async-handler');
const ContactRequest = require('../models/ContactRequest');
const Notification = require('../models/Notification');
const Visitor = require('../models/Visitor');
const EmailTemplate = require('../models/EmailTemplate');
const { sendEmail, sendTemplatedEmail } = require('../services/emailService');
const { verifyOtp } = require('../services/otpService');
const { success, created } = require('../utils/apiResponse');

// POST /api/contact — public, called from the Contact page form
exports.createContactRequest = asyncHandler(async (req, res) => {
  const { emailVerificationToken, emailVerificationOtp, ...contactFields } = req.body;

  const otpCheck = verifyOtp({ email: contactFields.email, otp: emailVerificationOtp, token: emailVerificationToken });
  if (!otpCheck.valid) {
    res.statusCode = 400;
    throw new Error(otpCheck.reason || 'Email verification failed - please verify your email again');
  }

  const contact = await ContactRequest.create({
    ...contactFields,
    visitorId: req.visitorId,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });

  await sendEmail({
    to: process.env.EMAIL_FROM || 'team@yourstartup.dev',
    subject: `New contact message from ${contact.name}`,
    text: contact.message,
  });
  await sendEmail({
    to: contact.email,
    subject: 'We received your message — Wellvell',
    text: `Hi ${contact.name},\n\nThanks for getting in touch. We've received your message and will reply within a day or two.\n\n— Wellvell`,
  });

  await Notification.create({
    title: 'New contact message',
    message: `${contact.name}: ${contact.message.slice(0, 120)}`,
    type: 'new-contact',
    link: `/admin/contact/${contact._id}`,
  });

  if (req.visitorId) {
    await Visitor.findOneAndUpdate({ visitorId: req.visitorId }, { convertedToContact: true });
  }

  created(res, contact);
});

// GET /api/contact — admin-only
exports.getContactRequests = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const contacts = await ContactRequest.find(filter).sort('-createdAt');
  success(res, 200, contacts, { count: contacts.length });
});

// PUT /api/contact/:id — admin-only
exports.updateContactRequest = asyncHandler(async (req, res) => {
  const contact = await ContactRequest.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!contact) {
    res.statusCode = 404;
    throw new Error('Contact request not found');
  }
  success(res, 200, contact);
});

// POST /api/contact/:id/reply — admin-only, replies to the client by
// email and keeps a record of the reply on the request itself.
exports.replyToContactRequest = asyncHandler(async (req, res) => {
  const { message } = req.body;
  if (!message) {
    res.statusCode = 400;
    throw new Error('Reply message is required');
  }

  const contact = await ContactRequest.findById(req.params.id);
  if (!contact) {
    res.statusCode = 404;
    throw new Error('Contact request not found');
  }

  await sendEmail({
    to: contact.email,
    subject: 'Re: Your message to Wellvell',
    text: message,
  });

  contact.replies.push({ message, sentBy: req.user._id });
  contact.status = 'responded';
  await contact.save();

  success(res, 200, contact);
});

// POST /api/contact/:id/send-template — admin-only, same lifecycle-
// template send as quotes, for leads that came in via the contact form.
exports.sendContactTemplateEmail = asyncHandler(async (req, res) => {
  const { templateKey, data } = req.body;
  if (!templateKey) {
    res.statusCode = 400;
    throw new Error('templateKey is required');
  }

  const contact = await ContactRequest.findById(req.params.id);
  if (!contact) {
    res.statusCode = 404;
    throw new Error('Contact request not found');
  }

  const template = await EmailTemplate.findOne({ key: templateKey });
  if (!template) {
    res.statusCode = 404;
    throw new Error('Email template not found');
  }

  const mergedData = { clientName: contact.name, ...(data || {}) };

  const result = await sendTemplatedEmail({ template, to: contact.email, data: mergedData });

  contact.templateEmailsSent.push({ templateKey, sentBy: req.user._id });
  await contact.save();

  success(res, 200, { contact, ...result });
});
