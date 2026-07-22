const PricingPlan = require('../models/PricingPlan');
const factory = require('./factory');

exports.getPricingPlans = factory.getAll(PricingPlan, 'order');
exports.getPricingPlan = factory.getOne(PricingPlan);
exports.createPricingPlan = factory.createOne(PricingPlan);
exports.updatePricingPlan = factory.updateOne(PricingPlan);
exports.deletePricingPlan = factory.deleteOne(PricingPlan);
