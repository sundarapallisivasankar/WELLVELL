require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const bootstrapSuperAdmin = require('./config/bootstrapAdmin');
const bootstrapEmailTemplates = require('./config/bootstrapEmailTemplates');
const startKeepAlive = require('./services/keepAlive');
const { startMaintenanceScheduler } = require('./services/maintenanceService');
const { startIntegrationChangeStream } = require('./services/integrationChangeStream');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const { checkBlockedIP, detectSuspiciousInput } = require('./middleware/security');
const { assignVisitorId } = require('./middleware/visitorTracking');

const app = express();

// Render (and most hosts) sit behind a reverse proxy - without this,
// req.ip is the proxy's address, not the real client's, which breaks
// every IP-based security/analytics feature below.
app.set('trust proxy', 1);

// --- Security & parsing middleware (order matters here) ---
app.use(helmet());

// Two separate frontends now call this API - the public site
// (CLIENT_URL) and the admin portal (ADMIN_URL), deployed as
// completely separate apps on their own origins. A literal '*' origin
// can't be combined with credentials:true per the CORS spec anyway,
// so this also fixes a latent bug in the previous single-origin setup.
const allowedOrigins = [process.env.CLIENT_URL, process.env.ADMIN_URL].filter(Boolean);
if (process.env.NODE_ENV !== 'production') {
  allowedOrigins.push('http://127.0.0.1:5173', 'http://localhost:5173', 'http://127.0.0.1:5174', 'http://localhost:5174', 'http://127.0.0.1:4173', 'http://localhost:4173');
}
app.use(
  cors({
    origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)),
    credentials: true,
  })
);
app.use(cookieParser());
app.use(checkBlockedIP);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(detectSuspiciousInput);
app.use(mongoSanitize());

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Cheap cookie assignment on every request (no DB write) - see
// middleware/visitorTracking.js for why the actual analytics write is
// deferred to POST /api/analytics/track instead of happening here.
app.use(assignVisitorId);

// --- Rate limiting ---
// Soft global ceiling on the whole API, on top of the stricter
// per-endpoint limiters below - the realistic app-level answer to
// "DDoS-style abuse" (see README Phase 2 notes on scope).
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  skip: (req) => req.path.startsWith('/integrations/igris/v1'),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', apiLimiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts, please try again later.' },
});
app.use('/api/auth/login', authLimiter);

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/quotes', formLimiter);
app.use('/api/contact', formLimiter);

// Tighter limit on OTP requests specifically - each one sends a real
// email, so this is the endpoint most worth protecting from abuse.
const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many verification requests, please try again later.' },
});
app.use('/api/otp', otpLimiter);

// --- Health check ---
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API is running', timestamp: new Date().toISOString() });
});

// Mounted at the root (not /api) since it's proxied through the
// client's own domain via vercel.json - see routes/sitemapRoute.js.
app.use('/', require('./routes/sitemapRoute'));

// --- Routes ---
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/admin/integrations', require('./routes/integrationAdminRoutes'));
app.use('/api/integrations/igris/v1', require('./routes/integrationRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/technologies', require('./routes/technologyRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/testimonials', require('./routes/testimonialRoutes'));
app.use('/api/team', require('./routes/teamRoutes'));
app.use('/api/faqs', require('./routes/faqRoutes'));
app.use('/api/pricing', require('./routes/pricingRoutes'));
app.use('/api/quotes', require('./routes/quoteRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/blog', require('./routes/blogRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/security', require('./routes/securityRoutes'));
app.use('/api/email-templates', require('./routes/emailTemplateRoutes'));
app.use('/api/otp', require('./routes/otpRoutes'));
app.use('/api/settings', require('./routes/siteSettingsRoutes'));
app.use('/api/hiring', require('./routes/hiringRoutes'));
app.use('/api/workforce', require('./routes/workforceRoutes'));
app.use('/api/finance', require('./routes/financeRoutes'));
app.use('/api/maintenance', require('./routes/maintenanceRoutes'));
// Future routes (Invoice) will mount the same way once the client
// portal needs them — the model already exists.

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  await bootstrapSuperAdmin();
  await bootstrapEmailTemplates();
  const stopIntegrationChangeStream = await startIntegrationChangeStream();
  startKeepAlive();
  startMaintenanceScheduler();
  const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
  const shutdown = () => {
    stopIntegrationChangeStream().finally(() => server.close(() => process.exit(0)));
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
};

start().catch(async (error) => {
  console.error('Backend startup failed:', error.message);
  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    console.error('MongoDB disconnect failed:', disconnectError.message);
  }
  process.exitCode = 1;
});

module.exports = app;
