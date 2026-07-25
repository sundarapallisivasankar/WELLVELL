const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { success, created } = require('../utils/apiResponse');

// All routes here are super-admin only (see routes/adminRoutes.js).

// POST /api/admin — super-admin creates a new admin account
exports.createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, canWrite = true } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    res.statusCode = 400;
    throw new Error('An account with this email already exists');
  }

  const admin = await User.create({
    name,
    email,
    password,
    role: 'admin',
    permissions: { canWrite },
  });

  created(res, {
    id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    permissions: admin.permissions,
    isActive: admin.isActive,
  });
});

// GET /api/admin — list every admin/super-admin account
exports.getAdmins = asyncHandler(async (req, res) => {
  const admins = await User.find({ role: { $in: ['admin', 'super-admin'] } }).sort('-createdAt');
  success(res, 200, admins, { count: admins.length });
});

// PUT /api/admin/:id/permissions — grant/revoke write access
exports.updateAdminPermissions = asyncHandler(async (req, res) => {
  const { canWrite } = req.body;
  const admin = await User.findOne({ _id: req.params.id, role: 'admin' });

  if (!admin) {
    res.statusCode = 404;
    throw new Error('Admin not found');
  }

  admin.permissions = { canWrite: !!canWrite };
  await admin.save();
  success(res, 200, admin);
});

// PUT /api/admin/:id/block — deactivate an admin (locks them out of login)
exports.blockAdmin = asyncHandler(async (req, res) => {
  const admin = await setAdminActive(res, req.params.id, false);
  success(res, 200, admin);
});

// PUT /api/admin/:id/unblock — reactivate an admin
exports.unblockAdmin = asyncHandler(async (req, res) => {
  const admin = await setAdminActive(res, req.params.id, true);
  success(res, 200, admin);
});

async function setAdminActive(res, id, isActive) {
  const admin = await User.findOne({ _id: id, role: 'admin' });
  if (!admin) {
    res.statusCode = 404;
    throw new Error('Admin not found');
  }
  admin.isActive = isActive;
  await admin.save();
  return admin;
}
