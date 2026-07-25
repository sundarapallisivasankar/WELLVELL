import api from './api';

// Fire-and-forget page view tracking - called once per route change
// from App.jsx. The anonymous visitor cookie is set server-side.
export const trackPageView = (payload) => api.post('/analytics/track', payload);
