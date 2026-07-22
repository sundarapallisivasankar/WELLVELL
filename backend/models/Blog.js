const mongoose = require('mongoose');

// Schema exists now so the folder structure and API are blog-ready;
// no CMS/editor UI is built yet per the brief ("future ready").
const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    excerpt: { type: String, maxlength: 300 },
    content: { type: String },
    coverImage: { type: String },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    category: { type: String },
    tags: [{ type: String }],
    comments: [
      {
        name: String,
        email: String,
        message: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

blogSchema.index({ title: 'text', excerpt: 'text', tags: 'text' });

module.exports = mongoose.model('Blog', blogSchema);
