import { useEffect, useState } from 'react';

/**
 * Calls a live API endpoint and falls back to local demo content if
 * the backend isn't reachable (e.g. MongoDB isn't configured yet).
 * This keeps the site fully presentable out of the box while still
 * preferring real data the moment the API is available.
 */
export function useFetchData(serviceFn, fallback, params) {
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const paramsKey = JSON.stringify(params || {});

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    serviceFn(params)
      .then((res) => {
        if (!mounted) return;
        const results = res?.data ?? res;
        if (Array.isArray(results) ? results.length > 0 : !!results) {
          setData(results);
          setIsLive(true);
        }
      })
      .catch(() => {
        if (mounted) setIsLive(false);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  return { data, loading, isLive };
}
