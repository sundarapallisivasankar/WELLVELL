const mongoose = require('mongoose');

const SCOPES = ['summary:read', 'content:read', 'leads:read', 'hiring:read', 'events:read'];

const integrationClientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  keyPrefix: { type: String, required: true, maxlength: 24 },
  keyHash: { type: String, required: true, unique: true, select: false },
  scopes: [{ type: String, enum: SCOPES, required: true }],
  isActive: { type: Boolean, default: true, index: true },
  expiresAt: { type: Date, required: true, index: true },
  lastUsedAt: { type: Date, default: null },
  lastUsedIp: { type: String, default: null, select: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  revokedAt: { type: Date, default: null },
}, { timestamps: true });

integrationClientSchema.index({ isActive: 1, expiresAt: 1 });

module.exports = mongoose.model('IntegrationClient', integrationClientSchema);
module.exports.SCOPES = SCOPES;
