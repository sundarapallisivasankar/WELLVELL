const asyncHandler = require('express-async-handler');
const crypto = require('crypto');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Employee = require('../models/Employee');
const Certificate = require('../models/Certificate');
const CertificateTemplate = require('../models/CertificateTemplate');
const { sendEmail } = require('../services/emailService');
const { generateCertificatePdf } = require('../services/certificateService');

const FINAL_DELETE_STATUSES = new Set(['rejected', 'not-selected']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const cleanString = (value, max = 1000) => String(value ?? '').trim().slice(0, max);
const list = (value, maxItems = 50, maxLength = 500) => (Array.isArray(value) ? value : [])
  .slice(0, maxItems).map((item) => cleanString(item, maxLength)).filter(Boolean);
const slugify = (value) => cleanString(value, 120).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const CERTIFICATE_TYPES = new Set(['campus-ambassador', 'internship']);
const DEFAULT_CERTIFICATE = {
  type: 'campus-ambassador', name: 'Campus Ambassador Certificate', heading: 'Certificate of Appreciation',
  introText: 'This certificate is proudly presented to',
  achievementText: 'for successfully serving as a Campus Ambassador for {{program}} and demonstrating initiative, professionalism, and meaningful contribution to the Wellvell community.',
  signatoryName: 'Authorized Signatory', signatoryTitle: 'Wellvell', signatureUrl: '',
  brandLine: 'SEAMLESS SYSTEMS · INFINITE GROWTH', footerText: 'Issued by Wellvell',
  accentColor: '#12968f', secondaryColor: '#075c40', backgroundColor: '#fbfcf8', titleColor: '#15251f', curveStyle: 'soft-waves',
};
const color = (value, fallback) => /^#[0-9a-fA-F]{6}$/.test(value || '') ? value : fallback;
const normalizeCertificateTemplate = (body, type) => ({
  type, name: cleanString(body.name, 120), heading: cleanString(body.heading, 120), introText: cleanString(body.introText, 300), achievementText: cleanString(body.achievementText, 800),
  signatoryName: cleanString(body.signatoryName, 120), signatoryTitle: cleanString(body.signatoryTitle, 120), signatureUrl: cleanString(body.signatureUrl, 1000),
  brandLine: cleanString(body.brandLine, 160), footerText: cleanString(body.footerText, 240), accentColor: color(body.accentColor, '#12968f'),
  secondaryColor: color(body.secondaryColor, '#075c40'), backgroundColor: color(body.backgroundColor, '#fbfcf8'), titleColor: color(body.titleColor, '#15251f'),
  curveStyle: ['soft-waves', 'minimal-arcs'].includes(body.curveStyle) ? body.curveStyle : 'soft-waves',
});
const certificateSequence = async (type) => `WV-${type === 'campus-ambassador' ? 'CA' : 'INT'}-${new Date().getFullYear()}-${String((await Certificate.countDocuments({ type })) + 1).padStart(4, '0')}`;
const findInstitution = (application) => application.answers.find((answer) => /college|institution|university/i.test(`${answer.key} ${answer.label}`))?.value || '';

function normalizeJobPayload(body) {
  const customKeys = new Set();
  const builtInFields = (Array.isArray(body.builtInFields) ? body.builtInFields : []).map((field, index) => ({
    key: field.key,
    label: cleanString(field.label, 80),
    placeholder: cleanString(field.placeholder, 160),
    enabled: !!field.enabled,
    required: !!field.enabled && !!field.required,
    order: Number.isFinite(Number(field.order)) ? Number(field.order) : index,
  }));
  const customFields = (Array.isArray(body.customFields) ? body.customFields : []).slice(0, 30).map((field, index) => {
    const key = slugify(field.key || field.label || `question-${index + 1}`);
    if (!key || customKeys.has(key)) throw Object.assign(new Error('Every custom field must have a unique label.'), { statusCode: 400 });
    customKeys.add(key);
    return {
      key, label: cleanString(field.label, 160), helpText: cleanString(field.helpText, 300), placeholder: cleanString(field.placeholder, 160), type: field.type,
      required: !!field.required, options: list(field.options, 30, 120), order: Number(field.order) || index,
      min: field.min === '' || field.min == null ? undefined : Number(field.min),
      max: field.max === '' || field.max == null ? undefined : Number(field.max),
    };
  });
  return {
    title: cleanString(body.title, 120), slug: slugify(body.slug || body.title), department: cleanString(body.department, 80),
    location: cleanString(body.location, 120), workplaceType: body.workplaceType, employmentType: body.employmentType,
    experienceLevel: cleanString(body.experienceLevel, 100), summary: cleanString(body.summary, 320),
    description: cleanString(body.description, 10000), responsibilities: list(body.responsibilities),
    requiredSkills: list(body.requiredSkills, 50, 100), preferredSkills: list(body.preferredSkills, 50, 100),
    qualifications: list(body.qualifications), benefits: list(body.benefits), compensation: cleanString(body.compensation, 200),
    hiringProcess: list(body.hiringProcess, 20, 300), applicationDeadline: body.applicationDeadline || null,
    status: body.status || 'draft', builtInFields, customFields,
  };
}

exports.listPublicJobs = asyncHandler(async (req, res) => {
  const now = new Date();
  const jobs = await Job.find({ status: 'published', $or: [{ applicationDeadline: null }, { applicationDeadline: { $gte: now } }] })
    .select('-builtInFields -customFields -createdBy -updatedBy').sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: jobs });
});

exports.getPublicJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ slug: req.params.slug, status: { $in: ['published', 'paused', 'closed'] } }).lean();
  if (!job) { res.status(404); throw new Error('Job not found'); }
  res.json({ success: true, data: job });
});

exports.listJobsAdmin = asyncHandler(async (req, res) => {
  const jobs = await Job.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: jobs });
});

exports.createJob = asyncHandler(async (req, res) => {
  const job = await Job.create({ ...normalizeJobPayload(req.body), createdBy: req.user._id, updatedBy: req.user._id });
  res.status(201).json({ success: true, data: job });
});

exports.updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, { ...normalizeJobPayload(req.body), updatedBy: req.user._id }, { new: true, runValidators: true });
  if (!job) { res.status(404); throw new Error('Job not found'); }
  res.json({ success: true, data: job });
});

exports.deleteJob = asyncHandler(async (req, res) => {
  const hasApplications = await Application.exists({ job: req.params.id });
  if (hasApplications) { res.status(409); throw new Error('Archive jobs with applications instead of deleting them.'); }
  const job = await Job.findByIdAndDelete(req.params.id);
  if (!job) { res.status(404); throw new Error('Job not found'); }
  res.json({ success: true, message: 'Job deleted' });
});

const captchaSecret = () => process.env.CAPTCHA_SECRET || process.env.JWT_SECRET;
const signCaptcha = (payload) => crypto.createHmac('sha256', captchaSecret()).update(payload).digest('base64url');

exports.createCaptcha = asyncHandler(async (req, res) => {
  const left = crypto.randomInt(2, 13);
  const right = crypto.randomInt(1, 10);
  const operation = crypto.randomInt(0, 2) === 0 ? '+' : '−';
  const answer = operation === '+' ? left + right : left - right;
  const expiresAt = Date.now() + 10 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ answer, expiresAt, nonce: crypto.randomBytes(12).toString('hex') })).toString('base64url');
  res.set('Cache-Control', 'no-store');
  res.json({ success: true, data: { question: `${left} ${operation} ${right}`, token: `${payload}.${signCaptcha(payload)}`, expiresAt } });
});

function verifyCaptcha(token, submittedAnswer) {
  if (!token || submittedAnswer === '' || submittedAnswer == null || !captchaSecret()) return false;
  const [payload, signature] = String(token).split('.');
  if (!payload || !signature) return false;
  const expected = signCaptcha(payload);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(actualBuffer, expectedBuffer)) return false;
  try {
    const challenge = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return challenge.expiresAt >= Date.now() && Number(submittedAnswer) === challenge.answer;
  } catch { return false; }
}

function validateAnswer(field, raw) {
  const empty = raw === undefined || raw === null || raw === '' || (Array.isArray(raw) && !raw.length);
  if (field.required && empty) throw Object.assign(new Error(`${field.label} is required.`), { statusCode: 400 });
  if (empty) return undefined;
  if (field.type === 'multiple-choice') {
    const values = Array.isArray(raw) ? raw.map((v) => cleanString(v, 120)) : [];
    if (values.some((v) => !field.options.includes(v))) throw Object.assign(new Error(`${field.label} contains an invalid choice.`), { statusCode: 400 });
    return values;
  }
  if (field.type === 'single-choice' && !field.options.includes(String(raw))) throw Object.assign(new Error(`${field.label} contains an invalid choice.`), { statusCode: 400 });
  if (field.type === 'yes-no' && !['yes', 'no'].includes(String(raw))) throw Object.assign(new Error(`${field.label} must be yes or no.`), { statusCode: 400 });
  if (field.type === 'url') {
    let url;
    try { url = new URL(String(raw)); } catch { throw Object.assign(new Error(`${field.label} must be a complete HTTPS URL.`), { statusCode: 400 }); }
    if (url.protocol !== 'https:') throw Object.assign(new Error(`${field.label} must start with https://.`), { statusCode: 400 });
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (field.key === 'linkedinUrl' && (!((host === 'linkedin.com' || host.endsWith('.linkedin.com'))) || !url.pathname.startsWith('/in/') || url.pathname.split('/').filter(Boolean).length < 2)) throw Object.assign(new Error('LinkedIn URL must be a complete linkedin.com/in/profile URL.'), { statusCode: 400 });
    if (field.key === 'githubUrl' && (!(host === 'github.com' || host.endsWith('.github.com')) || url.pathname.split('/').filter(Boolean).length < 1)) throw Object.assign(new Error('GitHub URL must include a github.com username.'), { statusCode: 400 });
  }
  if (field.type === 'number' && !Number.isFinite(Number(raw))) throw Object.assign(new Error(`${field.label} must be a number.`), { statusCode: 400 });
  const value = field.type === 'number' ? Number(raw) : cleanString(raw, field.type === 'long-text' ? 4000 : 500);
  if (typeof value === 'number' && ((field.min != null && value < field.min) || (field.max != null && value > field.max))) throw Object.assign(new Error(`${field.label} is outside the allowed range.`), { statusCode: 400 });
  return value;
}

exports.submitApplication = asyncHandler(async (req, res) => {
  if (req.body.website) { res.status(400); throw new Error('Unable to submit application.'); }
  if (!verifyCaptcha(req.body.captchaToken, req.body.captchaAnswer)) { res.status(400); throw new Error('The security answer is incorrect or expired. Please try a new question.'); }
  const job = await Job.findOne({ slug: req.params.slug });
  const expired = job?.applicationDeadline && new Date(job.applicationDeadline) < new Date();
  if (!job || job.status !== 'published' || expired) { res.status(409); throw new Error('This job is not accepting applications.'); }
  const name = cleanString(req.body.name, 120);
  const email = cleanString(req.body.email, 254).toLowerCase();
  if (name.length < 2 || !EMAIL_RE.test(email)) { res.status(400); throw new Error('Enter a valid name and email address.'); }
  if (req.body.consent !== true) { res.status(400); throw new Error('You must accept the Privacy Policy and Terms & Conditions.'); }
  const provided = req.body.answers && typeof req.body.answers === 'object' ? req.body.answers : {};
  const fields = [
    ...job.builtInFields.filter((f) => f.enabled).map((f) => ({ ...f.toObject(), type: f.key.includes('Url') ? 'url' : 'short-text' })),
    ...job.customFields.map((f) => f.toObject()),
  ];
  const answers = fields.map((field) => ({ key: field.key, label: field.label, type: field.type, value: validateAnswer(field, provided[field.key]) })).filter((answer) => answer.value !== undefined);
  const phone = answers.find((answer) => answer.key === 'phone')?.value;
  try {
    const application = await Application.create({ job: job._id, jobSnapshot: { title: job.title, slug: job.slug, department: job.department }, name, email, phone, answers, consent: { accepted: true, acceptedAt: new Date(), policyVersion: '2026-10-02' }, sourceIp: req.ip, userAgent: cleanString(req.get('user-agent'), 500), activities: [{ type: 'submitted', message: 'Application submitted.' }] });
    res.status(201).json({ success: true, data: { id: application._id }, message: 'Application submitted successfully.' });
  } catch (error) {
    if (error.code === 11000) { res.status(409); throw new Error('This email address has already applied for this job.'); }
    throw error;
  }
});

exports.listApplications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = Math.min(100, Math.max(10, Number(req.query.limit) || 25));
  const filter = {};
  if (req.query.job) filter.job = req.query.job;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) { const escaped = cleanString(req.query.search, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); filter.$or = [{ name: new RegExp(escaped, 'i') }, { email: new RegExp(escaped, 'i') }]; }
  const [data, total] = await Promise.all([
    Application.find(filter).select('job jobSnapshot name email phone status evaluation createdAt updatedAt deleteAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Application.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

exports.getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate('job', 'title slug department employmentType location').populate('activities.by', 'name').lean();
  if (!application) { res.status(404); throw new Error('Application not found'); }
  const employee = await Employee.findOne({ application: application._id }).select('employeeId applicationFields.key status').lean();
  res.json({ success: true, data: { ...application, employee } });
});

exports.updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) { res.status(404); throw new Error('Application not found'); }
  if (req.body.status) {
    application.status = req.body.status;
    application.deleteAt = FINAL_DELETE_STATUSES.has(req.body.status) ? new Date(Date.now() + 48 * 60 * 60 * 1000) : null;
    application.activities.push({ type: 'status', message: `Status changed to ${req.body.status}.`, by: req.user._id });
  }
  if (req.body.hrNotes !== undefined) application.hrNotes = cleanString(req.body.hrNotes, 5000);
  if (req.body.evaluation) application.evaluation = { rating: req.body.evaluation.rating || undefined, recommendation: req.body.evaluation.recommendation || '', notes: cleanString(req.body.evaluation.notes, 3000) };
  await application.save();
  res.json({ success: true, data: application });
});

exports.addInterview = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) { res.status(404); throw new Error('Application not found'); }
  application.interviews.push({ round: cleanString(req.body.round, 100), scheduledAt: req.body.scheduledAt, timezone: cleanString(req.body.timezone, 80), mode: req.body.mode, meetingLink: cleanString(req.body.meetingLink, 500), location: cleanString(req.body.location, 300), instructions: cleanString(req.body.instructions, 1500), notes: cleanString(req.body.notes, 3000), createdBy: req.user._id });
  application.status = 'interview'; application.deleteAt = null;
  application.activities.push({ type: 'interview', message: `Interview scheduled: ${cleanString(req.body.round, 100)}.`, by: req.user._id });
  await application.save();
  res.status(201).json({ success: true, data: application });
});

exports.sendCandidateEmail = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) { res.status(404); throw new Error('Application not found'); }
  const subject = cleanString(req.body.subject, 200); const message = cleanString(req.body.message, 10000);
  if (!subject || !message) { res.status(400); throw new Error('Subject and message are required.'); }
  const result = await sendEmail({ to: application.email, subject, text: message });
  application.emailHistory.push({ subject, sentAt: new Date(), sentBy: req.user._id, success: result.sent });
  application.activities.push({ type: 'email', message: `${result.sent ? 'Sent' : 'Attempted'} email: ${subject}`, by: req.user._id });
  await application.save();
  if (!result.sent) { res.status(502); throw new Error(`Email was not sent: ${result.reason}`); }
  res.json({ success: true, message: 'Email sent.' });
});

exports.hireCandidate = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate('job');
  if (!application) { res.status(404); throw new Error('Application not found'); }
  const existing = await Employee.findOne({ application: application._id });
  if (existing) { res.status(409); throw new Error('An employee record already exists for this application.'); }
  const sequence = String((await Employee.countDocuments()) + 1).padStart(4, '0');
  const selectedKeys = new Set(Array.isArray(req.body.applicationFieldKeys) ? req.body.applicationFieldKeys : []);
  const applicationFields = application.answers.filter((x) => selectedKeys.has(x.key)).map((x) => ({ key: x.key, label: x.label, value: x.value, copiedAt: new Date(), copiedBy: req.user._id }));
  const employee = await Employee.create({ employeeId: req.body.employeeId || `WV-${new Date().getFullYear()}-${sequence}`, referralCode: `WV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`, application: application._id, applicationFields, name: application.name, personalEmail: application.email, phone: application.phone, jobTitle: cleanString(req.body.jobTitle || application.job.title, 120), department: cleanString(req.body.department || application.job.department, 80), employmentType: application.job.employmentType, location: cleanString(req.body.location || application.job.location, 120), manager: cleanString(req.body.manager, 120), joiningDate: req.body.joiningDate, probationEndDate: req.body.probationEndDate || null, onboarding: ['Joining documents received', 'Agreement signed', 'Company email created', 'Tools and access provisioned', 'Orientation completed'].map((label) => ({ label })), createdBy: req.user._id });
  application.status = 'hired'; application.deleteAt = null;
  application.activities.push({ type: 'hired', message: `Converted to employee ${employee.employeeId}.`, by: req.user._id });
  await application.save();
  res.status(201).json({ success: true, data: employee });
});

exports.updateEmployeeApplicationFields = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) { res.status(404); throw new Error('Application not found.'); }
  const employee = await Employee.findOne({ application: application._id });
  if (!employee) { res.status(404); throw new Error('This application has not been converted to an employee yet.'); }
  const selectedKeys = new Set(Array.isArray(req.body.applicationFieldKeys) ? req.body.applicationFieldKeys : []);
  const validAnswers = application.answers.filter((answer) => selectedKeys.has(answer.key));
  if (validAnswers.length !== selectedKeys.size) { res.status(400); throw new Error('One or more selected application fields no longer exist. Refresh and try again.'); }
  employee.applicationFields = validAnswers.map((answer) => ({ key: answer.key, label: answer.label, value: answer.value, copiedAt: new Date(), copiedBy: req.user._id }));
  await employee.save();
  application.status = 'hired'; application.deleteAt = null;
  application.activities.push({ type: 'employee-fields', message: `Updated ${validAnswers.length} application field${validAnswers.length === 1 ? '' : 's'} in employee ${employee.employeeId}.`, by: req.user._id });
  await application.save();
  res.json({ success: true, data: employee, message: 'Employee application fields updated successfully.' });
});

exports.listEmployees = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = Math.min(100, Math.max(10, Number(req.query.limit) || 25));
  const filter = req.query.status ? { status: req.query.status } : {};
  const [data, total] = await Promise.all([Employee.find(filter).select('employeeId name personalEmail jobTitle department status overallScore projects.name joiningDate updatedAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), Employee.countDocuments(filter)]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

exports.getEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id).populate('application').populate('portalUser', 'email isActive lastLoginAt').lean();
  if (!employee) { res.status(404); throw new Error('Employee not found'); }
  res.json({ success: true, data: employee });
});

exports.updateEmployee = asyncHandler(async (req, res) => {
  const allowed = ['workEmail', 'manager', 'joiningDate', 'probationEndDate', 'status', 'notes', 'onboarding', 'location', 'jobTitle', 'department', 'skills', 'overallScore', 'behaviourSummary', 'projects', 'performanceReviews', 'documents'];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const employee = await Employee.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!employee) { res.status(404); throw new Error('Employee not found'); }
  if (employee.status === 'exited' && employee.portalUser) await require('../models/User').findByIdAndUpdate(employee.portalUser, { isActive: false, $inc: { tokenVersion: 1 } });
  res.json({ success: true, data: employee });
});

exports.listCertificateCandidates = asyncHandler(async (req, res) => {
  const applications = await Application.find({ status: { $in: ['selected', 'hired'] } })
    .select('name email answers jobSnapshot status').sort({ updatedAt: -1 }).lean();
  res.json({ success: true, data: applications.map((application) => ({
    _id: application._id, name: application.name, email: application.email, status: application.status,
    jobTitle: application.jobSnapshot?.title, institution: findInstitution(application),
  })) });
});

exports.getCertificateTemplate = asyncHandler(async (req, res) => {
  const type = CERTIFICATE_TYPES.has(req.params.type) ? req.params.type : 'campus-ambassador';
  const template = await CertificateTemplate.findOne({ type }).lean();
  res.json({ success: true, data: template || { ...DEFAULT_CERTIFICATE, type, name: type === 'internship' ? 'Internship Certificate' : DEFAULT_CERTIFICATE.name } });
});

exports.saveCertificateTemplate = asyncHandler(async (req, res) => {
  const type = req.params.type;
  if (!CERTIFICATE_TYPES.has(type)) { res.status(400); throw new Error('Unsupported certificate type.'); }
  const data = normalizeCertificateTemplate(req.body, type);
  if (!data.name || !data.heading || !data.introText || !data.achievementText || !data.signatoryName || !data.signatoryTitle) { res.status(400); throw new Error('Complete every certificate content field.'); }
  const template = await CertificateTemplate.findOneAndUpdate({ type }, { ...data, updatedBy: req.user._id }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  res.json({ success: true, data: template });
});

async function buildCertificatePayload(body, userId, preview = false) {
  const type = CERTIFICATE_TYPES.has(body.type) ? body.type : 'campus-ambassador';
  const application = await Application.findById(body.applicationId).lean();
  if (!application) throw Object.assign(new Error('Candidate application not found.'), { statusCode: 404 });
  const stored = await CertificateTemplate.findOne({ type }).lean();
  const content = body.template ? normalizeCertificateTemplate(body.template, type) : (stored || { ...DEFAULT_CERTIFICATE, type });
  const issueDate = body.issueDate ? new Date(body.issueDate) : new Date();
  if (Number.isNaN(issueDate.getTime())) throw Object.assign(new Error('Enter a valid issue date.'), { statusCode: 400 });
  const validUntil = new Date(issueDate); validUntil.setFullYear(validUntil.getFullYear() + 1);
  return {
    certificateNumber: preview ? 'WV-PREVIEW-0000' : await certificateSequence(type), type, application: application._id,
    verificationCode: preview ? 'preview' : crypto.randomBytes(18).toString('base64url'),
    recipientName: application.name, recipientEmail: application.email,
    institution: cleanString(body.institution || findInstitution(application), 200),
    programTitle: cleanString(body.programTitle || application.jobSnapshot?.title || 'Campus Ambassador Program', 160),
    startDate: body.startDate || null, endDate: body.endDate || null, issueDate, validUntil,
    contentSnapshot: content, createdBy: userId,
  };
}

exports.previewCertificate = asyncHandler(async (req, res) => {
  const payload = await buildCertificatePayload(req.body, req.user._id, true);
  const pdf = await generateCertificatePdf(payload);
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline; filename="wellvell-certificate-preview.pdf"', 'Cache-Control': 'no-store' });
  res.send(pdf);
});

exports.generateCertificate = asyncHandler(async (req, res) => {
  const payload = await buildCertificatePayload(req.body, req.user._id);
  const certificate = await Certificate.create(payload);
  res.status(201).json({ success: true, data: certificate });
});

exports.listCertificates = asyncHandler(async (req, res) => {
  const data = (await Certificate.find().sort({ createdAt: -1 }).limit(250).lean()).map((certificate) => {
    if (certificate.validUntil) return certificate;
    const validUntil = new Date(certificate.issueDate); validUntil.setFullYear(validUntil.getFullYear() + 1);
    return { ...certificate, validUntil };
  });
  res.json({ success: true, data });
});

exports.invalidateCertificate = asyncHandler(async (req, res) => {
  const certificate = await Certificate.findById(req.params.id);
  if (!certificate) { res.status(404); throw new Error('Certificate not found.'); }
  if (certificate.revokedAt) { res.status(409); throw new Error('Certificate is already invalidated.'); }
  certificate.revokedAt = new Date();
  certificate.revokedBy = req.user._id;
  certificate.revocationReason = cleanString(req.body.reason, 500);
  await certificate.save();
  res.json({ success: true, message: 'Certificate invalidated.', data: certificate });
});

exports.deleteCertificate = asyncHandler(async (req, res) => {
  const certificate = await Certificate.findByIdAndDelete(req.params.id);
  if (!certificate) { res.status(404); throw new Error('Certificate not found.'); }
  res.json({ success: true, message: 'Certificate record deleted.' });
});

exports.verifyCertificate = asyncHandler(async (req, res) => {
  const value = cleanString(req.params.code, 120);
  const certificate = await Certificate.findOne({ $or: [{ verificationCode: value }, { certificateNumber: value }] })
    .select('certificateNumber type recipientName institution programTitle startDate endDate issueDate validUntil verificationCode revokedAt').lean();
  if (!certificate) { res.status(404); throw new Error('Certificate could not be verified.'); }
  const validUntil = certificate.validUntil || (() => { const date = new Date(certificate.issueDate); date.setFullYear(date.getFullYear() + 1); return date; })();
  res.set('Cache-Control', 'no-store');
  const status = certificate.revokedAt ? 'revoked' : new Date(validUntil) >= new Date() ? 'valid' : 'expired';
  res.json({ success: true, data: { ...certificate, validUntil, status } });
});

exports.downloadCertificate = asyncHandler(async (req, res) => {
  const certificate = await Certificate.findById(req.params.id).lean();
  if (!certificate) { res.status(404); throw new Error('Certificate not found.'); }
  const pdf = await generateCertificatePdf(certificate);
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${certificate.certificateNumber}.pdf"`, 'Cache-Control': 'private, no-store' });
  res.send(pdf);
});

exports.sendCertificate = asyncHandler(async (req, res) => {
  const certificate = await Certificate.findById(req.params.id);
  if (!certificate) { res.status(404); throw new Error('Certificate not found.'); }
  if (certificate.revokedAt) { res.status(409); throw new Error('This certificate is invalidated and cannot be sent.'); }
  const pdf = await generateCertificatePdf(certificate.toObject());
  const subject = cleanString(req.body.subject || `Your ${certificate.programTitle} certificate`, 200);
  const message = cleanString(req.body.message || `Hello ${certificate.recipientName},\n\nCongratulations and thank you for your contribution. Please find your Wellvell certificate attached.\n\nRegards,\nWellvell`, 5000);
  const result = await sendEmail({ to: certificate.recipientEmail, subject, text: message, attachments: [{ name: `${certificate.certificateNumber}.pdf`, content: pdf }] });
  if (!result.sent) { res.status(502); throw new Error(`Certificate email was not sent: ${result.reason}`); }
  certificate.sentAt = new Date(); certificate.sentBy = req.user._id; await certificate.save();
  await Application.findByIdAndUpdate(certificate.application, { $push: { activities: { type: 'certificate', message: `Certificate ${certificate.certificateNumber} sent by email.`, by: req.user._id } } });
  res.json({ success: true, message: 'Certificate sent successfully.', data: certificate });
});

exports.dashboard = asyncHandler(async (req, res) => {
  const [activeJobs, applications, stages, upcomingInterviews, employees] = await Promise.all([
    Job.countDocuments({ status: 'published' }), Application.countDocuments(), Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.countDocuments({ 'interviews.scheduledAt': { $gte: new Date() }, status: 'interview' }), Employee.countDocuments({ status: { $in: ['preboarding', 'active'] } }),
  ]);
  res.json({ success: true, data: { activeJobs, applications, upcomingInterviews, employees, stages: Object.fromEntries(stages.map((s) => [s._id, s.count])) } });
});
