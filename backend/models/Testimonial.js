const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    role: { type: String },
    company: { type: String },
    photoUrl: { type: String },
    review: { type: String, required: true, maxlength: 500 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    projectRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    isApproved: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Testimonial', testimonialSchema);
