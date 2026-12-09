import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiGrid, FiLayers, FiCpu, FiFolder, FiUsers, FiStar, FiFileText, FiMail, FiSend,
  FiBell, FiBarChart2, FiShield, FiUserCheck, FiSun, FiMoon, FiLogOut, FiMenu, FiX,
  FiBriefcase, FiKey, FiDollarSign, FiCreditCard, FiPackage, FiServer,
} from 'react-icons/fi';
import Logo from '@/components/ui/Logo';
import { useTheme } from '@/context/ThemeContext';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { getNotifications } from '@/services/adminService';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/services', label: 'Services', icon: FiLayers },
  { to: '/technologies', label: 'Technologies', icon: FiCpu },
  { to: '/projects', label: 'Projects', icon: FiFolder },
  { to: '/team', label: 'Team', icon: FiUsers },
  { to: '/hiring', label: 'Hiring', icon: FiBriefcase },
  { to: '/finance', label: 'Finance & Ledger', icon: FiDollarSign },
  { to: '/client-projects', label: 'Client Projects', icon: FiCreditCard },
  { to: '/products', label: 'Products & Sales', icon: FiPackage },
  { to: '/maintenance-projects', label: 'Maintenance', icon: FiServer },
  { to: '/workforce', label: 'Employees & Referrals', icon: FiUserCheck },
  { to: '/testimonials', label: 'Testimonials', icon: FiStar },
  { to: '/quotes', label: 'Quotes', icon: FiFileText },
  { to: '/contact', label: 'Contact', icon: FiMail },
  { to: '/email-templates', label: 'Email Templates', icon: FiSend },
  { to: '/notifications', label: 'Notifications', icon: FiBell },
  { to: '/analytics', label: 'Analytics', icon: FiBarChart2 },
  { to: '/security', label: 'Security', icon: FiShield },
];

function SidebarNav({ navItems, unreadCount, user, onNavigate, onClose }) {
  return (
    <>
      <div className="p-6 flex items-center justify-between">
        <Logo className="h-8 w-auto" />
        {onClose && (
          <button onClick={onClose} aria-label="Close menu" className="text-slate-400 hover:text-slate-100">
            <FiX size={20} />
          </button>
        )}
      </div>
      <nav className="flex-1 px-3 flex flex-col gap-1 overflow-y-auto no-scrollbar">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors ${
                isActive
                  ? 'bg-signal-600 text-white'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
              }`
            }
          >
            <Icon size={17} />
            {label}
            {label === 'Notifications' && unreadCount > 0 && (
              <span className="ml-auto text-[10px] font-mono bg-trace-400 text-void-950 rounded-full h-5 min-w-5 px-1 flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10">
        <p className="text-sm font-medium text-slate-200 truncate">{user?.name}</p>
        <p className="text-xs text-slate-500 truncate mb-3">{user?.email}</p>
        <span className="inline-block text-[10px] font-mono uppercase tracking-wide text-trace-300 bg-trace-400/10 border border-trace-400/20 rounded-full px-2 py-0.5">
          {user?.role}
        </span>
      </div>
    </>
  );
}

export default function AdminLayout({ children }) {
  const { isDark, toggleTheme } = useTheme();
  const { user, logout, isSuperAdmin } = useAdminAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const fetchUnread = () => {
      getNotifications({ isRead: false })
        .then((res) => setUnreadCount(res.unreadCount ?? 0))
        .catch(() => {});
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => setMobileNavOpen(false), [location.pathname]);

  const navItems = isSuperAdmin
    ? [...NAV_ITEMS, { to: '/integrations', label: 'Integrations', icon: FiKey }, { to: '/admins', label: 'Admins', icon: FiUserCheck }]
    : NAV_ITEMS;

  return (
    <div className="min-h-screen flex">
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 border-r border-white/10 nav-surface">
        <SidebarNav navItems={navItems} unreadCount={unreadCount} user={user} />
      </aside>

      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 w-72 flex flex-col nav-surface lg:hidden"
            >
              <SidebarNav
                navItems={navItems}
                unreadCount={unreadCount}
                user={user}
                onNavigate={() => setMobileNavOpen(false)}
                onClose={() => setMobileNavOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-6 py-4 border-b border-white/10 nav-surface">
          <button
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open menu"
            className="lg:hidden text-slate-300"
          >
            <FiMenu size={22} />
          </button>
          <Logo className="h-7 w-auto lg:hidden" showWordmark={false} />
          <div className="flex-1" />
          <button
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="h-9 w-9 flex items-center justify-center rounded-full border border-white/10 text-slate-300 hover:text-trace-300 hover:border-trace-400/40 transition-colors"
          >
            {isDark ? <FiSun size={16} /> : <FiMoon size={16} />}
          </button>
          <NavLink
            to="/notifications"
            className="relative h-9 w-9 flex items-center justify-center rounded-full border border-white/10 text-slate-300 hover:text-trace-300 hover:border-trace-400/40 transition-colors"
          >
            <FiBell size={16} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-trace-400 text-[9px] font-mono text-void-950 flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </NavLink>
          <button
            onClick={logout}
            aria-label="Sign out"
            className="h-9 w-9 flex items-center justify-center rounded-full border border-white/10 text-slate-300 hover:text-red-400 hover:border-red-400/40 transition-colors"
          >
            <FiLogOut size={16} />
          </button>
        </header>

        <main className="flex-1 p-6 lg:p-8 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
