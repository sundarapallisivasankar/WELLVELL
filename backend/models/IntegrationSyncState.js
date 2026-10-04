const mongoose = require('mongoose');

const integrationSyncStateSchema = new mongoose.Schema({
  _id: { type: String, default: 'wellvell-igris-change-stream' },
  resumeToken: { type: mongoose.Schema.Types.Mixed, required: true },
  lastSequence: { type: Number, default: 0 },
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('IntegrationSyncState', integrationSyncStateSchema);
