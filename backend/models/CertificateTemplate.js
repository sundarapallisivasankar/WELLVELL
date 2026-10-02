const mongoose = require('mongoose');

const certificateTemplateSchema = new mongoose.Schema({
  type: { type: String, enum: ['campus-ambassador', 'internship'], unique: true, required: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  heading: { type: String, required: true, trim: true, maxlength: 120 },
  introText: { type: String, required: true, trim: true, maxlength: 300 },
  achievementText: { type: String, required: true, trim: true, maxlength: 800 },
  signatoryName: { type: String, required: true, trim: true, maxlength: 120 },
  signatoryTitle: { type: String, required: true, trim: true, maxlength: 120 },
  signatureUrl: { type: String, trim: true, maxlength: 1000 },
  brandLine: { type: String, trim: true, maxlength: 160, default: 'SEAMLESS SYSTEMS · INFINITE GROWTH' },
  footerText: { type: String, trim: true, maxlength: 240, default: 'Issued by Wellvell' },
  accentColor: { type: String, default: '#12968f', match: /^#[0-9a-fA-F]{6}$/ },
  secondaryColor: { type: String, default: '#075c40', match: /^#[0-9a-fA-F]{6}$/ },
  backgroundColor: { type: String, default: '#fbfcf8', match: /^#[0-9a-fA-F]{6}$/ },
  titleColor: { type: String, default: '#15251f', match: /^#[0-9a-fA-F]{6}$/ },
  curveStyle: { type: String, enum: ['soft-waves', 'minimal-arcs'], default: 'soft-waves' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('CertificateTemplate', certificateTemplateSchema);
