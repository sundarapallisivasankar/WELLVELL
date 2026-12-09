const mongoose = require('mongoose');

const maintenanceProjectSchema = new mongoose.Schema({
  projectName: { type: String, required: true, trim: true },
  clientName: { type: String, required: true, trim: true },
  clientEmail: { type: String, trim: true, lowercase: true, default: '' },
  frontendUrl: { type: String, trim: true, default: '' },
  backendUrl: { type: String, trim: true, default: '' },
  renderServiceId: { type: String, trim: true, default: '' },
  renderApiKey: { type: String, trim: true, default: '', select: false },
  monthlyFee: { type: Number, required: true, min: 0 },
  billingCycleDays: { type: Number, min: 1, default: 30 },
  nextDueAt: { type: Date, required: true, index: true },
  lastPaidAt: { type: Date, default: null },
  status: { type: String, enum: ['active', 'suspended'], default: 'active', index: true },
  autoShutdown: { type: Boolean, default: true },
  lastActionNote: { type: String, trim: true, default: '' },
  lastActionAt: { type: Date, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

maintenanceProjectSchema.index({ status: 1, autoShutdown: 1, nextDueAt: 1 });

module.exports = mongoose.model('MaintenanceProject', maintenanceProjectSchema);
