const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const Project = require('../models/Project');
const Job = require('../models/Job');

// Served at /sitemap.xml (mounted outside /api in server.js) and
// proxied through client/vercel.json so it appears at the public
// site's own origin - crawlers won't follow a sitemap that points at
// a different domain than the page it was found on.
const STATIC_PATHS = ['/', '/services', '/projects', '/careers', '/quote', '/contact', '/privacy', '/terms'];

router.get('/sitemap.xml', async (req, res) => {
  const siteUrl = (process.env.CLIENT_URL || 'https://wellvell.vercel.app').replace(/\/$/, '');

  const [services, projects, jobs] = await Promise.all([
    Service.find({ isActive: true }).select('slug updatedAt').lean(),
    Project.find().select('slug updatedAt').lean(),
    Job.find({ status: 'published' }).select('slug updatedAt').lean(),
  ]);

  const urls = [
    ...STATIC_PATHS.map((path) => ({ path, updatedAt: null })),
    ...services.map((s) => ({ path: `/services/${s.slug}`, updatedAt: s.updatedAt })),
    ...projects.map((p) => ({ path: `/projects/${p.slug}`, updatedAt: p.updatedAt })),
    ...jobs.map((j) => ({ path: `/careers/${j.slug}`, updatedAt: j.updatedAt })),
  ];

  const body = urls
    .map(({ path, updatedAt }) => {
      const loc = `${siteUrl}${path}`;
      const lastmod = updatedAt ? `<lastmod>${new Date(updatedAt).toISOString().slice(0, 10)}</lastmod>` : '';
      return `  <url><loc>${loc}</loc>${lastmod}</url>`;
    })
    .join('\n');

  res.set('Content-Type', 'application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`);
});

module.exports = router;
