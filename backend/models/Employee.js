const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true, uppercase: true, trim: true },
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
  name: { type: String, required: true, trim: true },
  personalEmail: { type: String, required: true, lowercase: true, trim: true },
  workEmail: { type: String, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  jobTitle: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  employmentType: { type: String, trim: true },
  location: { type: String, trim: true },
  manager: { type: String, trim: true },
  joiningDate: { type: Date, required: true },
  probationEndDate: Date,
  status: { type: String, enum: ['preboarding', 'active', 'on-leave', 'exited'], default: 'preboarding', index: true },
  onboarding: [{ label: { type: String, required: true }, completed: { type: Boolean, default: false }, completedAt: Date }],
  notes: { type: String, trim: true, maxlength: 5000 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

employeeSchema.index({ status: 1, joiningDate: -1 });
employeeSchema.index({ name: 'text', personalEmail: 'text', employeeId: 'text' });

module.exports = mongoose.model('Employee', employeeSchema);
