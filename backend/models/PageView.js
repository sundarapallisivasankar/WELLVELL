const mongoose = require('mongoose');

// One document per tracked page load - powers the funnel/journey view
// (which pages a given visitorId hit, and in what order).
const pageViewSchema = new mongoose.Schema(
  {
    visitorId: { type: String, required: true, index: true },
    path: { type: String, required: true, index: true },
    title: { type: String },
    referrer: { type: String },
    ip: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PageView', pageViewSchema);
