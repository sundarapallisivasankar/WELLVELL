const mongoose = require('mongoose');

// Admin-editable copy for lifecycle + custom emails. The three "core"
// lifecycle keys (welcome / payment_details / thank_you, see
// config/bootstrapEmailTemplates.js) are seeded on server start and
// protected from deletion since the quote/contact send-flow depends
// on them existing; admins can also add their own extra templates
// (key auto-generated from the name) for one-off or custom sends.
const emailTemplateSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String },
    subject: { type: String, required: true },
    heading: { type: String, required: true },
    body: { type: String, required: true }, // supports {{placeholder}} tokens + plain \n paragraphs
    ctaLabel: { type: String },
    ctaUrl: { type: String },
    placeholders: [{ type: String }], // documents available {{tokens}} for the admin UI
    isCore: { type: Boolean, default: false }, // seeded lifecycle template - cannot be deleted
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmailTemplate', emailTemplateSchema);
