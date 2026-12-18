import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationApi } from '../api/marketplaceApi';
import { getApiErrorMessage } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import type { NotificationPreferences } from '../types/auth';
import type { NotificationItem } from '../types/property';

export function NotificationsPage() {
  useSEO({
    title: 'Notifications',
    description: 'Manage your Nivaas alerts, saved search matches, appointments, and message notifications.',
  });

  const { user, setUser } = useAuth();
  const { socket } = useSocket();
  const { showToast } = useToast();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [prefs, setPrefs] = useState<NotificationPreferences>(
    user?.notificationPreferences ?? {
      emailAlerts: true,
      appointmentUpdates: true,
      messageAlerts: true,
      verificationUpdates: true,
      savedSearchAlerts: true,
    }
  );

  const loadNotifications = () => {
    setLoading(true);
    notificationApi
      .list(1, 30)
      .then((res) => {
        setNotifications(res.notifications);
        setUnreadCount(res.unreadCount);
      })
      .catch((err) => showToast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onNew = (payload: { notification: NotificationItem }) => {
      setNotifications((prev) => [payload.notification, ...prev]);
      setUnreadCount((c) => c + 1);
    };
    socket.on('notification:new', onNew);
    return () => {
      socket.off('notification:new', onNew);
    };
  }, [socket]);

  const handleMarkRead = async (id: string) => {
    try {
      await notificationApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      showToast('All notifications marked as read.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  const togglePref = async (key: keyof NotificationPreferences) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    try {
      const saved = await notificationApi.updatePreferences(updated);
      if (user) {
        setUser({ ...user, notificationPreferences: saved });
      }
      showToast('Preferences updated.', 'success');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">
            Notification Center
          </h1>
          <p className="mt-1 text-sm text-muted">
            {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'}
          </p>
        </div>

        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck className="h-4 w-4" />
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Preferences */}
      <section className="rounded-2xl border border-sand bg-surface p-5 shadow-card">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
          Alert Preferences
        </p>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {(
            [
              ['emailAlerts', 'Email Alerts'],
              ['appointmentUpdates', 'Appointments'],
              ['messageAlerts', 'Messages'],
              ['verificationUpdates', 'Verifications'],
              ['savedSearchAlerts', 'Saved Searches'],
            ] as Array<[keyof NotificationPreferences, string]>
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-sand bg-canvas px-3 py-2 text-xs font-medium text-ink"
            >
              <input
                type="checkbox"
                checked={prefs[key]}
                onChange={() => togglePref(key)}
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      {/* Notification History */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-surface p-12 text-center shadow-card">
          <Bell className="mx-auto h-9 w-9 text-terracotta" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-ink">
            All caught up
          </h2>
          <p className="mt-1 text-sm text-muted">
            Appointment updates, messages, verification decisions, and saved search matches will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item._id}
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-card sm:flex-row sm:items-center ${
                item.isRead
                  ? 'border-sand bg-surface'
                  : 'border-terracotta/40 bg-terracotta-soft/30'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!item.isRead && <Badge tone="terracotta">New</Badge>}
                  <span className="font-semibold text-ink">{item.title}</span>
                  <span className="text-[11px] text-muted">
                    {new Date(item.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-sm text-muted">{item.message}</p>
              </div>

              <div className="flex items-center gap-2">
                {item.link && (
                  <Link to={item.link}>
                    <Button size="sm" variant="outline">
                      Open
                    </Button>
                  </Link>
                )}
                {!item.isRead && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleMarkRead(item._id)}
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
