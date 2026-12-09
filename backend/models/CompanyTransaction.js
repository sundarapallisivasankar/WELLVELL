const mongoose = require('mongoose');

const TRANSACTION_TYPES = [
  'project-profit',
  'project-payment',
  'product-sale',
  'maintenance-fee',
  'direct-income',
  'project-cost',
  'developer-payout',
  'commission-payout',
  'product-build',
  'expense',
  'maintenance',
  'adjustment',
];

const schema = new mongoose.Schema({
  type: { type: String, enum: TRANSACTION_TYPES, required: true, index: true },
  direction: { type: String, enum: ['credit', 'debit'], required: true, index: true },
  amount: { type: Number, required: true, min: 0 },
  category: { type: String, trim: true },
  description: { type: String, required: true, trim: true },
  clientName: { type: String, trim: true },
  projectName: { type: String, trim: true },
  paymentMethod: { type: String, trim: true },
  reference: { type: String, trim: true },
  clientProject: { type: mongoose.Schema.Types.ObjectId, ref: 'ClientProject', index: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', index: true },
  referral: { type: mongoose.Schema.Types.ObjectId, ref: 'Referral' },
  commission: { type: mongoose.Schema.Types.ObjectId, ref: 'Commission' },
  transactionDate: { type: Date, default: Date.now, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

schema.index({ transactionDate: -1, type: 1 });
schema.index({ referral: 1, type: 1 }, { unique: true, partialFilterExpression: { type: 'project-profit' } });

schema.statics.TRANSACTION_TYPES = TRANSACTION_TYPES;

module.exports = mongoose.model('CompanyTransaction', schema);
