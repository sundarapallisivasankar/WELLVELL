const cron = require('node-cron');
const axios = require('axios');

// Render's free tier spins a web service down after ~15 min of no
// inbound HTTP traffic - the next real request then eats a 30-60s cold
// start. Pinging our own public health endpoint every 10 minutes keeps
// traffic flowing so that never happens. Has to be the *public* URL,
// not localhost - Render only counts external requests, not whatever
// happens inside the dyno itself. Only runs in production; pointless
// (and noisy in logs) during local dev.
const startKeepAlive = () => {
  if (process.env.NODE_ENV !== 'production') return;

  const selfUrl = process.env.RENDER_EXTERNAL_URL || process.env.SELF_URL || 'https://wellvell.onrender.com';
  const healthUrl = `${selfUrl.replace(/\/$/, '')}/api/health`;

  cron.schedule('*/10 * * * *', () => {
    axios
      .get(healthUrl, { timeout: 10000 })
      .then(() => console.log(`[keepAlive] Pinged ${healthUrl}`))
      .catch((err) => console.error(`[keepAlive] Ping failed: ${err.message}`));
  });

  console.log(`[keepAlive] Scheduled self-ping every 10 minutes -> ${healthUrl}`);
};

module.exports = startKeepAlive;
