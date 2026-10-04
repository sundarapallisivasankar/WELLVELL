const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  key: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, required: true },
  value: mongoose.Schema.Types.Mixed,
}, { _id: false });

const activitySchema = new mongoose.Schema({
  type: { type: String, required: true },
  message: { type: String, required: true, maxlength: 1000 },
  by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  at: { type: Date, default: Date.now },
}, { _id: false });

const interviewSchema = new mongoose.Schema({
  round: { type: String, required: true, trim: true, maxlength: 100 },
  scheduledAt: { type: Date, required: true },
  timezone: { type: String, trim: true, maxlength: 80 },
  mode: { type: String, enum: ['video', 'phone', 'onsite'], required: true },
  meetingLink: { type: String, trim: true, maxlength: 500 },
  location: { type: String, trim: true, maxlength: 300 },
  instructions: { type: String, trim: true, maxlength: 1500 },
  notes: { type: String, trim: true, maxlength: 3000 },
  outcome: { type: String, enum: ['pending', 'passed', 'failed', 'rescheduled', 'cancelled'], default: 'pending' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
  jobSnapshot: { title: String, slug: String, department: String },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 30 },
  answers: { type: [answerSchema], default: [] },
  status: { type: String, enum: ['new', 'under-review', 'shortlisted', 'interview', 'selected', 'hired', 'rejected', 'not-selected', 'on-hold', 'withdrawn', 'spam'], default: 'new', index: true },
  hrNotes: { type: String, trim: true, maxlength: 5000 },
  evaluation: {
    rating: { type: Number, min: 1, max: 5 },
    recommendation: { type: String, enum: ['', 'strong-yes', 'yes', 'maybe', 'no', 'strong-no'], default: '' },
    notes: { type: String, trim: true, maxlength: 3000 },
  },
  interviews: { type: [interviewSchema], default: [] },
  emailHistory: [{ subject: String, sentAt: Date, sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, success: Boolean }],
  activities: { type: [activitySchema], default: [] },
  consent: { accepted: { type: Boolean, required: true }, acceptedAt: { type: Date, required: true }, policyVersion: { type: String, default: '2026-10-02' } },
  sourceIp: { type: String, select: false },
  userAgent: { type: String, select: false },
  deleteAt: { type: Date, default: null },
}, { timestamps: true });

applicationSchema.index({ job: 1, email: 1 }, { unique: true });
applicationSchema.index({ job: 1, status: 1, createdAt: -1 });
applicationSchema.index({ email: 1, createdAt: -1 });
applicationSchema.index({ updatedAt: 1, _id: 1 });
applicationSchema.index({ deleteAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Application', applicationSchema);
