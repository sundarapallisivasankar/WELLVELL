const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createContactRequest,
  getContactRequests,
  updateContactRequest,
} = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const contactValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required'),
  body('message').trim().notEmpty().withMessage('Message cannot be empty'),
];

router
  .route('/')
  .post(contactValidation, validate, createContactRequest)
  .get(protect, authorize('admin'), getContactRequests);

router.route('/:id').put(protect, authorize('admin'), updateContactRequest);

module.exports = router;
