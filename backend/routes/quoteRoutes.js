const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createQuoteRequest,
  getQuoteRequests,
  getQuoteRequest,
  updateQuoteRequest,
  replyToQuoteRequest,
  sendQuoteTemplateEmail,
  createManualQuoteRequest,
} = require('../controllers/quoteController');
const { protect, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { PHONE_REGEX } = require('../config/constants');

const quoteValidation = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('A valid email is required'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .customSanitizer((v) => v.replace(/[\s()-]/g, ''))
    .matches(PHONE_REGEX)
    .withMessage('Please provide a valid phone number'),
  body('projectType').notEmpty().withMessage('Project type is required'),
  body('referralInput').optional({ checkFalsy: true }).trim().isLength({ max: 40 }).withMessage('Referral ID is too long'),
  // Proves the client actually owns the email they typed - see
  // services/otpService.js. The token is the same one returned by
  // POST /api/otp/send and carried through the OTP verify step.
  body('emailVerificationToken').notEmpty().withMessage('Please verify your email before submitting'),
  body('emailVerificationOtp').notEmpty().withMessage('Please verify your email before submitting'),
];

router
  .route('/')
  .post(quoteValidation, validate, createQuoteRequest)
  .get(protect, authorizeAdmin('read'), getQuoteRequests);

router.post('/admin/manual', protect, authorizeAdmin('write'), createManualQuoteRequest);

router
  .route('/:id')
  .get(protect, authorizeAdmin('read'), getQuoteRequest)
  .put(protect, authorizeAdmin('write'), updateQuoteRequest);

router.post('/:id/reply', protect, authorizeAdmin('write'), replyToQuoteRequest);
router.post('/:id/send-template', protect, authorizeAdmin('write'), sendQuoteTemplateEmail);

module.exports = router;
