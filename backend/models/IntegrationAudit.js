const mongoose = require('mongoose');

const integrationAuditSchema = new mongoose.Schema({
  integrationClient: { type: mongoose.Schema.Types.ObjectId, ref: 'IntegrationClient', required: true, index: true },
  method: { type: String, required: true, maxlength: 8 },
  route: { type: String, required: true, maxlength: 200 },
  status: { type: Number, required: true },
  durationMs: { type: Number, required: true, min: 0 },
  ip: { type: String, default: null, maxlength: 64 },
}, { timestamps: true });

integrationAuditSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

module.exports = mongoose.model('IntegrationAudit', integrationAuditSchema);
