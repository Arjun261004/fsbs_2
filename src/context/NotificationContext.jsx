import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { API_BASE_URL } from '../utils/api';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const { user } = useAuth();

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/notifications?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        // The API returns notifications order by id DESC, map them to component's expected format if needed
        const formatted = data.map(n => ({
          ...n,
          read: n.isRead === 1,
          timestamp: n.createdAt
        }));
        setNotifications(formatted);
      }
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds for new notifications
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Just an internal helper now, actual adds happen on backend during bookings
  const addNotification = useCallback((notif) => {
    // In a real-time app we'd use WebSockets. Here we just rely on polling or local state updates after actions.
    const newNotif = {
      id: `local_${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false,
      ...notif,
    };
    setNotifications(prev => [newNotif, ...prev]);
  }, []);

  const markAsRead = useCallback(async (notifId) => {
    if (!String(notifId).startsWith('local_')) {
      try {
        await fetch(`${API_BASE_URL}/api/notifications/${notifId}/read`, { method: 'PUT' });
      } catch (err) {
        console.error(err);
      }
    }
    setNotifications(prev => prev.map(n =>
      n.id === notifId ? { ...n, read: true } : n
    ));
  }, []);

  const markAllAsRead = useCallback(async (userId) => {
    // API doesn't have a markAllAsRead yet, we'll just ignore backend update for now or implement it later
    // The easy way is loop and mark as read
    const unread = notifications.filter(n => n.userId === userId && !n.read);
    for (const n of unread) {
      if (!String(n.id).startsWith('local_')) {
        fetch(`${API_BASE_URL}/api/notifications/${n.id}/read`, { method: 'PUT' }).catch(() => {});
      }
    }
    
    setNotifications(prev => prev.map(n =>
      n.userId === userId ? { ...n, read: true } : n
    ));
  }, [notifications]);

  const getNotificationsForUser = useCallback((userId) => {
    return notifications.filter(n => n.userId === userId);
  }, [notifications]);

  const getUnreadCount = useCallback((userId) => {
    return notifications.filter(n => n.userId === userId && !n.read).length;
  }, [notifications]);

  return (
    <NotificationContext.Provider value={{
      notifications, addNotification, markAsRead, markAllAsRead,
      getNotificationsForUser, getUnreadCount, fetchNotifications
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
