const express = require('express');
const router = express.Router();
const {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { protect, authorizeAdmin, attachUserIfPresent } = require('../middleware/auth');

router.route('/').get(attachUserIfPresent, getServices).post(protect, authorizeAdmin('write'), createService);
router
  .route('/:id')
  .get(getService)
  .put(protect, authorizeAdmin('write'), updateService)
  .delete(protect, authorizeAdmin('write'), deleteService);

module.exports = router;
