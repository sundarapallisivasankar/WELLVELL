import api from './api';

export const verifyCertificate = (code) => api.get(`/hiring/certificates/verify/${encodeURIComponent(code)}`);
