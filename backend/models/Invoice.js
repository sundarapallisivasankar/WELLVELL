const mongoose = require('mongoose');

// Schema for the future client-portal "Invoices / Payment Status" view.
// Payment gateway (Stripe/Razorpay) wiring happens later; this just
// establishes the shape so the portal UI has real data to bind to.
const invoiceSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    invoiceNumber: { type: String, required: true, unique: true },
    amountINR: { type: Number, required: true },
    status: {
      type: String,
      enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'],
      default: 'draft',
    },
    dueDate: { type: Date },
    paidAt: { type: Date },
    paymentGateway: { type: String, enum: ['stripe', 'razorpay', 'manual'], default: 'manual' },
    paymentReference: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Invoice', invoiceSchema);
