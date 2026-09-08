import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import * as notificationsApi from '../api/notifications';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

const POLL_INTERVAL_MS = 15000;

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const intervalRef = useRef(null);
  const seenIdsRef = useRef(null); // null = first load hasn't happened yet

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await notificationsApi.getNotifications();

      if (seenIdsRef.current) {
        const newOnes = res.data.filter((n) => !seenIdsRef.current.has(n._id));
        newOnes.forEach((n) => {
          toast(n.message, { icon: '🔔' });
        });
      }
      seenIdsRef.current = new Set(res.data.map((n) => n._id));

      setNotifications(res.data);
      setUnreadCount(res.unreadCount);
    } catch {
      // Silently ignore poll failures; next interval will retry
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      seenIdsRef.current = null;
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    fetchNotifications();
    intervalRef.current = setInterval(fetchNotifications, POLL_INTERVAL_MS);

    return () => clearInterval(intervalRef.current);
  }, [user, fetchNotifications]);

  const markAsRead = useCallback(async (id) => {
    await notificationsApi.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }, []);

  const markAllAsRead = useCallback(async () => {
    await notificationsApi.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }, []);

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, markAsRead, markAllAsRead, refresh: fetchNotifications }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within a NotificationProvider');
  return ctx;
};
