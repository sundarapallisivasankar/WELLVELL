const mongoose = require('mongoose');
const {
  PROJECT_TYPES,
  BUDGET_RANGES,
  TIMELINES,
  QUOTE_STATUS,
  PHONE_REGEX,
} = require('../config/constants');

// Populated by the multi-step "Request a Free Quote" form.
const quoteRequestSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: false,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      // Stripped of spaces/dashes/parens before validation so
      // "+91 98765 43210" and "9876543210" both pass the same check.
      set: (v) => (v ? v.replace(/[\s()-]/g, '') : v),
      match: [PHONE_REGEX, 'Please provide a valid phone number'],
    },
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
    leadSource: { type: String, enum: ['website', 'whatsapp', 'phone', 'email', 'instagram', 'social-media', 'existing-client', 'offline', 'other'], default: 'website', index: true },
    entryMethod: { type: String, enum: ['website-form', 'admin-manual'], default: 'website-form' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sourceReference: { type: String, trim: true, maxlength: 500 },
    referralInput: { type: String, trim: true, maxlength: 40 },
    referral: { type: mongoose.Schema.Types.ObjectId, ref: 'Referral' },
    status: { type: String, enum: QUOTE_STATUS, default: 'new' },
    isRead: { type: Boolean, default: false },
    // Links this lead back to its analytics journey (see Visitor.js) and
    // records where the request actually came from for the security log.
    visitorId: { type: String },
    ipAddress: { type: String },
    userAgent: { type: String },
    // Admin replies sent from the admin portal - emailed to the client
    // and kept here as a record, not just fired off and forgotten.
    replies: [
      {
        message: { type: String, required: true },
        sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        sentAt: { type: Date, default: Date.now },
      },
    ],
    // Record of lifecycle template emails sent to this lead (welcome /
    // payment_details / thank_you) - separate from replies[] since these
    // are templated, not free-form messages.
    templateEmailsSent: [
      {
        templateKey: { type: String },
        sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        sentAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

quoteRequestSchema.index({ createdAt: -1 });
quoteRequestSchema.index({ updatedAt: 1, _id: 1 });

module.exports = mongoose.model('QuoteRequest', quoteRequestSchema);
