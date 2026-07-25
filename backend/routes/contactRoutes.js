const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createContactRequest,
  getContactRequests,
  updateContactRequest,
  replyToContactRequest,
  sendContactTemplateEmail,
} = require('../controllers/contactController');
const { protect, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { PHONE_REGEX } = require('../config/constants');

const contactValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required'),
  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .customSanitizer((v) => v.replace(/[\s()-]/g, ''))
    .matches(PHONE_REGEX)
    .withMessage('Please provide a valid phone number'),
  body('message').trim().notEmpty().withMessage('Message cannot be empty'),
  body('emailVerificationToken').notEmpty().withMessage('Please verify your email before submitting'),
  body('emailVerificationOtp').notEmpty().withMessage('Please verify your email before submitting'),
];

router
  .route('/')
  .post(contactValidation, validate, createContactRequest)
  .get(protect, authorizeAdmin('read'), getContactRequests);

router.route('/:id').put(protect, authorizeAdmin('write'), updateContactRequest);
router.post('/:id/reply', protect, authorizeAdmin('write'), replyToContactRequest);
router.post('/:id/send-template', protect, authorizeAdmin('write'), sendContactTemplateEmail);

module.exports = router;
