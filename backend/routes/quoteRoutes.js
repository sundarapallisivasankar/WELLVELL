const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createQuoteRequest,
  getQuoteRequests,
  getQuoteRequest,
  updateQuoteRequest,
} = require('../controllers/quoteController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const quoteValidation = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('A valid email is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('projectType').notEmpty().withMessage('Project type is required'),
];

router
  .route('/')
  .post(quoteValidation, validate, createQuoteRequest)
  .get(protect, authorize('admin'), getQuoteRequests);

router
  .route('/:id')
  .get(protect, authorize('admin'), getQuoteRequest)
  .put(protect, authorize('admin'), updateQuoteRequest);

module.exports = router;
