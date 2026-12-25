import { useCallback, useEffect, useState } from 'react';
import ownerService from '../services/ownerService';

/**
 * Loads live owner dashboard data and notifications from the backend API.
 * Never falls back to hardcoded/fake statistics.
 */
export default function useOwnerDashboard() {
  const [data, setData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notificationsError, setNotificationsError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setError('');
    setNotificationsError('');

    const [dashboardResult, notificationsResult] = await Promise.allSettled([
      ownerService.getDashboard(),
      ownerService.getNotifications(),
    ]);

    if (dashboardResult.status === 'fulfilled') {
      const payload = dashboardResult.value?.data || dashboardResult.value || {};
      setData(payload);
    } else {
      setData(null);
      setError(
        dashboardResult.reason?.message ||
          'Unable to load owner dashboard data right now. Please try again.'
      );
    }

    if (notificationsResult.status === 'fulfilled') {
      const list = notificationsResult.value?.data;
      setNotifications(Array.isArray(list) ? list : Array.isArray(list?.items) ? list.items : []);
    } else {
      setNotifications([]);
      setNotificationsError(
        notificationsResult.reason?.message || 'Unable to load notifications.'
      );
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const markNotificationRead = useCallback(async (notificationId) => {
    await ownerService.markNotificationRead(notificationId);
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notificationId ? { ...item, isRead: true, is_read: true } : item
      )
    );
  }, []);

  return {
    stats: data?.stats || null,
    recentInquiries: Array.isArray(data?.recentInquiries) ? data.recentInquiries : [],
    recentVisits: Array.isArray(data?.recentVisits) ? data.recentVisits : [],
    hostelStatuses: Array.isArray(data?.hostelStatuses) ? data.hostelStatuses : [],
    availabilitySummary: Array.isArray(data?.availabilitySummary) ? data.availabilitySummary : [],
    notifications,
    isLoading,
    error,
    notificationsError,
    refetch: fetchDashboard,
    markNotificationRead,
  };
}
