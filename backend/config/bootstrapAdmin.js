const User = require('../models/User');

// Runs once on server start. If no super-admin exists yet and
// SUPER_ADMIN_EMAIL/SUPER_ADMIN_PASSWORD are set in .env, creates one -
// this is the only way to get the first super-admin account without
// hand-editing the database.
const bootstrapSuperAdmin = async () => {
  const existing = await User.findOne({ role: 'super-admin' });
  if (existing) return;

  const { SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD } = process.env;
  if (!SUPER_ADMIN_EMAIL || !SUPER_ADMIN_PASSWORD) {
    console.log('[bootstrapAdmin] No super-admin exists and SUPER_ADMIN_EMAIL/PASSWORD are not set - skipping.');
    return;
  }

  const alreadyTaken = await User.findOne({ email: SUPER_ADMIN_EMAIL });
  if (alreadyTaken) {
    console.log(`[bootstrapAdmin] SUPER_ADMIN_EMAIL (${SUPER_ADMIN_EMAIL}) is already registered under a different role - skipping.`);
    return;
  }

  await User.create({
    name: 'Super Admin',
    email: SUPER_ADMIN_EMAIL,
    password: SUPER_ADMIN_PASSWORD,
    role: 'super-admin',
  });
  console.log(`[bootstrapAdmin] Created super-admin account for ${SUPER_ADMIN_EMAIL}`);
};

module.exports = bootstrapSuperAdmin;
