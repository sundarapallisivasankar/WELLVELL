const mongoose = require('mongoose');
const { SERVICE_CATEGORIES } = require('../config/constants');

// Every card in the "Services" section reads from this collection —
// adding a new service later is a document insert, not a code change.
const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    shortDescription: { type: String, required: true, maxlength: 180 },
    longDescription: { type: String },
    icon: { type: String, required: true }, // react-icons key, e.g. "FiCode"
    category: { type: String, enum: SERVICE_CATEGORIES, required: true },
    features: [{ type: String }],
    isFeatured: { type: Boolean, default: false },
    isComingSoon: { type: Boolean, default: false }, // for future services
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
