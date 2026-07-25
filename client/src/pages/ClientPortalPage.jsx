import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiFolder, FiPackage, FiFlag, FiFileText, FiMessageSquare, FiBell,
  FiLogOut, FiLock, FiMail, FiUser,
} from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import FormField, { inputClass } from '@/components/ui/FormField';
import GlassCard from '@/components/ui/GlassCard';
import Seo from '@/components/seo/Seo';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { registerClient, loginClient, getCurrentUser } from '@/services/authService';

const PORTAL_MODULES = [
  { icon: FiFolder, title: 'Project Status', body: 'Track exactly which stage of the process your project is in.' },
  { icon: FiPackage, title: 'Deliverables', body: 'Download files, builds, and documentation as they\'re ready.' },
  { icon: FiFlag, title: 'Milestones & Timeline', body: 'See what\'s next and when to expect it.' },
  { icon: FiFileText, title: 'Invoices & Payments', body: 'View invoices and payment status in one place.' },
  { icon: FiMessageSquare, title: 'Team Messages', body: 'Talk directly with the people building your project.' },
  { icon: FiBell, title: 'Notifications', body: 'Get pinged the moment something changes.' },
];

export default function ClientPortalPage() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('login'); // login | register
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    const token = window.localStorage.getItem('wellvell-token');
    if (!token) return;
    getCurrentUser()
      .then((res) => setUser(res.data ?? res))
      .catch(() => window.localStorage.removeItem('wellvell-token'));
  }, []);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');
    setError('');
    try {
      const action = mode === 'login' ? loginClient : registerClient;
      const res = await action(form);
      const payload = res.data ?? res;
      window.localStorage.setItem('wellvell-token', payload.token);
      setUser(payload.user);
      setStatus('idle');
    } catch (err) {
      setStatus('error');
      setError(err.message || 'Something went wrong.');
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem('wellvell-token');
    setUser(null);
  };

  return (
    <div className="pt-32 pb-24 section-pad">
      <Seo
        title="Client Portal"
        description="Sign in to track your project's status, deliverables, milestones, and invoices in the Wellvell client portal."
        path="/client-portal"
        noindex
      />
      <SectionHeading
        eyebrow="Client Portal"
        title={user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Sign in to your project'}
        description={
          user
            ? 'Your account is live. The full project dashboard below is being built out next.'
            : 'Clients get a dedicated login to track their project from kickoff to delivery.'
        }
      />

      {!user ? (
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="max-w-md mx-auto mt-12 glass-card p-8"
        >
          <div className="flex gap-2 mb-7 p-1 rounded-full bg-white/[0.04] border border-white/[0.06]">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-full text-sm font-medium capitalize transition-colors ${
                  mode === m ? 'bg-signal-600 text-white' : 'text-slate-400'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'register' && (
              <FormField label="Full Name" required>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={15} />
                  <input required className={`${inputClass} pl-11`} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Your name" />
                </div>
              </FormField>
            )}
            <FormField label="Email" required>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={15} />
                <input required type="email" className={`${inputClass} pl-11`} value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" />
              </div>
            </FormField>
            <FormField label="Password" required hint={mode === 'register' ? 'At least 6 characters' : undefined}>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={15} />
                <input required type="password" minLength={6} className={`${inputClass} pl-11`} value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="••••••••" />
              </div>
            </FormField>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button type="submit" disabled={status === 'submitting'} className="btn-primary justify-center disabled:opacity-60 mt-2">
              {status === 'submitting' ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </motion.div>
      ) : (
        <>
          <div className="flex justify-center mt-8">
            <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-slate-400 hover:text-red-400 transition-colors">
              <FiLogOut size={14} /> Sign out
            </button>
          </div>

          <motion.div
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10 max-w-5xl mx-auto"
            variants={staggerContainer(0.08)}
            initial="hidden"
            animate="show"
          >
            {PORTAL_MODULES.map(({ icon: Icon, title, body }) => (
              <motion.div key={title} variants={fadeUp}>
                <GlassCard className="h-full relative">
                  <span className="absolute top-4 right-4 text-[10px] font-mono uppercase tracking-wide text-signal-400 bg-signal-500/10 border border-signal-500/30 rounded-full px-2 py-1">
                    Coming soon
                  </span>
                  <Icon size={20} className="text-trace-300 mb-4" />
                  <h3 className="font-display text-base font-semibold text-slate-50 mb-1.5">{title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{body}</p>
                </GlassCard>
              </motion.div>
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}
