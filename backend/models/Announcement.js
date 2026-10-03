const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 }, body: { type: String, required: true, maxlength: 10000 },
  linkUrl: { type: String, trim: true, maxlength: 1000 }, linkLabel: { type: String, trim: true, maxlength: 80 },
  audience: { type: String, enum: ['all-employees', 'campus-ambassadors'], default: 'all-employees' }, pinned: { type: Boolean, default: false },
  publishedAt: { type: Date, default: Date.now }, expiresAt: Date, createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reads: [{ employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }, at: { type: Date, default: Date.now } }],
}, { timestamps: true });
schema.index({ audience: 1, pinned: -1, publishedAt: -1 });
module.exports = mongoose.model('Announcement', schema);
