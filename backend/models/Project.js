const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    coverImage: { type: String, required: true },
    images: [{ type: String }],
    techStack: [{ type: String }],
    // Free text, not an enum - see Service.js's category field for why.
    category: { type: String, required: true, trim: true },
    githubUrl: { type: String },
    liveUrl: { type: String },
    client: { type: String },
    isFeatured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

projectSchema.index({ updatedAt: 1, _id: 1 });

module.exports = mongoose.model('Project', projectSchema);
