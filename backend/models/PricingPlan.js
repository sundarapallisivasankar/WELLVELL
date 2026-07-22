const mongoose = require('mongoose');

const pricingPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // Basic / Professional / Premium / Enterprise
    tagline: { type: String },
    priceINR: { type: Number }, // null/0 => "Custom Quote"
    isCustomPricing: { type: Boolean, default: false },
    billingNote: { type: String, default: 'starting price' },
    features: [{ type: String }],
    isMostPopular: { type: Boolean, default: false },
    ctaLabel: { type: String, default: 'Get Started' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PricingPlan', pricingPlanSchema);
