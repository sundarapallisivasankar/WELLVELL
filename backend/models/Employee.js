const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  client: { type: String, trim: true, maxlength: 160 },
  role: { type: String, trim: true, maxlength: 120 },
  status: { type: String, enum: ['planned', 'active', 'completed', 'paused'], default: 'active' },
  startedAt: Date,
  completedAt: Date,
  contribution: { type: String, trim: true, maxlength: 1500 },
  score: { type: Number, min: 0, max: 100 },
}, { timestamps: true });

const reviewSchema = new mongoose.Schema({
  period: { type: String, required: true, trim: true, maxlength: 80 },
  performanceScore: { type: Number, required: true, min: 0, max: 100 },
  behaviourScore: { type: Number, min: 0, max: 100 },
  communicationScore: { type: Number, min: 0, max: 100 },
  strengths: { type: String, trim: true, maxlength: 2000 },
  improvements: { type: String, trim: true, maxlength: 2000 },
  notes: { type: String, trim: true, maxlength: 3000 },
  reviewedAt: { type: Date, default: Date.now },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const documentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  type: { type: String, trim: true, maxlength: 80 },
  url: { type: String, required: true, trim: true, maxlength: 1000, validate: { validator: (value) => { try { return new URL(value).protocol === 'https:'; } catch { return false; } }, message: 'Document URL must be a valid HTTPS URL' } },
  publicId: { type: String, trim: true },
  expiresAt: Date,
  addedAt: { type: Date, default: Date.now },
}, { timestamps: true });

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true, uppercase: true, trim: true },
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
  portalUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  referralCode: { type: String, unique: true, sparse: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  personalEmail: { type: String, required: true, lowercase: true, trim: true },
  workEmail: { type: String, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  profile: {
    institution: { type: String, trim: true }, course: { type: String, trim: true },
    graduationYear: { type: String, trim: true }, address: { type: String, trim: true },
    emergencyContact: { type: String, trim: true }, profilePhoto: { type: String, trim: true },
  },
  applicationFields: [{ key: String, label: String, value: mongoose.Schema.Types.Mixed, copiedAt: Date, copiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } }],
  payout: {
    upiId: { type: String, trim: true, maxlength: 120 },
    paymentNumber: { type: String, trim: true, maxlength: 30 },
    provider: { type: String, enum: ['', 'upi', 'phonepe', 'googlepay', 'other'], default: '' },
  },
  jobTitle: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  employmentType: { type: String, trim: true },
  location: { type: String, trim: true },
  manager: { type: String, trim: true },
  joiningDate: { type: Date, required: true },
  probationEndDate: Date,
  status: { type: String, enum: ['preboarding', 'active', 'on-leave', 'exited'], default: 'preboarding', index: true },
  onboarding: [{ label: { type: String, required: true }, completed: { type: Boolean, default: false }, completedAt: Date }],
  skills: [{ type: String, trim: true, maxlength: 100 }],
  overallScore: { type: Number, min: 0, max: 100, default: 0 },
  behaviourSummary: { type: String, trim: true, maxlength: 3000 },
  projects: { type: [projectSchema], default: [] },
  performanceReviews: { type: [reviewSchema], default: [] },
  documents: { type: [documentSchema], default: [] },
  notes: { type: String, trim: true, maxlength: 5000 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

employeeSchema.index({ status: 1, joiningDate: -1 });
employeeSchema.index({ status: 1, overallScore: -1 });
employeeSchema.index({ name: 'text', personalEmail: 'text', employeeId: 'text' });
employeeSchema.index({ referralCode: 1, status: 1 });

module.exports = mongoose.model('Employee', employeeSchema);
