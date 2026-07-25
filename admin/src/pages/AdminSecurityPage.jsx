import { useEffect, useState } from 'react';
import { FiShield, FiTrash2 } from 'react-icons/fi';
import { RowSkeleton } from '@/components/ui/Skeleton';
import { inputClass } from '@/components/ui/FormField';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { getSecurityEvents, getBlockedIPs, blockIP, unblockIP } from '@/services/adminService';

const SEVERITY_COLORS = {
  low: 'border-white/15 text-slate-400',
  medium: 'border-amber-400/30 text-amber-300 bg-amber-500/10',
  high: 'border-red-400/30 text-red-300 bg-red-500/10',
};

export default function AdminSecurityPage() {
  const { canWrite } = useAdminAuth();
  const [events, setEvents] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newIp, setNewIp] = useState('');
  const [newReason, setNewReason] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([getSecurityEvents({ limit: 30 }).catch(() => null), getBlockedIPs().catch(() => null)]).then(
      ([eventsRes, blockedRes]) => {
        setEvents(eventsRes?.data ?? []);
        setBlocked(blockedRes?.data ?? []);
        setLoading(false);
      }
    );
  };

  useEffect(load, []);

  const handleBlock = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await blockIP(newIp.trim(), newReason.trim() || undefined);
      setNewIp('');
      setNewReason('');
      load();
    } catch (err) {
      setError(err.message || 'Failed to block IP');
    }
  };

  const handleUnblock = async (id) => {
    if (!window.confirm('Unblock this IP?')) return;
    await unblockIP(id);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-slate-50 mb-6">Security</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card overflow-hidden">
          <h2 className="font-display text-base font-semibold text-slate-100 px-5 pt-5 mb-3 flex items-center gap-2">
            <FiShield size={16} className="text-trace-300" /> Recent Security Events
          </h2>
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} columns={3} />)
          ) : events.length === 0 ? (
            <p className="text-sm text-slate-500 px-5 pb-5">No security events logged yet.</p>
          ) : (
            events.map((ev) => (
              <div key={ev._id} className="px-5 py-3 border-b border-white/5 last:border-b-0 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-slate-300">{ev.type}</span>
                  <span className={`text-[10px] font-mono uppercase rounded-full px-2 py-0.5 border ${SEVERITY_COLORS[ev.severity] || SEVERITY_COLORS.low}`}>
                    {ev.severity}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {ev.ip} · {ev.method} {ev.path}
                </p>
                <p className="text-[11px] text-slate-600">{new Date(ev.createdAt).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-col gap-6">
          {canWrite && (
            <div className="glass-card p-5">
              <h2 className="font-display text-base font-semibold text-slate-100 mb-4">Manually Block an IP</h2>
              <form onSubmit={handleBlock} className="flex flex-col gap-3">
                <input
                  required
                  className={inputClass}
                  placeholder="IP address (e.g. 203.0.113.4)"
                  value={newIp}
                  onChange={(e) => setNewIp(e.target.value)}
                />
                <input
                  className={inputClass}
                  placeholder="Reason (optional)"
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                />
                {error && <p className="text-sm text-red-400">{error}</p>}
                <button type="submit" className="btn-primary justify-center">
                  Block IP
                </button>
              </form>
            </div>
          )}

          <div className="glass-card overflow-hidden">
            <h2 className="font-display text-base font-semibold text-slate-100 px-5 pt-5 mb-3">Blocked IPs</h2>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <RowSkeleton key={i} columns={2} />)
            ) : blocked.length === 0 ? (
              <p className="text-sm text-slate-500 px-5 pb-5">No IPs currently blocked.</p>
            ) : (
              blocked.map((b) => (
                <div key={b._id} className="flex items-center justify-between gap-3 px-5 py-3 border-b border-white/5 last:border-b-0 text-sm">
                  <div className="min-w-0">
                    <p className="font-mono text-slate-200">{b.ip}</p>
                    <p className="text-xs text-slate-500 truncate">{b.reason}</p>
                    <p className="text-[11px] text-slate-600">
                      {b.blockedUntil ? `Until ${new Date(b.blockedUntil).toLocaleString()}` : 'Permanent'}
                    </p>
                  </div>
                  {canWrite && (
                    <button onClick={() => handleUnblock(b._id)} aria-label="Unblock" className="text-slate-400 hover:text-red-400 transition-colors flex-shrink-0">
                      <FiTrash2 size={15} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
