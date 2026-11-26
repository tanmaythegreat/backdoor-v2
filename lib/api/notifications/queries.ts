import { Notification } from '@/lib/types';
import { getAuthenticatedAxios } from '../axios';

const fetchRecentNotifications = async (): Promise<Notification[]> => {
  const axios = await getAuthenticatedAxios();
  const res = await axios.get('/notification/available');
  if (!res) {
    throw new Error('Failed to fetch notifications');
  }

  return Array.isArray(res.data) ? (res.data as Notification[]) : [];
};

// Query
export const recentNotificationsQuery = () => ({
  queryKey: ['recentNotifications'],
  queryFn: fetchRecentNotifications,
});
