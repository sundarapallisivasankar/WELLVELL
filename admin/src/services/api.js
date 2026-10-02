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

const responseCache = new Map();
const pendingGets = new Map();
const CACHE_TTL = 30_000;

const cacheKey = (url, params) => `${url}?${new URLSearchParams(Object.entries(params || {}).filter(([, value]) => value !== '' && value != null)).toString()}`;

export function cachedGet(url, params, { ttl = CACHE_TTL, force = false } = {}) {
  const key = cacheKey(url, params);
  const cached = responseCache.get(key);
  if (!force && cached && Date.now() - cached.at < ttl) return Promise.resolve(cached.value);
  if (!force && pendingGets.has(key)) return pendingGets.get(key);
  const request = api.get(url, { params }).then((value) => {
    responseCache.set(key, { value, at: Date.now() });
    return value;
  }).finally(() => pendingGets.delete(key));
  pendingGets.set(key, request);
  return request;
}

export function invalidateApiCache(prefix = '') {
  for (const key of responseCache.keys()) if (!prefix || key.startsWith(prefix)) responseCache.delete(key);
}

// Attaches the JWT for future admin / client-portal authenticated calls.
api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('wellvell-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((response) => {
  if (response.config.method && response.config.method !== 'get') invalidateApiCache();
  return response;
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
