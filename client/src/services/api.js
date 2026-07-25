import axios from 'axios';

// Single axios instance so base URL / interceptors live in one place.
// VITE_API_URL is set per-environment (see client/.env.example).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  // Required for the anonymous visitor-tracking cookie to round-trip
  // once frontend and backend are on different domains in production.
  withCredentials: true,
});

// Attaches the JWT for future admin / client-portal authenticated calls.
api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('wellvell-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Unwraps { success, data } so callers just get the data they asked for.
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;
