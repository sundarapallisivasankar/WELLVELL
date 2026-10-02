const mongoose = require('mongoose');

const certificateTemplateSchema = new mongoose.Schema({
  type: { type: String, enum: ['campus-ambassador', 'internship'], unique: true, required: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  heading: { type: String, required: true, trim: true, maxlength: 120 },
  introText: { type: String, required: true, trim: true, maxlength: 300 },
  achievementText: { type: String, required: true, trim: true, maxlength: 800 },
  signatoryName: { type: String, required: true, trim: true, maxlength: 120 },
  signatoryTitle: { type: String, required: true, trim: true, maxlength: 120 },
  accentColor: { type: String, default: '#12968f', match: /^#[0-9a-fA-F]{6}$/ },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('CertificateTemplate', certificateTemplateSchema);
