const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true, min: 0.01 },
  paidAt: { type: Date, default: Date.now },
  method: { type: String, trim: true, default: '' },
  reference: { type: String, trim: true, default: '' },
  note: { type: String, trim: true, default: '' },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const clientProjectSchema = new mongoose.Schema({
  projectCode: { type: String, required: true, unique: true, index: true },
  clientName: { type: String, required: true, trim: true },
  clientEmail: { type: String, trim: true, lowercase: true, default: '' },
  clientPhone: { type: String, trim: true, default: '' },
  organization: { type: String, trim: true, default: '' },
  projectName: { type: String, required: true, trim: true },
  category: { type: String, trim: true, default: '' },
  referral: { type: mongoose.Schema.Types.ObjectId, ref: 'Referral', sparse: true, unique: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null },
  quote: { type: mongoose.Schema.Types.ObjectId, ref: 'QuoteRequest', default: null },
  agreedAmount: { type: Number, required: true, min: 0 },
  directCosts: { type: Number, min: 0, default: 0 },
  developerCost: { type: Number, min: 0, default: 0 },
  netProfit: { type: Number, min: 0, default: 0 },
  payments: { type: [paymentSchema], default: [] },
  totalPaid: { type: Number, min: 0, default: 0 },
  pendingAmount: { type: Number, min: 0, default: 0 },
  paymentStatus: { type: String, enum: ['unpaid', 'partial', 'paid'], default: 'unpaid', index: true },
  projectStatus: { type: String, enum: ['planned', 'in-progress', 'completed', 'cancelled'], default: 'in-progress', index: true },
  notes: { type: String, trim: true, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

clientProjectSchema.index({ createdAt: -1, paymentStatus: 1 });

module.exports = mongoose.model('ClientProject', clientProjectSchema);
