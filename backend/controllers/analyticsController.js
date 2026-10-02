const asyncHandler = require('express-async-handler');
const { UAParser } = require('ua-parser-js');
const Visitor = require('../models/Visitor');
const PageView = require('../models/PageView');
const { success, created } = require('../utils/apiResponse');

// POST /api/analytics/track — public, called once per page view by the
// frontend. Relies on req.visitorId set by middleware/visitorTracking.js.
exports.trackPageView = asyncHandler(async (req, res) => {
  const { path, title, referrer } = req.body;
  const clientVisitorId = typeof req.body.visitorId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(req.body.visitorId)
    ? req.body.visitorId
    : null;
  const visitorId = clientVisitorId || req.visitorId;

  if (!visitorId || !path) {
    res.statusCode = 400;
    throw new Error('Missing visitor or path');
  }

  const userAgent = req.headers['user-agent'] || '';
  const ua = new UAParser(userAgent).getResult();

  await Visitor.findOneAndUpdate(
    { visitorId },
    {
      $inc: { visitCount: 1 },
      $set: {
        lastSeenAt: new Date(),
        ip: req.ip,
        userAgent,
        device: ua.device.type || 'desktop',
        browser: ua.browser.name || 'unknown',
        os: ua.os.name || 'unknown',
      },
      $setOnInsert: {
        firstSeenAt: new Date(),
        referrerFirst: referrer || '',
      },
    },
    { upsert: true, setDefaultsOnInsert: true }
  );

  const pageView = await PageView.create({
    visitorId,
    path,
    title,
    referrer,
    ip: req.ip,
    userAgent,
  });

  created(res, pageView);
});

// GET /api/analytics/overview — admin-only
exports.getOverview = asyncHandler(async (req, res) => {
  const [uniqueVisitors, totalPageViews, topPages, quoteConversions, contactConversions] = await Promise.all([
    Visitor.aggregate([{ $match: { visitorId: { $exists: true, $ne: '' } } }, { $group: { _id: '$visitorId' } }, { $count: 'total' }]),
    PageView.countDocuments(),
    PageView.aggregate([
      { $group: { _id: '$path', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    Visitor.countDocuments({ convertedToQuote: true }),
    Visitor.countDocuments({ convertedToContact: true }),
  ]);

  success(res, 200, {
    totalVisitors: uniqueVisitors[0]?.total || 0,
    totalPageViews,
    topPages: topPages.map((p) => ({ path: p._id, views: p.count })),
    quoteConversions,
    contactConversions,
  });
});

// GET /api/analytics/visitors — admin-only, paginated
exports.getVisitors = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

  const [visitors, count] = await Promise.all([
    Visitor.aggregate([
      { $match: { visitorId: { $exists: true, $ne: '' } } },
      { $sort: { lastSeenAt: -1 } },
      { $group: {
        _id: '$visitorId',
        latest: { $first: '$$ROOT' },
        convertedToQuote: { $max: { $cond: ['$convertedToQuote', 1, 0] } },
        convertedToContact: { $max: { $cond: ['$convertedToContact', 1, 0] } },
        visitCount: { $sum: '$visitCount' },
      } },
      { $replaceRoot: { newRoot: { $mergeObjects: ['$latest', { convertedToQuote: { $gt: ['$convertedToQuote', 0] }, convertedToContact: { $gt: ['$convertedToContact', 0] }, visitCount: '$visitCount' }] } } },
      { $sort: { lastSeenAt: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
    ]),
    Visitor.aggregate([{ $match: { visitorId: { $exists: true, $ne: '' } } }, { $group: { _id: '$visitorId' } }, { $count: 'total' }]),
  ]);
  const total = count[0]?.total || 0;

  success(res, 200, visitors, { count: visitors.length, total, page, pages: Math.ceil(total / limit) });
});

// GET /api/analytics/visitors/:visitorId — admin-only, one visitor's
// full page-view journey (the "funnel" view).
exports.getVisitorJourney = asyncHandler(async (req, res) => {
  const visitor = await Visitor.findOne({ visitorId: req.params.visitorId });
  if (!visitor) {
    res.statusCode = 404;
    throw new Error('Visitor not found');
  }

  const journey = await PageView.find({ visitorId: req.params.visitorId }).sort('createdAt');
  success(res, 200, { visitor, journey });
});
