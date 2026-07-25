const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { sendOtp, verifyOtpCode } = require('../controllers/otpController');
const validate = require('../middleware/validate');

router.post('/send', [body('email').isEmail().withMessage('A valid email is required')], validate, sendOtp);

router.post(
  '/verify',
  [
    body('email').isEmail().withMessage('A valid email is required'),
    body('otp').trim().notEmpty().withMessage('Verification code is required'),
    body('token').trim().notEmpty().withMessage('Verification token is required'),
  ],
  validate,
  verifyOtpCode
);

module.exports = router;
