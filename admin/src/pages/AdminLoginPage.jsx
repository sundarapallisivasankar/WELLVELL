import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { FiLock, FiMail } from 'react-icons/fi';
import Logo from '@/components/ui/Logo';
import FormField, { inputClass } from '@/components/ui/FormField';
import { useAdminAuth } from '@/context/AdminAuthContext';

export default function AdminLoginPage() {
  const { login, isAuthenticated, loading } = useAdminAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center section-pad">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <Logo />
        </div>
        <div className="glass-card p-8">
          <h1 className="font-display text-xl font-semibold text-slate-50 mb-1">Admin Sign In</h1>
          <p className="text-sm text-slate-400 mb-6">Sign in to manage Wellvell's content and leads.</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField label="Email" required>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={15} />
                <input
                  required
                  type="email"
                  className={`${inputClass} pl-11`}
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@wellvell.com"
                />
              </div>
            </FormField>
            <FormField label="Password" required>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={15} />
                <input
                  required
                  type="password"
                  className={`${inputClass} pl-11`}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>
            </FormField>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button type="submit" disabled={submitting} className="btn-primary justify-center disabled:opacity-60 mt-2">
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
