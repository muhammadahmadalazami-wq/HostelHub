import { useCallback, useEffect, useState } from 'react';
import ownerService from '../services/ownerService';

/**
 * Loads and manages the authenticated owner's hostel listings.
 */
export default function useOwnerHostels(initialStatus = 'ALL') {
  const [hostels, setHostels] = useState([]);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHostels = useCallback(
    async (statusOverride) => {
      const activeStatus = statusOverride ?? statusFilter;
      setIsLoading(true);
      setError('');
      try {
        const params = activeStatus && activeStatus !== 'ALL' ? { status: activeStatus } : {};
        const response = await ownerService.getHostels(params);
        const list = response?.data;
        setHostels(Array.isArray(list) ? list : Array.isArray(list?.items) ? list.items : []);
      } catch (err) {
        setHostels([]);
        setError(err?.message || 'Unable to load your hostel listings.');
      } finally {
        setIsLoading(false);
      }
    },
    [statusFilter]
  );

  useEffect(() => {
    fetchHostels();
  }, [fetchHostels]);

  const submitHostel = useCallback(
    async (hostelId) => {
      const response = await ownerService.submitHostel(hostelId);
      await fetchHostels();
      return response;
    },
    [fetchHostels]
  );

  const toggleActive = useCallback(
    async (hostelId, isActive) => {
      const response = await ownerService.toggleHostelActive(hostelId, isActive);
      setHostels((prev) =>
        prev.map((h) => (h.id === hostelId ? { ...h, isActive, is_active: isActive } : h))
      );
      return response;
    },
    []
  );

  return {
    hostels,
    statusFilter,
    setStatusFilter,
    isLoading,
    error,
    refetch: fetchHostels,
    submitHostel,
    toggleActive,
  };
}
