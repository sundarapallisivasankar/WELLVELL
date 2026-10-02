const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  certificateNumber: { type: String, required: true, unique: true, index: true },
  type: { type: String, enum: ['campus-ambassador', 'internship'], required: true, index: true },
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
  recipientName: { type: String, required: true, trim: true, maxlength: 120 },
  recipientEmail: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  institution: { type: String, trim: true, maxlength: 200 },
  programTitle: { type: String, required: true, trim: true, maxlength: 160 },
  startDate: Date,
  endDate: Date,
  issueDate: { type: Date, required: true },
  validUntil: { type: Date, index: true },
  verificationCode: { type: String, unique: true, sparse: true, index: true },
  revokedAt: Date,
  revokedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  revocationReason: { type: String, trim: true, maxlength: 500 },
  contentSnapshot: {
    heading: String, introText: String, achievementText: String,
    signatoryName: String, signatoryTitle: String, signatureUrl: String,
    brandLine: String, footerText: String, accentColor: String,
    secondaryColor: String, backgroundColor: String, titleColor: String, curveStyle: String,
  },
  sentAt: Date,
  sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

certificateSchema.index({ application: 1, type: 1 });
module.exports = mongoose.model('Certificate', certificateSchema);
