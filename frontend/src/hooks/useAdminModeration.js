import { useCallback, useEffect, useState } from 'react';

/**
 * Reusable data-loading hook for admin moderation lists.
 */
export default function useAdminModeration(fetcher, initialParams = {}) {
  const [items, setItems] = useState([]);
  const [params, setParams] = useState(initialParams);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(
    async (overrideParams) => {
      const effectiveParams = overrideParams ?? params;
      setIsLoading(true);
      setError('');
      try {
        const cleaned = Object.fromEntries(
          Object.entries(effectiveParams).filter(([, v]) => v !== '' && v !== 'ALL' && v != null)
        );
        const response = await fetcher(cleaned);
        const data = response?.data;
        setItems(Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : []);
      } catch (err) {
        setItems([]);
        setError(err?.message || 'Unable to load records. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [fetcher, params]
  );

  useEffect(() => {
    load();
  }, [load]);

  return {
    items,
    params,
    setParams,
    isLoading,
    error,
    refetch: load,
  };
}
