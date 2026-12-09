import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiCheckCircle, FiEdit2, FiExternalLink, FiPauseCircle, FiPlayCircle, FiRefreshCw, FiServer, FiTrash2 } from 'react-icons/fi';
import { inputClass } from '@/components/ui/FormField';
import { useAdminAuth } from '@/context/AdminAuthContext';
import {
  createMaintenanceProject,
  deleteMaintenanceProject,
  getMaintenanceProjects,
  payMaintenanceProject,
  resumeMaintenanceProject,
  suspendMaintenanceProject,
  updateMaintenanceProject,
} from '@/services/adminService';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const EMPTY_FORM = {
  projectName: '',
  clientName: '',
  clientEmail: '',
  frontendUrl: '',
  backendUrl: '',
  renderServiceId: '',
  renderApiKey: '',
  monthlyFee: '',
  billingCycleDays: '30',
  nextDueAt: '',
  autoShutdown: true,
};

const formatCountdown = (dueDate) => {
  const diffMs = new Date(dueDate).getTime() - Date.now();
  const absHours = Math.floor(Math.abs(diffMs) / 3600000);
  const days = Math.floor(absHours / 24);
  const hours = absHours % 24;
  if (diffMs <= 0) return { text: days > 0 ? `Overdue ${days}d ${hours}h` : `Overdue ${hours}h`, overdue: true, soon: false };
  return { text: `${days}d ${hours}h left`, overdue: false, soon: days <= 3 };
};

export default function AdminMaintenancePage() {
  const { canWrite } = useAdminAuth();
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [state, setState] = useState({ loading: true, action: '', error: '', message: '' });

  const load = useCallback(async (quiet = false) => {
    setState((s) => ({ ...s, loading: !quiet, error: '' }));
    try {
      const res = await getMaintenanceProjects({ force: true });
      setProjects(res.data ?? res ?? []);
      setState((s) => ({ ...s, loading: false }));
    } catch (error) {
      setState({ loading: false, action: '', error: error.message, message: '' });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => {
    const activeCount = projects.filter((p) => p.status === 'active').length;
    const suspendedCount = projects.filter((p) => p.status === 'suspended').length;
    const recurring = projects.reduce((n, p) => n + (p.monthlyFee || 0), 0);
    const overdueCount = projects.filter((p) => new Date(p.nextDueAt).getTime() <= Date.now()).length;
    return [
      { label: 'Active servers', value: activeCount, tone: 'text-emerald-400' },
      { label: 'Suspended servers', value: suspendedCount, tone: 'text-red-400' },
      { label: 'Monthly maintenance fee', value: money.format(recurring), tone: 'text-white' },
      { label: 'Overdue / expired', value: overdueCount, tone: overdueCount > 0 ? 'text-amber-300' : 'text-slate-400' },
    ];
  }, [projects]);

  const act = async (name, fn, message) => {
    setState((s) => ({ ...s, action: name, error: '', message: '' }));
    try {
      const res = await fn();
      await load(true);
      setState((s) => ({ ...s, action: '', message: res?.message || message }));
      return true;
    } catch (error) {
      setState((s) => ({ ...s, action: '', error: error.message }));
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      monthlyFee: Number(form.monthlyFee),
      billingCycleDays: Number(form.billingCycleDays || 30),
    };
    const ok = await act(
      'save',
      () => (editingId ? updateMaintenanceProject(editingId, payload) : createMaintenanceProject(payload)),
      editingId ? 'Maintenance project updated.' : 'Maintenance project added.'
    );
    if (ok) {
      setForm(EMPTY_FORM);
      setEditingId(null);
    }
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      projectName: p.projectName || '',
      clientName: p.clientName || '',
      clientEmail: p.clientEmail || '',
      frontendUrl: p.frontendUrl || '',
      backendUrl: p.backendUrl || '',
      renderServiceId: p.renderServiceId || '',
      renderApiKey: '',
      monthlyFee: String(p.monthlyFee ?? ''),
      billingCycleDays: String(p.billingCycleDays || 30),
      nextDueAt: p.nextDueAt ? new Date(p.nextDueAt).toISOString().slice(0, 10) : '',
      autoShutdown: p.autoShutdown !== false,
    });
  };

  if (state.loading) {
    return <div className="space-y-5"><div className="h-10 w-72 rounded-xl bg-white/5 animate-pulse" /><div className="h-80 rounded-2xl bg-white/[.04] animate-pulse" /></div>;
  }

  return (
    <div className="max-w-[1500px] mx-auto">
      <header className="flex flex-wrap justify-between gap-4">
        <div>
          <span className="eyebrow">Hosting & billing control</span>
          <h1 className="text-3xl font-semibold mt-2">Maintenance Projects</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track monthly server fees, auto-suspend overdue Render backends, and revoke access or reactivate on payment.
          </p>
        </div>
        <button disabled={!!state.action} onClick={() => load()} className="btn-secondary !w-auto !rounded-xl">
          <FiRefreshCw /> Refresh
        </button>
      </header>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
        {stats.map((s) => (
          <div className="glass-card p-5" key={s.label}>
            <p className={`text-2xl font-semibold ${s.tone}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div aria-live="polite" className="mt-4">
        {state.error && <p className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">{state.error}</p>}
        {state.message && <p className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">{state.message}</p>}
      </div>

      <div className={`grid ${canWrite ? 'xl:grid-cols-[380px_1fr]' : ''} gap-5 mt-5`}>
        {canWrite && (
          <form onSubmit={handleSubmit} className="glass-card p-5 space-y-3 h-fit">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold">{editingId ? 'Edit maintenance project' : 'Add maintenance project'}</h2>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }} className="text-xs text-slate-400 hover:text-white">
                  Cancel
                </button>
              )}
            </div>
            <input required className={inputClass} placeholder="Project name" value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} />
            <input required className={inputClass} placeholder="Client name" value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} />
            <input className={inputClass} type="url" placeholder="Frontend URL (Vercel)" value={form.frontendUrl} onChange={(e) => setForm({ ...form, frontendUrl: e.target.value })} />
            <input className={inputClass} type="url" placeholder="Backend URL (Render)" value={form.backendUrl} onChange={(e) => setForm({ ...form, backendUrl: e.target.value })} />

            <div className="pt-2 border-t border-white/10 space-y-2">
              <p className="text-xs text-slate-400">Render account credentials (per project)</p>
              <input className={inputClass} placeholder="Render Service ID (srv-...)" value={form.renderServiceId} onChange={(e) => setForm({ ...form, renderServiceId: e.target.value })} />
              <input
                type="password"
                className={inputClass}
                placeholder={editingId ? 'New Render API Key (leave blank to keep)' : 'Render API Key (rnd_...)'}
                value={form.renderApiKey}
                onChange={(e) => setForm({ ...form, renderApiKey: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input required type="number" min="0" step="0.01" className={inputClass} placeholder="Monthly fee (₹)" value={form.monthlyFee} onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })} />
              <input type="number" min="1" className={inputClass} placeholder="Cycle (days)" value={form.billingCycleDays} onChange={(e) => setForm({ ...form, billingCycleDays: e.target.value })} />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Next payment due date (optional)</label>
              <input type="date" className={inputClass} value={form.nextDueAt} onChange={(e) => setForm({ ...form, nextDueAt: e.target.value })} />
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={form.autoShutdown} onChange={(e) => setForm({ ...form, autoShutdown: e.target.checked })} />
              Auto-suspend Render backend when timer expires
            </label>

            <button disabled={!!state.action} className="btn-primary !rounded-xl">
              {state.action === 'save' ? 'Saving…' : editingId ? 'Save changes' : 'Add project'}
            </button>
          </form>
        )}

        <div className="glass-card overflow-x-auto h-fit">
          <table className="w-full text-sm min-w-[880px]">
            <thead className="text-left text-slate-500">
              <tr>
                <th className="p-4">Project & URLs</th>
                <th>Monthly Fee</th>
                <th>Timer / Due</th>
                <th>Status</th>
                {canWrite && <th className="p-4 text-right">Controls</th>}
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => {
                const timer = formatCountdown(p.nextDueAt);
                return (
                  <tr key={p._id} className="border-t border-white/5">
                    <td className="p-4">
                      <p className="font-medium flex items-center gap-2"><FiServer className="text-trace-300" /> {p.projectName}</p>
                      <p className="text-xs text-slate-400">{p.clientName}</p>
                      <div className="flex flex-wrap gap-3 mt-1 text-xs">
                        {p.frontendUrl && (
                          <a href={p.frontendUrl} target="_blank" rel="noreferrer" className="text-trace-300 inline-flex items-center gap-1 hover:underline">
                            Frontend <FiExternalLink />
                          </a>
                        )}
                        {p.backendUrl && (
                          <a href={p.backendUrl} target="_blank" rel="noreferrer" className="text-slate-400 inline-flex items-center gap-1 hover:underline">
                            Backend <FiExternalLink />
                          </a>
                        )}
                        <span className="text-slate-500 font-mono">
                          {p.renderServiceId ? `${p.renderServiceId}${p.hasRenderApiKey ? ` (${p.renderApiKeyMasked})` : ' (no key)'}` : 'No Render ID'}
                        </span>
                      </div>
                    </td>
                    <td className="font-medium">{money.format(p.monthlyFee)}</td>
                    <td>
                      <p className={`text-xs font-semibold ${timer.overdue ? 'text-red-400' : timer.soon ? 'text-amber-300' : 'text-emerald-300'}`}>
                        {timer.text}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Due {new Date(p.nextDueAt).toLocaleDateString()} · {p.autoShutdown ? 'Auto' : 'Manual'}
                      </p>
                    </td>
                    <td>
                      <span className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs capitalize ${
                        p.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20'
                          : 'bg-red-500/15 text-red-300 border-red-400/20'
                      }`}>
                        {p.status}
                      </span>
                      {p.lastActionNote && <p className="text-[11px] text-slate-500 mt-1 max-w-[180px] truncate" title={p.lastActionNote}>{p.lastActionNote}</p>}
                    </td>
                    {canWrite && (
                      <td className="p-4">
                        <div className="flex flex-wrap gap-2 justify-end">
                          <button
                            type="button"
                            disabled={!!state.action}
                            onClick={() => act(`pay-${p._id}`, () => payMaintenanceProject(p._id, { resume: true }), 'Paid & reactivated.')}
                            className="btn-primary !w-auto !rounded-xl !py-1.5 !px-3 text-xs"
                          >
                            <FiCheckCircle /> Mark Paid & Revoke
                          </button>
                          {p.status === 'active' ? (
                            <button
                              type="button"
                              disabled={!!state.action}
                              onClick={() => confirm(`Suspend ${p.projectName} backend now?`) && act(`sus-${p._id}`, () => suspendMaintenanceProject(p._id), 'Backend suspended.')}
                              className="btn-secondary !w-auto !rounded-xl !py-1.5 !px-3 text-xs text-red-300 border-red-400/20"
                            >
                              <FiPauseCircle /> Suspend
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!!state.action}
                              onClick={() => act(`res-${p._id}`, () => resumeMaintenanceProject(p._id), 'Backend resumed.')}
                              className="btn-secondary !w-auto !rounded-xl !py-1.5 !px-3 text-xs text-emerald-300 border-emerald-400/20"
                            >
                              <FiPlayCircle /> Resume
                            </button>
                          )}
                          <button type="button" onClick={() => startEdit(p)} aria-label="Edit project" className="h-8 w-8 rounded-xl border border-white/10 grid place-items-center">
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            disabled={!!state.action}
                            onClick={() => confirm(`Delete ${p.projectName}?`) && act(`del-${p._id}`, () => deleteMaintenanceProject(p._id), 'Deleted.')}
                            aria-label="Delete project"
                            className="h-8 w-8 rounded-xl border border-red-400/20 text-red-300 grid place-items-center"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
              {!projects.length && (
                <tr>
                  <td colSpan={canWrite ? 5 : 4} className="p-10 text-center text-slate-500">
                    No maintenance projects added yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
