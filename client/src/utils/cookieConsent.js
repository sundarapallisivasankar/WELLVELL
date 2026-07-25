const STORAGE_KEY = 'wellvell-cookie-consent';

// 'accepted' | 'declined' | null (no choice made yet)
export const getCookieConsent = () => {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(STORAGE_KEY);
};

export const setCookieConsent = (value) => {
  window.localStorage.setItem(STORAGE_KEY, value);
  window.dispatchEvent(new Event('wellvell-cookie-consent-change'));
};

export const hasAnalyticsConsent = () => getCookieConsent() === 'accepted';
