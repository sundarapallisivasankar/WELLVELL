const mongoose = require('mongoose');

// Singleton document (there's only ever one row) for global on/off
// toggles that don't belong to any single content collection - e.g.
// hiding the whole Team section from the public site without deleting
// any team members. Add new toggles here as flat booleans as needed.
const siteSettingsSchema = new mongoose.Schema(
  {
    teamSectionEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Always returns the one settings doc, creating it with defaults on
// first access so callers never have to null-check.
siteSettingsSchema.statics.getSingleton = async function () {
  let settings = await this.findOne();
  if (!settings) settings = await this.create({});
  return settings;
};

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
