const mongoose = require('mongoose');

// One document per anonymous browser, identified by the wv_visitor_id
// cookie set in middleware/visitorTracking.js. Updated (not recreated)
// on every tracked page view, so this is the "who is this visitor"
// summary; the actual page-by-page journey lives in PageView.js.
const visitorSchema = new mongoose.Schema(
  {
    visitorId: { type: String, required: true, unique: true, index: true },
    firstSeenAt: { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now },
    visitCount: { type: Number, default: 1 },
    ip: { type: String },
    userAgent: { type: String },
    device: { type: String },
    browser: { type: String },
    os: { type: String },
    referrerFirst: { type: String },
    convertedToQuote: { type: Boolean, default: false },
    convertedToContact: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Visitor', visitorSchema);
