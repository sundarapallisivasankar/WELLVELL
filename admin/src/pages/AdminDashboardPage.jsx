import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiFolder, FiUsers, FiCpu, FiEye, FiFileText, FiMail } from 'react-icons/fi';
import { Skeleton } from '@/components/ui/Skeleton';
import { getStats } from '@/services/contentService';
import { getAnalyticsOverview, getQuotes, getContacts } from '@/services/adminService';

function StatCard({ icon: Icon, label, value, loading }) {
  return (
    <div className="glass-card p-5">
      <div className="h-9 w-9 rounded-lg bg-signal-500/15 border border-white/10 flex items-center justify-center text-trace-300 mb-3">
        <Icon size={16} />
      </div>
      {loading ? <Skeleton className="h-7 w-16 mb-1" /> : <p className="font-mono text-2xl font-semibold text-slate-50">{value}</p>}
      <p className="text-xs text-slate-500 mt-1">{label}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [overview, setOverview] = useState(null);
  const [recentQuotes, setRecentQuotes] = useState([]);
  const [recentContacts, setRecentContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getStats().catch(() => null),
      getAnalyticsOverview().catch(() => null),
      getQuotes().catch(() => null),
      getContacts().catch(() => null),
    ]).then(([statsRes, overviewRes, quotesRes, contactsRes]) => {
      setStats(statsRes?.data ?? null);
      setOverview(overviewRes?.data ?? null);
      setRecentQuotes((quotesRes?.data ?? []).slice(0, 5));
      setRecentContacts((contactsRes?.data ?? []).slice(0, 5));
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-slate-50 mb-6">Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FiFolder} label="Projects" value={stats?.projectsCount} loading={loading} />
        <StatCard icon={FiUsers} label="Satisfied Clients" value={stats?.clientsCount} loading={loading} />
        <StatCard icon={FiCpu} label="Technologies" value={stats?.technologiesCount} loading={loading} />
        <StatCard icon={FiEye} label="Site Visitors" value={overview?.totalVisitors} loading={loading} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <StatCard icon={FiFileText} label="Quote Conversions" value={overview?.quoteConversions} loading={loading} />
        <StatCard icon={FiMail} label="Contact Conversions" value={overview?.contactConversions} loading={loading} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <RecentList title="Recent Quote Requests" items={recentQuotes} loading={loading} link="/quotes" nameKey="fullName" />
        <RecentList title="Recent Contact Messages" items={recentContacts} loading={loading} link="/contact" nameKey="name" />
      </div>
    </div>
  );
}

function RecentList({ title, items, loading, link, nameKey }) {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-base font-semibold text-slate-100">{title}</h2>
        <Link to={link} className="text-xs text-trace-300 hover:text-trace-200 transition-colors">
          View all
        </Link>
      </div>
      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-500">Nothing yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <div key={item._id} className="flex items-center justify-between gap-3 text-sm border-b border-white/5 pb-3 last:border-b-0 last:pb-0">
              <div className="min-w-0">
                <p className="text-slate-200 truncate">{item[nameKey]}</p>
                <p className="text-xs text-slate-500 truncate">{item.email}</p>
              </div>
              <span className="text-[10px] font-mono uppercase text-slate-500 flex-shrink-0">{item.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
