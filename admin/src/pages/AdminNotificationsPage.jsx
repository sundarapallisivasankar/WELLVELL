import { useEffect, useState } from 'react';
import { FiFileText, FiMail, FiShield, FiBell, FiTrash2 } from 'react-icons/fi';
import { RowSkeleton } from '@/components/ui/Skeleton';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearAllNotifications,
} from '@/services/adminService';

const TYPE_ICONS = {
  'new-quote': FiFileText,
  'new-contact': FiMail,
  'security-alert': FiShield,
};

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getNotifications()
      .then((res) => setNotifications(res?.data ?? []))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleRead = async (id) => {
    await markNotificationRead(id);
    load();
  };

  const handleReadAll = async () => {
    await markAllNotificationsRead();
    load();
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    await deleteNotification(id);
    load();
  };

  const handleClearAll = async () => {
    if (!window.confirm('Delete all notifications? This cannot be undone.')) return;
    await clearAllNotifications();
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold text-slate-50">Notifications</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleReadAll} className="btn-secondary !py-2 !px-4 text-sm">
            Mark All Read
          </button>
          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-full border border-white/15 text-slate-400 hover:border-red-400/40 hover:text-red-400 transition-colors"
            >
              <FiTrash2 size={13} /> Clear All
            </button>
          )}
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} columns={3} />)
        ) : notifications.length === 0 ? (
          <p className="text-center text-sm text-slate-500 py-10">No notifications yet.</p>
        ) : (
          notifications.map((n) => {
            const Icon = TYPE_ICONS[n.type] || FiBell;
            return (
              <div
                key={n._id}
                onClick={() => !n.isRead && handleRead(n._id)}
                className={`w-full flex items-start gap-3 px-4 py-3.5 border-b border-white/5 last:border-b-0 text-left transition-colors cursor-pointer ${
                  n.isRead ? 'opacity-60' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="h-8 w-8 flex-shrink-0 rounded-lg bg-signal-500/15 border border-white/10 flex items-center justify-center text-trace-300">
                  <Icon size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-100">{n.title}</p>
                  {n.message && <p className="text-xs text-slate-500 truncate">{n.message}</p>}
                  <p className="text-[11px] text-slate-600 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                {!n.isRead && <span className="h-2 w-2 rounded-full bg-trace-400 flex-shrink-0 mt-1.5" />}
                <button
                  onClick={(e) => handleDelete(e, n._id)}
                  aria-label="Delete notification"
                  className="flex-shrink-0 p-1.5 rounded-full text-slate-600 hover:text-red-400 hover:bg-white/5 transition-colors"
                >
                  <FiTrash2 size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
