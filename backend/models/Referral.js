const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({ status: String, note: String, at: { type: Date, default: Date.now }, by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } }, { _id: false });
const referralSchema = new mongoose.Schema({
  referralNumber: { type: String, required: true, unique: true, index: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null, index: true },
  employeeIdSnapshot: String,
  quote: { type: mongoose.Schema.Types.ObjectId, ref: 'QuoteRequest', required: true, unique: true },
  source: { type: String, enum: ['link', 'id', 'independent', 'admin'], default: 'independent' },
  clientSnapshot: { name: String, email: String, phone: String, organization: String, projectType: String },
  status: { type: String, enum: ['submitted', 'validated', 'contacted', 'qualified', 'quote-sent', 'converted', 'project-started', 'project-completed', 'client-paid', 'commission-approved', 'commission-paid', 'rejected', 'duplicate', 'invalid', 'cancelled'], default: 'submitted', index: true },
  projectRevenue: { type: Number, min: 0, default: 0 }, projectCosts: { type: Number, min: 0, default: 0 }, developerCost: { type: Number, min: 0, default: 0 },
  developerCostOverridden: { type: Boolean, default: false },
  netCompanyProfit: { type: Number, min: 0, default: 0 }, companyRetainedProfit: { type: Number, min: 0, default: 0 },
  completedAt: Date, clientPaidAt: Date, history: { type: [historySchema], default: [] }, notes: String,
}, { timestamps: true });
referralSchema.index({ employee: 1, status: 1, createdAt: -1 });
module.exports = mongoose.model('Referral', referralSchema);
