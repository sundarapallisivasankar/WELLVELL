const asyncHandler = require('express-async-handler');
const Project = require('../models/Project');
const Testimonial = require('../models/Testimonial');
const Technology = require('../models/Technology');
const { success } = require('../utils/apiResponse');

// GET /api/stats — public. Powers the homepage's animated stat
// counters (projects/clients/technologies) so they reflect real data
// instead of a hardcoded array.
exports.getStats = asyncHandler(async (req, res) => {
  const [projectsCount, clientsCount, technologiesCount] = await Promise.all([
    Project.countDocuments({}),
    Testimonial.countDocuments({ isApproved: true }),
    Technology.countDocuments({ isActive: true }),
  ]);

  success(res, 200, {
    projectsCount,
    clientsCount,
    technologiesCount,
    // Descriptive, not a database metric.
    supportAvailability: '24/7',
  });
});
