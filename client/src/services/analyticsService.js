import api from './api';

const VISITOR_KEY = 'wellvell-analytics-visitor';

function getStableVisitorId() {
  try {
    let id = window.localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = window.crypto?.randomUUID?.() || 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
        const random = Math.random() * 16 | 0;
        return (char === 'x' ? random : (random & 0x3 | 0x8)).toString(16);
      });
      window.localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return undefined;
  }
}

// Persist one anonymous browser ID in first-party storage so analytics
// remains deduplicated even when browsers restrict cross-site API cookies.
export const trackPageView = (payload) => api.post('/analytics/track', {
  ...payload,
  visitorId: getStableVisitorId(),
});
