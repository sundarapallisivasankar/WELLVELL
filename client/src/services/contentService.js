import api from './api';

export const getJobs = () => api.get('/hiring/jobs');
export const getJob = (slug) => api.get(`/hiring/jobs/${slug}`);
export const submitJobApplication = (slug, payload) => api.post(`/hiring/jobs/${slug}/apply`, payload);
export const getApplicationCaptcha = () => api.get('/hiring/captcha');

// Thin, resource-specific wrappers around the shared axios instance.
// Every homepage section pulls its content through one of these
// instead of hardcoding copy, so new services/projects/team members
// only require a database insert.

export const getServices = (params) => api.get('/services', { params });
export const getProjects = (params) => api.get('/projects', { params });
export const getProject = (idOrSlug) => api.get(`/projects/${idOrSlug}`);
export const getTestimonials = (params) => api.get('/testimonials', { params });
export const getTeamMembers = () => api.get('/team');
export const getFAQs = () => api.get('/faqs');
export const getPricingPlans = () => api.get('/pricing');
export const getTechnologies = (params) => api.get('/technologies', { params });
export const getStats = () => api.get('/stats');
export const getSiteSettings = () => api.get('/settings');
export const submitQuoteRequest = (payload) => api.post('/quotes', payload);
export const submitContactRequest = (payload) => api.post('/contact', payload);

// --- Email OTP verification (Quote/Contact forms) ---
export const requestEmailOtp = (email) => api.post('/otp/send', { email });
export const verifyEmailOtp = ({ email, otp, token }) => api.post('/otp/verify', { email, otp, token });
