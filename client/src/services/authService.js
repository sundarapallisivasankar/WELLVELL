import api from './api';

// Wired to the real /api/auth endpoints (see backend/controllers/authController.js).
// Used by the Client Portal preview page - registration/login work end to
// end today; the dashboard content behind it is still a designed placeholder.
export const registerClient = (payload) => api.post('/auth/register', payload);
export const loginClient = (payload) => api.post('/auth/login', payload);
export const getCurrentUser = () => api.get('/auth/me');
export const changePassword = (payload) => api.put('/auth/password', payload);
export const getEmployeePortal = () => api.get('/workforce/portal');
export const updateEmployeeProfile = (payload) => api.put('/workforce/portal/profile', payload);
export const getCommissionStatement = () => api.get('/workforce/portal/commissions.csv', { responseType: 'blob' });
