import { useCallback, useEffect, useState } from 'react';
import adminService from '../services/adminService';

/**
 * Loads live platform-wide admin dashboard metrics and recent activity.
 * Never falls back to hardcoded/fake numbers.
 */
export default function useAdminDashboard() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await adminService.getDashboard();
      const payload = response?.data || response || {};
      setData(payload);
    } catch (err) {
      setData(null);
      setError(
        err?.message || 'Unable to load admin dashboard statistics right now. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return {
    stats: data?.stats || null,
    recentRegistrations: Array.isArray(data?.recentRegistrations) ? data.recentRegistrations : [],
    recentOwnerSubmissions: Array.isArray(data?.recentOwnerSubmissions) ? data.recentOwnerSubmissions : [],
    recentHostelSubmissions: Array.isArray(data?.recentHostelSubmissions) ? data.recentHostelSubmissions : [],
    recentReports: Array.isArray(data?.recentReports) ? data.recentReports : [],
    recentModerationActivity: Array.isArray(data?.recentModerationActivity)
      ? data.recentModerationActivity
      : [],
    isLoading,
    error,
    refetch: fetchDashboard,
  };
}
