const mongoose = require('mongoose');

// Powers the "Technologies we work with" section - mirrors Service.js's
// shape closely so it drops straight into the same generic CRUD factory.
const technologySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    icon: { type: String }, // optional react-icons key or logo identifier
    category: { type: String, trim: true }, // e.g. "Frontend", "Backend", "DevOps"
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Technology', technologySchema);
