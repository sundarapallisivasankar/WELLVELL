const asyncHandler = require('express-async-handler');
const ContactRequest = require('../models/ContactRequest');
const { sendEmail } = require('../services/emailService');
const { success, created } = require('../utils/apiResponse');

// POST /api/contact — public, called from the Contact page form
exports.createContactRequest = asyncHandler(async (req, res) => {
  const contact = await ContactRequest.create(req.body);

  await sendEmail({
    to: process.env.EMAIL_FROM || 'team@yourstartup.dev',
    subject: `New contact message from ${contact.name}`,
    text: contact.message,
  });

  created(res, contact);
});

// GET /api/contact — future admin-only
exports.getContactRequests = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const contacts = await ContactRequest.find(filter).sort('-createdAt');
  success(res, 200, contacts, { count: contacts.length });
});

// PUT /api/contact/:id — future admin-only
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
