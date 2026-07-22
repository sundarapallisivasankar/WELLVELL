const mongoose = require('mongoose');
const { PROJECT_CATEGORIES } = require('../config/constants');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    coverImage: { type: String, required: true },
    images: [{ type: String }],
    techStack: [{ type: String }],
    category: { type: String, enum: PROJECT_CATEGORIES, required: true },
    githubUrl: { type: String },
    liveUrl: { type: String },
    client: { type: String },
    isFeatured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
