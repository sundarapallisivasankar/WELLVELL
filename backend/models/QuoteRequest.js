const mongoose = require('mongoose');
const {
  PROJECT_TYPES,
  BUDGET_RANGES,
  TIMELINES,
  QUOTE_STATUS,
} = require('../config/constants');

// Populated by the multi-step "Request a Free Quote" form.
const quoteRequestSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: { type: String, required: true },
    organization: { type: String },
    projectType: { type: String, enum: PROJECT_TYPES, required: true },
    serviceRequired: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
    expectedFeatures: { type: String },
    budgetRange: { type: String, enum: BUDGET_RANGES },
    timeline: { type: String, enum: TIMELINES },
    referenceWebsite: { type: String },
    // Stores uploaded-file metadata; actual storage wired to Cloudinary later.
    attachments: [
      {
        fileName: String,
        fileUrl: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    additionalNotes: { type: String },
    status: { type: String, enum: QUOTE_STATUS, default: 'new' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuoteRequest', quoteRequestSchema);
