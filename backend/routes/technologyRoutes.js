const express = require('express');
const router = express.Router();
const {
  getTechnologies,
  getTechnology,
  createTechnology,
  updateTechnology,
  deleteTechnology,
} = require('../controllers/technologyController');
const { protect, authorizeAdmin, attachUserIfPresent } = require('../middleware/auth');

router.route('/').get(attachUserIfPresent, getTechnologies).post(protect, authorizeAdmin('write'), createTechnology);
router
  .route('/:id')
  .get(getTechnology)
  .put(protect, authorizeAdmin('write'), updateTechnology)
  .delete(protect, authorizeAdmin('write'), deleteTechnology);

module.exports = router;
