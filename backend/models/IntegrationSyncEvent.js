const mongoose = require('mongoose');

const integrationSyncEventSchema = new mongoose.Schema({
  sequence: { type: Number, required: true, unique: true, index: true },
  eventId: { type: String, required: true, unique: true },
  resource: { type: String, required: true, enum: ['portfolioProject', 'quote', 'contact', 'job', 'application', 'notification', 'system'] },
  resourceId: { type: String, required: true },
  action: { type: String, required: true, enum: ['created', 'updated', 'deleted', 'status_changed', 'resync_required'] },
  changedFields: [{ type: String, maxlength: 100 }],
  occurredAt: { type: Date, required: true, index: true },
  schemaVersion: { type: Number, default: 1 },
}, { timestamps: false });

integrationSyncEventSchema.index({ occurredAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

module.exports = mongoose.model('IntegrationSyncEvent', integrationSyncEventSchema);
