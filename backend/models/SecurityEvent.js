const mongoose = require('mongoose');
const { SECURITY_EVENT_TYPES, SECURITY_SEVERITY } = require('../config/constants');

// Every suspicious request (injection attempt, brute-force login,
// rate-limit breach, blocked-IP retry) gets logged here so the admin
// portal can show a real security feed instead of just silently 403ing.
const securityEventSchema = new mongoose.Schema(
  {
    type: { type: String, enum: SECURITY_EVENT_TYPES, required: true },
    ip: { type: String, required: true, index: true },
    userAgent: { type: String },
    path: { type: String },
    method: { type: String },
    // Truncated, never stores raw credentials/passwords.
    payloadSnippet: { type: String, maxlength: 500 },
    severity: { type: String, enum: SECURITY_SEVERITY, default: 'medium' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SecurityEvent', securityEventSchema);
