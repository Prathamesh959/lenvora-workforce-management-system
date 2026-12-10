import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCheck,
  RefreshCw,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { createSocketConnection } from '../services/socket';

function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function NotificationsPage() {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('ALL');
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/notifications');
      setNotifications(Array.isArray(res?.notifications) ? res.notifications : []);
    } catch (err) {
      setError(err.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (!token) return undefined;
    const socket = createSocketConnection(token);
    socket.on('notification:new', () => {
      fetchNotifications();
    });
    return () => {
      socket.disconnect();
    };
  }, [token, fetchNotifications]);

  async function handleMarkRead(id) {
    setMarkingId(id);
    setError('');
    try {
      await api.patch(`/leave/${id}/read`);
      setNotifications((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, is_read: true } : item
        )
      );
      window.dispatchEvent(new Event('notifications:updated'));
    } catch (err) {
      setError(err.message || 'Failed to mark notification as read.');
    } finally {
      setMarkingId(null);
    }
  }

  async function handleMarkAllRead() {
    setMarkingAll(true);
    setError('');
    try {
      await api.patch('/leave/read-all');
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, is_read: true }))
      );
      window.dispatchEvent(new Event('notifications:updated'));
    } catch (err) {
      setError(err.message || 'Failed to mark all notifications as read.');
    } finally {
      setMarkingAll(false);
    }
  }

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const types = useMemo(() => {
    const set = new Set();
    notifications.forEach((n) => {
      if (n.type) set.add(n.type);
    });
    return Array.from(set);
  }, [notifications]);

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (activeTab === 'ALL') return true;
      if (activeTab === 'UNREAD') return !n.is_read;
      return n.type === activeTab;
    });
  }, [notifications, activeTab]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="System alerts, leave updates, and account notifications."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchNotifications}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={markingAll || unreadCount === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#172b4d] hover:bg-[#10213a] disabled:opacity-50 disabled:cursor-not-allowed rounded shadow-sm"
            >
              <CheckCheck className="w-4 h-4" />
              <span>{markingAll ? 'Updating...' : 'Mark All Read'}</span>
            </button>
          </div>
        }
      />

      {error && (
        <div
          role="alert"
          className="p-4 rounded bg-red-50 border border-red-200 text-[#b42318] text-sm flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchNotifications}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-red-200 rounded hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Card matching Stitch */}
      <div className="bg-white border border-[#e2e6ed] rounded-md shadow-sm flex flex-col">
        {/* Filter Tabs */}
        <div className="p-4 border-b border-[#e2e6ed] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveTab('ALL')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                activeTab === 'ALL'
                  ? 'bg-[#172b4d] text-white'
                  : 'text-[#44474e] hover:bg-[#f0f3ff]'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('UNREAD')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                activeTab === 'UNREAD'
                  ? 'bg-[#172b4d] text-white'
                  : 'text-[#44474e] hover:bg-[#f0f3ff]'
              }`}
            >
              <span>Unread</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  activeTab === 'UNREAD'
                    ? 'bg-[#0f766e] text-white'
                    : 'bg-[#f0f3ff] text-[#172b4d]'
                }`}
              >
                {unreadCount}
              </span>
            </button>
            {types.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setActiveTab(type)}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                  activeTab === type
                    ? 'bg-[#172b4d] text-white'
                    : 'text-[#44474e] hover:bg-[#f0f3ff]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Notification List */}
        {loading ? (
          <div className="p-8 text-center text-sm text-[#667085]">
            Loading notifications...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#667085] flex flex-col items-center gap-2">
            <Bell className="w-6 h-6 text-[#98a2b3]" />
            <span>No notifications found.</span>
          </div>
        ) : (
          <ul className="divide-y divide-[#e2e6ed]">
            {filtered.map((item) => (
              <li
                key={item.id}
                className={`p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  item.is_read ? 'bg-white' : 'bg-[#f9f9ff]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-1.5 w-2 h-2 rounded-sm shrink-0 ${
                      item.is_read ? 'bg-[#e2e6ed]' : 'bg-[#0f766e]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[#111c2d]">
                        {item.title}
                      </h3>
                      {item.type && <StatusBadge status={item.type} />}
                    </div>
                    <p className="text-sm text-[#44474e]">{item.message}</p>
                    <p className="text-xs text-[#667085]">
                      {formatDateTime(item.created_at)}
                    </p>
                  </div>
                </div>

                {!item.is_read ? (
                  <button
                    type="button"
                    disabled={markingId === item.id}
                    onClick={() => handleMarkRead(item.id)}
                    className="self-start sm:self-center inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#172b4d] bg-white border border-[#e2e6ed] hover:bg-[#f0f3ff] rounded shrink-0 disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Mark as Read</span>
                  </button>
                ) : (
                  <span className="text-xs text-[#667085] shrink-0">Read</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
