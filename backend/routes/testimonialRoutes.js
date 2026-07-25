const express = require('express');
const router = express.Router();
const {
  getTestimonials,
  getTestimonial,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} = require('../controllers/testimonialController');
const { protect, authorizeAdmin, attachUserIfPresent } = require('../middleware/auth');

router.route('/').get(attachUserIfPresent, getTestimonials).post(protect, authorizeAdmin('write'), createTestimonial);
router
  .route('/:id')
  .get(getTestimonial)
  .put(protect, authorizeAdmin('write'), updateTestimonial)
  .delete(protect, authorizeAdmin('write'), deleteTestimonial);

module.exports = router;
