import api from './api';
import { cachedGet } from './api';

export const getHiringDashboard = (options) => cachedGet('/hiring/admin/dashboard', undefined, options);
export const getHiringJobs = (options) => cachedGet('/hiring/admin/jobs', undefined, options);
export const createHiringJob = (data) => api.post('/hiring/admin/jobs', data);
export const updateHiringJob = (id, data) => api.put(`/hiring/admin/jobs/${id}`, data);
export const deleteHiringJob = (id) => api.delete(`/hiring/admin/jobs/${id}`);
export const getApplications = (params, options) => cachedGet('/hiring/admin/applications', params, options);
export const getApplication = (id, options) => cachedGet(`/hiring/admin/applications/${id}`, undefined, options);
export const updateApplication = (id, data) => api.put(`/hiring/admin/applications/${id}`, data);
export const addApplicationInterview = (id, data) => api.post(`/hiring/admin/applications/${id}/interviews`, data);
export const sendApplicationEmail = (id, data) => api.post(`/hiring/admin/applications/${id}/email`, data);
export const hireApplication = (id, data) => api.post(`/hiring/admin/applications/${id}/hire`, data);
export const updateEmployeeApplicationFields = (id, applicationFieldKeys) => api.put(`/hiring/admin/applications/${id}/employee-fields`, { applicationFieldKeys });
export const getEmployees = (params, options) => cachedGet('/hiring/admin/employees', params, options);
export const getEmployee = (id, options) => cachedGet(`/hiring/admin/employees/${id}`, undefined, options);
export const updateEmployee = (id, data) => api.put(`/hiring/admin/employees/${id}`, data);
export const createEmployeePortal = (id, data = {}) => api.post(`/workforce/admin/employees/${id}/portal`, data);
export const setEmployeePortalAccess = (id, active) => api.put(`/workforce/admin/employees/${id}/access`, { active });
export const resetEmployeePortalPassword = (id) => api.post(`/workforce/admin/employees/${id}/reset-password`);
export const getWorkforceDashboard = () => cachedGet('/workforce/admin/dashboard');
export const getReferrals = (params, options) => cachedGet('/workforce/admin/referrals', params, options);
export const updateReferral = (id, data) => api.put(`/workforce/admin/referrals/${id}`, data);
export const createReferralCommission = (id) => api.post(`/workforce/admin/referrals/${id}/commission`);
export const getCommissions = (params, options) => cachedGet('/workforce/admin/commissions', params, options);
export const updateCommission = (id, data) => api.put(`/workforce/admin/commissions/${id}`, data);
export const getCompanyLedger = (options) => cachedGet('/workforce/admin/ledger', undefined, options);
export const addCompanyExpense = (data) => api.post('/workforce/admin/ledger', data);
export const updateCompanyExpense = (id, data) => api.put(`/workforce/admin/ledger/${id}`, data);
export const deleteCompanyExpense = (id) => api.delete(`/workforce/admin/ledger/${id}`);

// --- Finance & Client Projects ---
export const getFinanceSummary = (options) => cachedGet('/finance/summary', undefined, options);
export const getFinanceLedger = (params, options) => cachedGet('/finance/ledger', params, options);
export const addFinanceLedgerEntry = (data) => api.post('/finance/ledger', data);
export const updateFinanceLedgerEntry = (id, data) => api.put(`/finance/ledger/${id}`, data);
export const deleteFinanceLedgerEntry = (id) => api.delete(`/finance/ledger/${id}`);
export const getClientProjects = (params, options) => cachedGet('/finance/projects', params, options);
export const createClientProject = (data) => api.post('/finance/projects', data);
export const updateClientProject = (id, data) => api.put(`/finance/projects/${id}`, data);
export const addClientProjectPayment = (id, data) => api.post(`/finance/projects/${id}/payments`, data);
export const getProductsOverview = (options) => cachedGet('/finance/products', undefined, options);
export const createProduct = (data) => api.post('/finance/products', data);
export const addProductBuildCost = (id, data) => api.post(`/finance/products/${id}/build-cost`, data);
export const recordProductSale = (id, data) => api.post(`/finance/products/${id}/sales`, data);

// --- Maintenance Projects (Render auto-suspend & billing) ---
export const getMaintenanceProjects = (options) => cachedGet('/maintenance', undefined, options);
export const createMaintenanceProject = (data) => api.post('/maintenance', data);
export const updateMaintenanceProject = (id, data) => api.put(`/maintenance/${id}`, data);
export const deleteMaintenanceProject = (id) => api.delete(`/maintenance/${id}`);
export const payMaintenanceProject = (id, data = {}) => api.post(`/maintenance/${id}/pay`, data);
export const suspendMaintenanceProject = (id) => api.post(`/maintenance/${id}/suspend`);
export const resumeMaintenanceProject = (id) => api.post(`/maintenance/${id}/resume`);
export const getAnnouncements = (options) => cachedGet('/workforce/admin/announcements', undefined, options);
export const createAnnouncement = (data) => api.post('/workforce/admin/announcements', data);
export const updateAnnouncement = (id, data) => api.put(`/workforce/admin/announcements/${id}`, data);
export const deleteAnnouncement = (id) => api.delete(`/workforce/admin/announcements/${id}`);
export const getCertificateCandidates = () => cachedGet('/hiring/admin/certificates/candidates');
export const getCertificateTemplate = (type) => cachedGet(`/hiring/admin/certificates/template/${type}`);
export const saveCertificateTemplate = (type, data, signature) => {
  const form = new FormData();
  Object.entries(data).forEach(([key, value]) => form.append(key, value ?? ''));
  if (signature) form.append('signature', signature);
  return api.put(`/hiring/admin/certificates/template/${type}`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
};
export const previewCertificate = (data) => api.post('/hiring/admin/certificates/preview', data, { responseType: 'blob' });
export const createCertificate = (data) => api.post('/hiring/admin/certificates', data);
export const getCertificates = () => cachedGet('/hiring/admin/certificates');
export const getCertificatePdf = (id) => api.get(`/hiring/admin/certificates/${id}/pdf`, { responseType: 'blob' });
export const invalidateCertificate = (id, reason) => api.post(`/hiring/admin/certificates/${id}/invalidate`, { reason });
export const deleteCertificate = (id) => api.delete(`/hiring/admin/certificates/${id}`);
export const sendCertificateEmail = (id, data = {}) => api.post(`/hiring/admin/certificates/${id}/send`, data);

// Generic CRUD against any of the simple admin-managed resources
// (services, technologies, team, testimonials, projects) - every
// AdminResourceManager instance is driven by these three functions
// plus the matching read-side function already in contentService.js.
export const adminCreate = (resource, data) => api.post(`/${resource}`, data);
export const adminUpdate = (resource, id, data) => api.put(`/${resource}/${id}`, data);
export const adminDelete = (resource, id) => api.delete(`/${resource}/${id}`);

// Multipart variants for resources with a file field (team photos,
// project cover images) - same endpoints, different content type.
export const adminCreateWithFile = (resource, formData) =>
  api.post(`/${resource}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const adminUpdateWithFile = (resource, id, formData) =>
  api.put(`/${resource}/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });

// --- Admin management (super-admin only) ---
export const getAdmins = () => api.get('/admin');
export const createAdmin = (data) => api.post('/admin', data);
export const updateAdminPermissions = (id, canWrite) => api.put(`/admin/${id}/permissions`, { canWrite });
export const blockAdmin = (id) => api.put(`/admin/${id}/block`);
export const unblockAdmin = (id) => api.put(`/admin/${id}/unblock`);

// --- Read-only Igris integration keys (super-admin only) ---
export const getIntegrationClients = () => api.get('/admin/integrations');
export const createIntegrationClient = (data) => api.post('/admin/integrations', data);
export const revokeIntegrationClient = (id) => api.delete(`/admin/integrations/${id}`);

// --- Leads: quotes + contact ---
export const getQuotes = (params) => api.get('/quotes', { params });
export const createManualQuote = (data) => api.post('/quotes/admin/manual', data);
export const getQuote = (id) => api.get(`/quotes/${id}`);
export const updateQuote = (id, data) => api.put(`/quotes/${id}`, data);
export const replyToQuote = (id, message) => api.post(`/quotes/${id}/reply`, { message });

export const getContacts = (params) => api.get('/contact', { params });
export const updateContact = (id, data) => api.put(`/contact/${id}`, data);
export const replyToContact = (id, message) => api.post(`/contact/${id}/reply`, { message });

// --- Lifecycle template sends (welcome / payment_details / thank_you) ---
export const sendQuoteTemplate = (id, templateKey, data) =>
  api.post(`/quotes/${id}/send-template`, { templateKey, data });
export const sendContactTemplate = (id, templateKey, data) =>
  api.post(`/contact/${id}/send-template`, { templateKey, data });

// --- Email templates (admin portal editable copy) ---
export const getEmailTemplates = () => api.get('/email-templates');
export const getEmailTemplate = (key) => api.get(`/email-templates/${key}`);
export const addEmailTemplate = (data) => api.post('/email-templates', data);
export const updateEmailTemplate = (key, data) => api.put(`/email-templates/${key}`, data);
export const deleteEmailTemplate = (key) => api.delete(`/email-templates/${key}`);
export const previewEmailTemplate = (key) => api.get(`/email-templates/${key}/preview`);
export const sendTestEmailTemplate = (key, to) => api.post(`/email-templates/${key}/test`, to ? { to } : {});

// --- Notifications ---
export const getNotifications = (params) => api.get('/notifications', { params });
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.put('/notifications/read-all');
export const deleteNotification = (id) => api.delete(`/notifications/${id}`);
export const clearAllNotifications = () => api.delete('/notifications/clear-all');

// --- Site settings (global toggles, e.g. hiding the Team section) ---
export const getSiteSettings = () => api.get('/settings');
export const updateSiteSettings = (data) => api.put('/settings', data);

// --- Analytics ---
export const getAnalyticsOverview = () => api.get('/analytics/overview');
export const getVisitors = (params) => api.get('/analytics/visitors', { params });
export const getVisitorJourney = (visitorId) => api.get(`/analytics/visitors/${visitorId}`);

// --- Security ---
export const getSecurityEvents = (params) => api.get('/security/events', { params });
export const getBlockedIPs = () => api.get('/security/blocked-ips');
export const blockIP = (ip, reason) => api.post('/security/blocked-ips', { ip, reason });
export const unblockIP = (id) => api.delete(`/security/blocked-ips/${id}`);
