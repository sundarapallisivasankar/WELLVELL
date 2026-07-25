import { useEffect, useState } from 'react';
import { FiPlus, FiLock, FiUnlock } from 'react-icons/fi';
import AdminModal from '@/components/admin/AdminModal';
import { RowSkeleton } from '@/components/ui/Skeleton';
import { inputClass } from '@/components/ui/FormField';
import { getAdmins, createAdmin, updateAdminPermissions, blockAdmin, unblockAdmin } from '@/services/adminService';

const initialForm = { name: '', email: '', password: '', canWrite: true };

export default function AdminsManagementPage() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    getAdmins()
      .then((res) => setAdmins(res?.data ?? []))
      .catch(() => setAdmins([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await createAdmin(form);
      setModalOpen(false);
      setForm(initialForm);
      load();
    } catch (err) {
      setError(err.message || 'Failed to create admin');
    } finally {
      setSaving(false);
    }
  };

  const togglePermission = async (admin) => {
    await updateAdminPermissions(admin._id, !admin.permissions?.canWrite);
    load();
  };

  const toggleBlock = async (admin) => {
    if (admin.isActive) {
      if (!window.confirm(`Block ${admin.name}? They won't be able to sign in.`)) return;
      await blockAdmin(admin._id);
    } else {
      await unblockAdmin(admin._id);
    }
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold text-slate-50">Admins</h1>
        <button onClick={() => setModalOpen(true)} className="btn-primary !py-2.5 !px-4 text-sm">
          <FiPlus size={16} /> Add Admin
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="hidden sm:flex items-center gap-4 px-4 py-3 border-b border-white/10 text-xs font-mono uppercase tracking-wide text-slate-500">
          <span className="w-1/4">Name</span>
          <span className="flex-1">Email</span>
          <span className="w-24">Role</span>
          <span className="w-28">Access</span>
          <span className="w-28 text-right">Status</span>
        </div>

        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <RowSkeleton key={i} columns={5} />)
        ) : admins.length === 0 ? (
          <p className="text-center text-sm text-slate-500 py-10">No admins yet.</p>
        ) : (
          admins.map((admin) => (
            <div key={admin._id} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3.5 border-b border-white/5 last:border-b-0 text-sm">
              <span className="sm:w-1/4 font-medium text-slate-100 truncate">{admin.name}</span>
              <span className="sm:flex-1 text-slate-400 truncate">{admin.email}</span>
              <span className="sm:w-24 text-[10px] font-mono uppercase text-trace-300">{admin.role}</span>
              <span className="sm:w-28">
                {admin.role === 'admin' ? (
                  <button
                    onClick={() => togglePermission(admin)}
                    className={`text-[10px] font-mono uppercase tracking-wide rounded-full px-2.5 py-1 border transition-colors ${
                      admin.permissions?.canWrite
                        ? 'border-circuit-400/30 text-circuit-300 bg-circuit-500/10'
                        : 'border-white/15 text-slate-400'
                    }`}
                  >
                    {admin.permissions?.canWrite ? 'Read + Write' : 'Read Only'}
                  </button>
                ) : (
                  <span className="text-[10px] font-mono uppercase text-slate-500">Full Access</span>
                )}
              </span>
              <span className="sm:w-28 flex sm:justify-end">
                {admin.role === 'admin' && (
                  <button
                    onClick={() => toggleBlock(admin)}
                    className={`flex items-center gap-1.5 text-xs transition-colors ${
                      admin.isActive ? 'text-slate-400 hover:text-red-400' : 'text-red-400 hover:text-slate-300'
                    }`}
                  >
                    {admin.isActive ? <FiLock size={13} /> : <FiUnlock size={13} />}
                    {admin.isActive ? 'Block' : 'Unblock'}
                  </button>
                )}
              </span>
            </div>
          ))
        )}
      </div>

      <AdminModal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Admin">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-300">Name</span>
            <input required className={inputClass} value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-300">Email</span>
            <input required type="email" className={inputClass} value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-300">Password</span>
            <input required type="password" minLength={6} className={inputClass} value={form.password} onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))} />
          </label>
          <label className="flex items-center gap-2.5">
            <input
              type="checkbox"
              className="h-5 w-5 rounded accent-signal-500"
              checked={form.canWrite}
              onChange={(e) => setForm((s) => ({ ...s, canWrite: e.target.checked }))}
            />
            <span className="text-sm text-slate-300">Grant write access (uncheck for read-only)</span>
          </label>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button type="submit" disabled={saving} className="btn-primary justify-center disabled:opacity-60">
            {saving ? 'Creating...' : 'Create Admin'}
          </button>
        </form>
      </AdminModal>
    </div>
  );
}
