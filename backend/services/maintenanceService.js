const axios = require('axios');
const cron = require('node-cron');
const MaintenanceProject = require('../models/MaintenanceProject');

const RENDER_API_BASE = 'https://api.render.com/v1';

const callRenderService = async (project, action) => {
  if (!project.renderServiceId || !project.renderApiKey) {
    throw new Error('Render Service ID and Render API Key are required to control this backend.');
  }
  const url = `${RENDER_API_BASE}/services/${encodeURIComponent(project.renderServiceId)}/${action}`;
  try {
    await axios.post(url, {}, {
      headers: {
        Authorization: `Bearer ${project.renderApiKey}`,
        Accept: 'application/json',
      },
      timeout: 15000,
    });
  } catch (err) {
    const detail = err.response?.data?.message || err.message;
    throw new Error(`Render ${action} failed: ${detail}`);
  }
};

const suspendProject = async (project, note = 'Suspended due to overdue maintenance payment.') => {
  if (project.renderServiceId && project.renderApiKey) {
    await callRenderService(project, 'suspend');
  }
  project.status = 'suspended';
  project.lastActionNote = note;
  project.lastActionAt = new Date();
  await project.save();
  return project;
};

const resumeProject = async (project, note = 'Resumed after maintenance payment.') => {
  if (project.renderServiceId && project.renderApiKey) {
    await callRenderService(project, 'resume');
  }
  project.status = 'active';
  project.lastActionNote = note;
  project.lastActionAt = new Date();
  await project.save();
  return project;
};

const checkOverdueProjects = async () => {
  const overdue = await MaintenanceProject.find({
    status: 'active',
    autoShutdown: true,
    nextDueAt: { $lte: new Date() },
  }).select('+renderApiKey');

  for (const project of overdue) {
    try {
      await suspendProject(project, 'Auto-suspended: monthly maintenance timer expired.');
      console.log(`[maintenance] Auto-suspended ${project.projectName} (${project.renderServiceId || 'no-render-id'})`);
    } catch (err) {
      project.lastActionNote = err.message;
      project.lastActionAt = new Date();
      await project.save().catch(() => {});
      console.error(`[maintenance] Failed to auto-suspend ${project.projectName}: ${err.message}`);
    }
  }
};

const startMaintenanceScheduler = () => {
  if (process.env.NODE_ENV === 'test') return;
  cron.schedule('*/15 * * * *', () => {
    checkOverdueProjects().catch((err) => console.error(`[maintenance] Scheduler error: ${err.message}`));
  });
  console.log('[maintenance] Scheduled overdue check every 15 minutes');
};

module.exports = {
  callRenderService,
  suspendProject,
  resumeProject,
  checkOverdueProjects,
  startMaintenanceScheduler,
};
