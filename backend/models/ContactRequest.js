const mongoose = require('mongoose');
const { CONTACT_STATUS, PHONE_REGEX } = require('../config/constants');

const contactRequestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    // Optional on this form, but validated when provided - stripped of
    // spaces/dashes/parens first so formatted input still passes.
    phone: {
      type: String,
      trim: true,
      set: (v) => (v ? v.replace(/[\s()-]/g, '') : v),
      validate: {
        validator: (v) => !v || PHONE_REGEX.test(v),
        message: 'Please provide a valid phone number',
      },
    },
    subject: { type: String },
    message: { type: String, required: true, maxlength: 2000 },
    status: { type: String, enum: CONTACT_STATUS, default: 'new' },
    visitorId: { type: String },
    ipAddress: { type: String },
    userAgent: { type: String },
    replies: [
      {
        message: { type: String, required: true },
        sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        sentAt: { type: Date, default: Date.now },
      },
    ],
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

contactRequestSchema.index({ createdAt: -1 });
contactRequestSchema.index({ updatedAt: 1, _id: 1 });

module.exports = mongoose.model('ContactRequest', contactRequestSchema);
