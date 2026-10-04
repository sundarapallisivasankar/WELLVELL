const asyncHandler = require('express-async-handler');
const Application = require('../models/Application');
const Employee = require('../models/Employee');
const ContactRequest = require('../models/ContactRequest');
const Job = require('../models/Job');
const Project = require('../models/Project');
const QuoteRequest = require('../models/QuoteRequest');
const IntegrationSyncEvent = require('../models/IntegrationSyncEvent');
const IntegrationSyncState = require('../models/IntegrationSyncState');
const { istDayStart, parseCursor, encodeCursor } = require('../utils/integrationPaging');

const PAGE_DEFAULT = 50;
const PAGE_MAX = 100;
const terminalApplicationStatuses = ['hired', 'rejected', 'not-selected', 'withdrawn', 'spam'];

function applyIncrementalFilter(req, res) {
  const clauses = [];
  if (req.query.updatedAfter) {
    const updatedAfter = new Date(req.query.updatedAfter);
    if (Number.isNaN(updatedAfter.getTime())) {
      res.status(400).json({ success: false, message: 'updatedAfter must be a valid ISO timestamp' });
      return null;
    }
    clauses.push({ updatedAt: { $gt: updatedAfter } });
  }
  if (req.query.cursor) {
    const cursor = parseCursor(String(req.query.cursor));
    if (!cursor) {
      res.status(400).json({ success: false, message: 'Invalid cursor' });
      return null;
    }
    clauses.push({ $or: [
      { updatedAt: { $gt: cursor.updatedAt } },
      { updatedAt: cursor.updatedAt, _id: { $gt: cursor.id } },
    ] });
  }
  return clauses.length ? { $and: clauses } : {};
}

function paginatedList(Model, projection, defaultFilter = {}) {
  return asyncHandler(async (req, res) => {
    const incremental = applyIncrementalFilter(req, res);
    if (incremental === null) return;
    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isInteger(parsedLimit) ? Math.max(1, Math.min(PAGE_MAX, parsedLimit)) : PAGE_DEFAULT;
    const filter = Object.keys(incremental).length ? { $and: [defaultFilter, incremental] } : defaultFilter;
    const rows = await Model.find(filter).select(projection).sort({ updatedAt: 1, _id: 1 }).limit(limit + 1).lean();
    const hasMore = rows.length > limit;
    if (hasMore) rows.pop();
    res.json({
      success: true,
      data: rows.map(({ _id, ...row }) => ({ ...row, id: String(_id) })),
      pagination: { limit, hasMore, nextCursor: hasMore ? encodeCursor(rows.at(-1)) : null },
      sync: { serverTime: new Date().toISOString() },
    });
  });
}

exports.capabilities = (req, res) => {
  const scopes = req.integrationClient.scopes;
  const resources = [];
  if (scopes.includes('summary:read')) resources.push('summary');
  if (scopes.includes('content:read')) resources.push('portfolioProjects');
  if (scopes.includes('leads:read')) resources.push('quotes', 'contacts');
  if (scopes.includes('hiring:read')) resources.push('hiringSummary', 'jobs', 'applications', 'interviews', 'employeeSummary', 'overdueRecruitment');
  res.json({ success: true, data: { version: 1, readOnly: true, scopes, resources, eventFeed: scopes.includes('events:read') } });
};

exports.summary = asyncHandler(async (_req, res) => {
  const dayStartsAt = istDayStart();
  const [newQuotesToday, newContactsToday, newApplicationsToday, openApplications, publishedJobs, portfolioProjects, ...latest] = await Promise.all([
    QuoteRequest.countDocuments({ createdAt: { $gte: dayStartsAt } }),
    ContactRequest.countDocuments({ createdAt: { $gte: dayStartsAt } }),
    Application.countDocuments({ createdAt: { $gte: dayStartsAt } }),
    Application.countDocuments({ status: { $nin: terminalApplicationStatuses } }),
    Job.countDocuments({ status: 'published' }),
    Project.countDocuments(),
    QuoteRequest.findOne().sort({ updatedAt: -1 }).select('updatedAt').lean(),
    ContactRequest.findOne().sort({ updatedAt: -1 }).select('updatedAt').lean(),
    Application.findOne().sort({ updatedAt: -1 }).select('updatedAt').lean(),
    Project.findOne().sort({ updatedAt: -1 }).select('updatedAt').lean(),
  ]);
  const timestamps = latest.map((doc) => doc?.updatedAt).filter(Boolean).map((date) => new Date(date).getTime());
  res.json({ success: true, data: {
    newQuotesToday, newContactsToday, newApplicationsToday, openApplications, publishedJobs,
    portfolioProjects,
    lastChangedAt: timestamps.length ? new Date(Math.max(...timestamps)).toISOString() : null,
    dayStartsAt: dayStartsAt.toISOString(),
    timezone: 'Asia/Kolkata',
    generatedAt: new Date().toISOString(),
  } });
});

exports.portfolioProjects = paginatedList(Project, 'title slug description techStack category liveUrl updatedAt');
exports.quotes = paginatedList(QuoteRequest, 'projectType status createdAt updatedAt');
exports.contacts = paginatedList(ContactRequest, 'status createdAt updatedAt');
exports.jobs = paginatedList(Job, 'title slug department employmentType status createdAt updatedAt');
exports.applications = paginatedList(Application, 'jobSnapshot status createdAt updatedAt');

exports.hiringSummary = asyncHandler(async (_req, res) => {
  const dayStartsAt = istDayStart();
  const [publishedJobs, newApplicationsToday, grouped] = await Promise.all([
    Job.countDocuments({ status: 'published' }),
    Application.countDocuments({ createdAt: { $gte: dayStartsAt } }),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  res.json({ success: true, data: {
    publishedJobs,
    newApplicationsToday,
    applicationsByStatus: Object.fromEntries(grouped.map(({ _id, count }) => [_id, count])),
    generatedAt: new Date().toISOString(),
    timezone: 'Asia/Kolkata',
  } });
});

exports.events = asyncHandler(async (req, res) => {
  const after = Number(req.query.after ?? 0);
  const parsedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isInteger(parsedLimit) ? Math.max(1, Math.min(200, parsedLimit)) : 100;
  if (!Number.isSafeInteger(after) || after < 0) return res.status(400).json({ success: false, message: 'after must be a non-negative sequence number' });

  const [oldest, newest, checkpoint] = await Promise.all([
    IntegrationSyncEvent.findOne().sort({ sequence: 1 }).select('sequence').lean(),
    IntegrationSyncEvent.findOne().sort({ sequence: -1 }).select('sequence').lean(),
    IntegrationSyncState.findById('wellvell-igris-change-stream').select('lastSequence').lean(),
  ]);
  const latestSequence = checkpoint?.lastSequence ?? newest?.sequence ?? 0;
  if (after > latestSequence) return res.status(400).json({ success: false, message: 'after is beyond the latest event sequence' });
  if ((oldest && after < oldest.sequence - 1) || (!oldest && after < latestSequence)) {
    return res.status(410).json({ success: false, code: 'event_history_expired', fullSyncRequired: true, oldestSequence: (oldest?.sequence ?? latestSequence + 1) });
  }

  const events = await IntegrationSyncEvent.find({ sequence: { $gt: after } })
    .sort({ sequence: 1 }).limit(limit + 1).select('-_id -__v').lean();
  const hasMore = events.length > limit;
  if (hasMore) events.pop();
  const nextAfter = events.length ? events.at(-1).sequence : after;
  res.json({ success: true, data: events, pagination: { limit, hasMore, nextAfter }, sync: { serverTime: new Date().toISOString(), latestSequence } });
});

// Integration responses expose operational metadata, never candidate identities or interview links.
exports.interviews = asyncHandler(async (_req, res) => {
  const start = istDayStart();
  const end = new Date(start.getTime() + 7 * 86400000);
  const rows = await Application.aggregate([
    { $unwind: '$interviews' },
    { $match: { 'interviews.scheduledAt': { $gte: start, $lt: end }, 'interviews.outcome': 'pending' } },
    { $sort: { 'interviews.scheduledAt': 1 } }, { $limit: 100 },
    { $project: { _id: 0, applicationId: '$_id', job: '$jobSnapshot.title', round: '$interviews.round', scheduledAt: '$interviews.scheduledAt', mode: '$interviews.mode', outcome: '$interviews.outcome' } },
  ]);
  res.json({ success: true, data: { interviews: rows, bounded: rows.length === 100, from: start, to: end, timezone: 'Asia/Kolkata', generatedAt: new Date().toISOString() } });
});
exports.employeeSummary = asyncHandler(async (_req, res) => {
  const grouped = await Employee.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  res.json({ success: true, data: { byStatus: Object.fromEntries(grouped.map(row => [row._id, row.count])), total: grouped.reduce((sum, row) => sum + row.count, 0), generatedAt: new Date().toISOString() } });
});
exports.overdue = asyncHandler(async (_req, res) => {
  const staleBefore = new Date(Date.now() - 7 * 86400000);
  const [staleApplications, overdueInterviews] = await Promise.all([
    Application.countDocuments({ status: { $nin: terminalApplicationStatuses }, updatedAt: { $lt: staleBefore } }),
    Application.countDocuments({ interviews: { $elemMatch: { outcome: 'pending', scheduledAt: { $lt: new Date() } } } }),
  ]);
  res.json({ success: true, data: { staleApplications, applicationsWithPastPendingInterviews: overdueInterviews, staleThresholdDays: 7, generatedAt: new Date().toISOString() } });
});
