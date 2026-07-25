const express = require('express');
const router = express.Router();
const {
  getPricingPlans,
  getPricingPlan,
  createPricingPlan,
  updatePricingPlan,
  deletePricingPlan,
} = require('../controllers/pricingController');
const { protect, authorizeAdmin, attachUserIfPresent } = require('../middleware/auth');

router.route('/').get(attachUserIfPresent, getPricingPlans).post(protect, authorizeAdmin('write'), createPricingPlan);
router
  .route('/:id')
  .get(getPricingPlan)
  .put(protect, authorizeAdmin('write'), updatePricingPlan)
  .delete(protect, authorizeAdmin('write'), deletePricingPlan);

module.exports = router;
