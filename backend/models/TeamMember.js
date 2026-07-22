const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true },
    bio: { type: String, maxlength: 300 },
    photoUrl: { type: String },
    skills: [{ type: String }],
    socials: {
      github: { type: String },
      linkedin: { type: String },
      email: { type: String },
      portfolio: { type: String },
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TeamMember', teamMemberSchema);
