const mongoose = require('mongoose');
const commissionSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
  referral: { type: mongoose.Schema.Types.ObjectId, ref: 'Referral', required: true, unique: true },
  basisAmount: { type: Number, required: true, min: 0 }, rate: { type: Number, enum: [5, 7, 10], required: true }, amount: { type: Number, required: true, min: 0 }, currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['eligible', 'approved', 'scheduled', 'paid', 'cancelled', 'disputed'], default: 'eligible', index: true },
  approvedAt: Date, approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, paidAt: Date, paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  paymentMethod: String, transactionReference: String, notes: String,
}, { timestamps: true });
commissionSchema.index({ employee: 1, status: 1, createdAt: -1 });
module.exports = mongoose.model('Commission', commissionSchema);
