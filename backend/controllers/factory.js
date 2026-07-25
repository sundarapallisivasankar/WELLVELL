const asyncHandler = require('express-async-handler');
const { success, created } = require('../utils/apiResponse');

/**
 * Generic controller factory for straightforward resources
 * (Service, Project, TeamMember, Testimonial, FAQ, PricingPlan).
 * Keeps CRUD logic in one place — a brand new admin-managed
 * resource just needs a model + a thin route file, not new
 * controller code.
 */

// GET /api/resource  — supports ?category=, ?isFeatured=, ?sort=, ?limit=
const getAll = (Model, defaultSort = 'order') =>
  asyncHandler(async (req, res) => {
    const filter = { ...req.query };
    ['sort', 'limit', 'page'].forEach((key) => delete filter[key]);

    // Only show active/approved items by default - except to a logged
    // in admin/super-admin (req.user, via the soft attachUserIfPresent
    // middleware on these routes), who needs to see and manage
    // inactive/unapproved items too. An explicit ?isActive=/?isApproved=
    // query still always wins either way.
    const isAdminRequest = req.user && (req.user.role === 'admin' || req.user.role === 'super-admin');
    if (!isAdminRequest && Model.schema.path('isActive') && filter.isActive === undefined) {
      filter.isActive = true;
    }
    if (!isAdminRequest && Model.schema.path('isApproved') && filter.isApproved === undefined) {
      filter.isApproved = true;
    }

    const sort = req.query.sort || defaultSort;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 0;

    const query = Model.find(filter).sort(sort);
    if (limit) query.limit(limit);

    const results = await query;
    success(res, 200, results, { count: results.length });
  });

// GET /api/resource/:id  (falls back to :slug if the model has one)
const getOne = (Model) =>
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const hasSlug = !!Model.schema.path('slug');
    const query = hasSlug && !id.match(/^[0-9a-fA-F]{24}$/) ? { slug: id } : { _id: id };

    const doc = await Model.findOne(query);
    if (!doc) {
      res.statusCode = 404;
      throw new Error('Resource not found');
    }
    success(res, 200, doc);
  });

// POST /api/resource  (future admin-only)
const createOne = (Model) =>
  asyncHandler(async (req, res) => {
    const doc = await Model.create(req.body);
    created(res, doc);
  });

// PUT /api/resource/:id  (future admin-only)
const updateOne = (Model) =>
  asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) {
      res.statusCode = 404;
      throw new Error('Resource not found');
    }
    success(res, 200, doc);
  });

// DELETE /api/resource/:id  (future admin-only)
const deleteOne = (Model) =>
  asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.statusCode = 404;
      throw new Error('Resource not found');
    }
    success(res, 200, { id: req.params.id, deleted: true });
  });

module.exports = { getAll, getOne, createOne, updateOne, deleteOne };
