const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  sku: { type: String, trim: true, uppercase: true, default: '' },
  category: { type: String, trim: true, default: '' },
  buildCost: { type: Number, min: 0, default: 0 },
  unitPrice: { type: Number, min: 0, default: 0 },
  stock: { type: Number, min: 0, default: 0 },
  unitsSold: { type: Number, min: 0, default: 0 },
  totalRevenue: { type: Number, min: 0, default: 0 },
  status: { type: String, enum: ['building', 'ready', 'discontinued'], default: 'building', index: true },
  notes: { type: String, trim: true, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
