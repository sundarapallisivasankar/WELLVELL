const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  type: { type: String, enum: ['project-profit', 'expense', 'maintenance', 'adjustment'], required: true, index: true },
  direction: { type: String, enum: ['credit', 'debit'], required: true }, amount: { type: Number, required: true, min: 0 },
  category: { type: String, trim: true }, description: { type: String, required: true, trim: true },
  referral: { type: mongoose.Schema.Types.ObjectId, ref: 'Referral' }, commission: { type: mongoose.Schema.Types.ObjectId, ref: 'Commission' },
  transactionDate: { type: Date, default: Date.now, index: true }, createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });
schema.index({ transactionDate: -1, type: 1 });
schema.index({ referral: 1, type: 1 }, { unique: true, partialFilterExpression: { type: 'project-profit' } });
module.exports = mongoose.model('CompanyTransaction', schema);
