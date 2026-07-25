const express = require('express');
const router = express.Router();
const {
  getFAQs,
  getFAQ,
  createFAQ,
  updateFAQ,
  deleteFAQ,
} = require('../controllers/faqController');
const { protect, authorizeAdmin, attachUserIfPresent } = require('../middleware/auth');

router.route('/').get(attachUserIfPresent, getFAQs).post(protect, authorizeAdmin('write'), createFAQ);
router
  .route('/:id')
  .get(getFAQ)
  .put(protect, authorizeAdmin('write'), updateFAQ)
  .delete(protect, authorizeAdmin('write'), deleteFAQ);

module.exports = router;
