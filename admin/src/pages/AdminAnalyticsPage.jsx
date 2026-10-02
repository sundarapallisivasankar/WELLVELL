import { useEffect, useState } from 'react';
import { FiEye, FiFileText, FiTrendingUp, FiMonitor } from 'react-icons/fi';
import AdminModal from '@/components/admin/AdminModal';
import { Skeleton, RowSkeleton } from '@/components/ui/Skeleton';
import { getAnalyticsOverview, getVisitors, getVisitorJourney } from '@/services/adminService';

function StatCard({ icon: Icon, label, value, loading }) {
  return (
    <div className="glass-card p-5">
      <div className="h-9 w-9 rounded-lg bg-signal-500/15 border border-white/10 flex items-center justify-center text-trace-300 mb-3">
        <Icon size={16} />
      </div>
      {loading ? <Skeleton className="h-7 w-16 mb-1" /> : <p className="font-mono text-2xl font-semibold text-slate-50">{value ?? 0}</p>}
      <p className="text-xs text-slate-500 mt-1">{label}</p>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [journey, setJourney] = useState(null);
  const [journeyLoading, setJourneyLoading] = useState(false);

  useEffect(() => {
    Promise.all([getAnalyticsOverview().catch(() => null), getVisitors({ limit: 20 }).catch(() => null)]).then(
      ([overviewRes, visitorsRes]) => {
        setOverview(overviewRes?.data ?? null);
        setVisitors(visitorsRes?.data ?? []);
        setLoading(false);
      }
    );
  }, []);

  const openJourney = async (visitorId) => {
    setJourneyLoading(true);
    setJourney({ visitorId });
    try {
      const res = await getVisitorJourney(visitorId);
      setJourney(res?.data ?? res);
    } catch {
      setJourney(null);
    } finally {
      setJourneyLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-slate-50 mb-6">Analytics</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FiEye} label="Unique Visitors" value={overview?.totalVisitors} loading={loading} />
        <StatCard icon={FiMonitor} label="Total Page Views" value={overview?.totalPageViews} loading={loading} />
        <StatCard icon={FiFileText} label="Quote Conversions" value={overview?.quoteConversions} loading={loading} />
        <StatCard icon={FiTrendingUp} label="Contact Conversions" value={overview?.contactConversions} loading={loading} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h2 className="font-display text-base font-semibold text-slate-100 mb-4">Top Pages</h2>
          {loading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-8" />
              ))}
            </div>
          ) : (overview?.topPages?.length ?? 0) === 0 ? (
            <p className="text-sm text-slate-500">No page views tracked yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {overview.topPages.map((p) => (
                <div key={p.path} className="flex items-center justify-between text-sm border-b border-white/5 pb-2 last:border-b-0">
                  <span className="text-slate-300 font-mono text-xs truncate">{p.path}</span>
                  <span className="text-slate-500">{p.views}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card overflow-hidden">
          <h2 className="font-display text-base font-semibold text-slate-100 px-5 pt-5 mb-3">Recent Visitors</h2>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} columns={3} />)
          ) : visitors.length === 0 ? (
            <p className="text-sm text-slate-500 px-5 pb-5">No visitors tracked yet.</p>
          ) : (
            visitors.map((v) => (
              <button
                key={v._id}
                onClick={() => openJourney(v.visitorId)}
                className="w-full flex items-center justify-between gap-3 px-5 py-3 border-b border-white/5 last:border-b-0 text-sm text-left hover:bg-white/[0.03] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-slate-200 truncate">
                    {v.browser} on {v.os} ({v.device})
                  </p>
                  <p className="text-xs text-slate-500">{v.visitCount} page view{v.visitCount === 1 ? '' : 's'} · last seen {new Date(v.lastSeenAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  {v.convertedToQuote && <span className="text-[10px] font-mono uppercase text-signal-300 bg-signal-500/15 border border-signal-400/30 rounded-full px-2 py-0.5">Quote</span>}
                  {v.convertedToContact && <span className="text-[10px] font-mono uppercase text-trace-300 bg-trace-400/15 border border-trace-400/30 rounded-full px-2 py-0.5">Contact</span>}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      <AdminModal open={!!journey} onClose={() => setJourney(null)} title="Visitor Journey" wide>
        {journeyLoading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-8" />
            ))}
          </div>
        ) : journey?.journey ? (
          <div className="flex flex-col gap-3">
            <div className="text-xs text-slate-500 mb-2">
              {journey.visitor.browser} · {journey.visitor.os} · {journey.visitor.device} · first seen {new Date(journey.visitor.firstSeenAt).toLocaleString()}
            </div>
            {journey.journey.map((pv, i) => (
              <div key={pv._id} className="flex items-center gap-3 text-sm">
                <span className="h-6 w-6 flex-shrink-0 rounded-full bg-void-900 border border-white/15 flex items-center justify-center font-mono text-[10px] text-trace-300">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-slate-200 font-mono text-xs truncate">{pv.path}</p>
                  <p className="text-[11px] text-slate-600">{new Date(pv.createdAt).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No journey data found.</p>
        )}
      </AdminModal>
    </div>
  );
}
