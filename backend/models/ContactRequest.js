const mongoose = require('mongoose');
const { CONTACT_STATUS } = require('../config/constants');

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
    phone: { type: String },
    subject: { type: String },
    message: { type: String, required: true, maxlength: 2000 },
    status: { type: String, enum: CONTACT_STATUS, default: 'new' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ContactRequest', contactRequestSchema);
