const asyncHandler = require('express-async-handler');
const QuoteRequest = require('../models/QuoteRequest');
const { sendEmail } = require('../services/emailService');
const { success, created } = require('../utils/apiResponse');

// POST /api/quotes — public, called from the multi-step Free Quote form
exports.createQuoteRequest = asyncHandler(async (req, res) => {
  const quote = await QuoteRequest.create(req.body);

  // Notify the team a new lead came in. Safe to fail silently for now
  // since email isn't configured yet (see services/emailService.js).
  await sendEmail({
    to: process.env.EMAIL_FROM || 'team@yourstartup.dev',
    subject: `New quote request from ${quote.fullName}`,
    text: `${quote.fullName} (${quote.email}) requested a quote for a ${quote.projectType} project.`,
  });

  created(res, quote);
});

// GET /api/quotes — future admin-only, lists all leads
exports.getQuoteRequests = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const quotes = await QuoteRequest.find(filter).sort('-createdAt');
  success(res, 200, quotes, { count: quotes.length });
});

// GET /api/quotes/:id — future admin-only
exports.getQuoteRequest = asyncHandler(async (req, res) => {
  const quote = await QuoteRequest.findById(req.params.id);
  if (!quote) {
    res.statusCode = 404;
    throw new Error('Quote request not found');
  }
  success(res, 200, quote);
});

// PUT /api/quotes/:id — future admin-only, update status/notes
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
