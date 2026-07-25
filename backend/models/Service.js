const mongoose = require('mongoose');

// Every card in the "Services" section reads from this collection —
// adding a new service later is a document insert, not a code change.
const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    shortDescription: { type: String, required: true, maxlength: 180 },
    longDescription: { type: String },
    icon: { type: String, required: true }, // react-icons key, e.g. "FiCode"
    // Free text, not an enum - config/constants.js's SERVICE_CATEGORIES
    // is only a suggestion list for the admin portal's category field,
    // not a hard restriction, so new categories (e.g. "Mobile
    // Development") don't need a code change to use.
    category: { type: String, required: true, trim: true },
    features: [{ type: String }],
    isFeatured: { type: Boolean, default: false },
    isComingSoon: { type: Boolean, default: false }, // for future services
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
