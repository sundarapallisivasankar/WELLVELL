import { useEffect, useState } from 'react';

const responseCache = new Map();
const pendingRequests = new Map();
const CACHE_TTL = 60_000;

function requestOnce(serviceFn, params, cacheKey) {
  const cached = responseCache.get(cacheKey);
  if (cached && Date.now() - cached.savedAt < CACHE_TTL) return Promise.resolve(cached.value);
  if (pendingRequests.has(cacheKey)) return pendingRequests.get(cacheKey);
  const request = serviceFn(params)
    .then((response) => {
      responseCache.set(cacheKey, { value: response, savedAt: Date.now() });
      return response;
    })
    .finally(() => pendingRequests.delete(cacheKey));
  pendingRequests.set(cacheKey, request);
  return request;
}

/**
 * Calls a live API endpoint and falls back to local demo content if
 * the backend isn't reachable (e.g. MongoDB isn't configured yet).
 * This keeps the site fully presentable out of the box while still
 * preferring real data the moment the API is available.
 */
export function useFetchData(serviceFn, fallback, params, options = {}) {
  const cacheKey = `${serviceFn.name}:${JSON.stringify(params || {})}`;
  const cached = responseCache.get(cacheKey)?.value;
  const [data, setData] = useState(() => cached?.data ?? cached ?? (options.deferFallback ? [] : fallback));
  const [loading, setLoading] = useState(!cached);
  const [isLive, setIsLive] = useState(false);
  const paramsKey = JSON.stringify(params || {});

  useEffect(() => {
    let mounted = true;
    if (!responseCache.has(cacheKey)) setLoading(true);

    requestOnce(serviceFn, params, cacheKey)
      .then((res) => {
        if (!mounted) return;
        const results = res?.data ?? res;
        if (Array.isArray(results) ? results.length > 0 : !!results) {
          setData(results);
          setIsLive(true);
        }
      })
      .catch(() => {
        if (mounted) {
          setData(fallback);
          setIsLive(false);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey, cacheKey, options.deferFallback]);

  return { data, loading, isLive };
}
