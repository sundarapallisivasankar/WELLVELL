const mongoose = require('mongoose');

const productSaleSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  buyerName: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true, min: 0.01 },
  method: { type: String, trim: true, default: '' },
  reference: { type: String, trim: true, default: '' },
  note: { type: String, trim: true, default: '' },
  soldAt: { type: Date, default: Date.now, index: true },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('ProductSale', productSaleSchema);
