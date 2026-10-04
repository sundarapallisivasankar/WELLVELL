const mongoose = require('mongoose');

const BUILTIN_KEYS = ['phone', 'location', 'organization', 'qualification', 'graduationYear', 'experience', 'currentRole', 'skills', 'linkedinUrl', 'githubUrl', 'portfolioUrl', 'availability', 'compensation'];
const FIELD_TYPES = ['short-text', 'long-text', 'yes-no', 'single-choice', 'multiple-choice', 'date', 'number', 'url'];

const builtInFieldSchema = new mongoose.Schema({
  key: { type: String, enum: BUILTIN_KEYS, required: true },
  label: { type: String, required: true, trim: true, maxlength: 80 },
  placeholder: { type: String, trim: true, maxlength: 160 },
  enabled: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, { _id: false });

const customFieldSchema = new mongoose.Schema({
  key: { type: String, required: true, trim: true, maxlength: 80 },
  label: { type: String, required: true, trim: true, maxlength: 160 },
  helpText: { type: String, trim: true, maxlength: 300 },
  placeholder: { type: String, trim: true, maxlength: 160 },
  type: { type: String, enum: FIELD_TYPES, required: true },
  required: { type: Boolean, default: false },
  options: [{ type: String, trim: true, maxlength: 120 }],
  order: { type: Number, default: 0 },
  min: Number,
  max: Number,
}, { _id: false });

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  department: { type: String, required: true, trim: true, maxlength: 80 },
  location: { type: String, required: true, trim: true, maxlength: 120 },
  workplaceType: { type: String, enum: ['remote', 'hybrid', 'onsite'], required: true },
  employmentType: { type: String, enum: ['full-time', 'part-time', 'internship', 'contract', 'campus-ambassador'], required: true },
  experienceLevel: { type: String, trim: true, maxlength: 100 },
  summary: { type: String, required: true, trim: true, maxlength: 320 },
  description: { type: String, required: true, trim: true, maxlength: 10000 },
  responsibilities: [{ type: String, trim: true, maxlength: 500 }],
  requiredSkills: [{ type: String, trim: true, maxlength: 100 }],
  preferredSkills: [{ type: String, trim: true, maxlength: 100 }],
  qualifications: [{ type: String, trim: true, maxlength: 500 }],
  benefits: [{ type: String, trim: true, maxlength: 500 }],
  compensation: { type: String, trim: true, maxlength: 200 },
  hiringProcess: [{ type: String, trim: true, maxlength: 300 }],
  applicationDeadline: Date,
  status: { type: String, enum: ['draft', 'published', 'paused', 'closed', 'archived'], default: 'draft', index: true },
  builtInFields: { type: [builtInFieldSchema], default: [] },
  customFields: { type: [customFieldSchema], default: [] },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

jobSchema.index({ status: 1, applicationDeadline: 1, createdAt: -1 });
jobSchema.index({ department: 1, employmentType: 1, workplaceType: 1 });
jobSchema.index({ updatedAt: 1, _id: 1 });

module.exports = mongoose.model('Job', jobSchema);
module.exports.BUILTIN_KEYS = BUILTIN_KEYS;
module.exports.FIELD_TYPES = FIELD_TYPES;
