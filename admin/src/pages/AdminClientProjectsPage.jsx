import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiCheckCircle, FiClock, FiPlus, FiRefreshCw } from 'react-icons/fi';
import { inputClass } from '@/components/ui/FormField';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { addClientProjectPayment, createClientProject, getClientProjects, updateClientProject } from '@/services/adminService';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const EMPTY_PROJECT = { clientName: '', clientEmail: '', clientPhone: '', projectName: '', category: '', agreedAmount: '', directCosts: '0', developerCost: '0', initialPayment: '', paymentMethod: '', reference: '', notes: '' };
const EMPTY_PAYMENT = { amount: '', method: '', reference: '', paidAt: '', note: '' };
const PAYMENT_BADGE = { unpaid: 'bg-red-500/15 text-red-300 border-red-400/20', partial: 'bg-amber-500/15 text-amber-300 border-amber-400/20', paid: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20' };

export default function AdminClientProjectsPage() {
  const { canWrite } = useAdminAuth();
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [paymentForm, setPaymentForm] = useState(EMPTY_PAYMENT);
  const [filter, setFilter] = useState('all');
  const [state, setState] = useState({ loading: true, action: '', error: '', message: '' });

  const load = useCallback(async (quiet = false) => {
    setState((s) => ({ ...s, loading: !quiet, error: '' }));
    try {
      const res = await getClientProjects(filter !== 'all' ? { paymentStatus: filter } : undefined, { force: true });
      setProjects(res.data ?? res ?? []);
      setState((s) => ({ ...s, loading: false }));
    } catch (error) {
      setState({ loading: false, action: '', error: error.message, message: '' });
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const selected = useMemo(() => projects.find((p) => p._id === selectedId) || null, [projects, selectedId]);

  const stats = useMemo(() => {
    const agreed = projects.reduce((n, p) => n + (p.agreedAmount || 0), 0);
    const paid = projects.reduce((n, p) => n + (p.totalPaid || 0), 0);
    const pending = projects.reduce((n, p) => n + (p.pendingAmount || 0), 0);
    const profit = projects.reduce((n, p) => n + (p.netProfit || 0), 0);
    return [
      { label: 'Client projects', value: projects.length, tone: 'text-white' },
      { label: 'Fixed deal value', value: money.format(agreed), tone: 'text-white' },
      { label: 'Received so far', value: money.format(paid), tone: 'text-emerald-400' },
      { label: 'Pending balance', value: money.format(pending), tone: 'text-amber-300' },
      { label: 'Expected net profit', value: money.format(profit), tone: 'text-trace-300' },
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

  const handleCreate = async (e) => {
    e.preventDefault();
    const ok = await act('create', () => createClientProject({
      ...form,
      agreedAmount: Number(form.agreedAmount),
      directCosts: Number(form.directCosts || 0),
      developerCost: Number(form.developerCost || 0),
      initialPayment: Number(form.initialPayment || 0),
    }), 'Client project created.');
    if (ok) setForm(EMPTY_PROJECT);
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    if (!selected) return;
    const ok = await act('payment', () => addClientProjectPayment(selected._id, {
      ...paymentForm,
      amount: Number(paymentForm.amount),
    }), 'Payment recorded and credited to company balance.');
    if (ok) setPaymentForm(EMPTY_PAYMENT);
  };

  if (state.loading) {
    return <div className="space-y-5"><div className="h-10 w-72 rounded-xl bg-white/5 animate-pulse" /><div className="h-80 rounded-2xl bg-white/[.04] animate-pulse" /></div>;
  }

  return (
    <div className="max-w-[1500px] mx-auto">
      <header className="flex flex-wrap justify-between gap-4">
        <div>
          <span className="eyebrow">Deals & receivables</span>
          <h1 className="text-3xl font-semibold mt-2">Client Projects</h1>
          <p className="text-sm text-slate-500 mt-1">Fix project prices, track costs and profit, and record multiple partial payments.</p>
        </div>
        <button disabled={!!state.action} onClick={() => load()} className="btn-secondary !w-auto !rounded-xl"><FiRefreshCw /> Refresh</button>
      </header>

      <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4 mt-6">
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

      <div className={`grid ${canWrite ? 'xl:grid-cols-[360px_1fr]' : ''} gap-5 mt-5`}>
        {canWrite && (
          <form onSubmit={handleCreate} className="glass-card p-5 space-y-3 h-fit">
            <h2 className="font-semibold">New client project</h2>
            <input required className={inputClass} placeholder="Client name" value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} />
            <input required className={inputClass} placeholder="Project name" value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input className={inputClass} placeholder="Client email" type="email" value={form.clientEmail} onChange={(e) => setForm({ ...form, clientEmail: e.target.value })} />
              <input className={inputClass} placeholder="Phone" value={form.clientPhone} onChange={(e) => setForm({ ...form, clientPhone: e.target.value })} />
            </div>
            <input required type="number" min="0" step="0.01" className={inputClass} placeholder="Fixed project price (₹)" value={form.agreedAmount} onChange={(e) => setForm({ ...form, agreedAmount: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="0" step="0.01" className={inputClass} placeholder="Direct costs (₹)" value={form.directCosts} onChange={(e) => setForm({ ...form, directCosts: e.target.value })} />
              <input type="number" min="0" step="0.01" className={inputClass} placeholder="Developer cost (₹)" value={form.developerCost} onChange={(e) => setForm({ ...form, developerCost: e.target.value })} />
            </div>
            <div className="pt-2 border-t border-white/10 space-y-2">
              <p className="text-xs text-slate-400">Optional initial advance payment</p>
              <input type="number" min="0" step="0.01" className={inputClass} placeholder="Advance paid now (₹)" value={form.initialPayment} onChange={(e) => setForm({ ...form, initialPayment: e.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <input className={inputClass} placeholder="Method (UPI/Bank)" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} />
                <input className={inputClass} placeholder="Reference #" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
              </div>
            </div>
            <button disabled={!!state.action} className="btn-primary !rounded-xl">{state.action === 'create' ? 'Creating…' : 'Create project'}</button>
          </form>
        )}

        <div className="space-y-4">
          <div className="flex gap-2">
            {['all', 'unpaid', 'partial', 'paid'].map((key) => (
              <button key={key} onClick={() => setFilter(key)} className={`rounded-xl border px-3.5 py-2 text-xs capitalize ${filter === key ? 'bg-signal-600 text-white border-signal-500' : 'border-white/10 text-slate-400'}`}>
                {key}
              </button>
            ))}
          </div>

          <div className="glass-card overflow-x-auto">
            <table className="w-full text-sm min-w-[820px]">
              <thead className="text-left text-slate-500">
                <tr><th className="p-4">Project</th><th>Client</th><th>Fixed Price</th><th>Paid</th><th>Pending</th><th>Net Profit</th><th>Status</th><th className="p-4 text-right">Payments</th></tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p._id} className="border-t border-white/5">
                    <td className="p-4"><p className="font-medium">{p.projectName}</p><p className="text-xs font-mono text-slate-500">{p.projectCode}</p></td>
                    <td>{p.clientName}</td>
                    <td className="font-medium">{money.format(p.agreedAmount)}</td>
                    <td className="text-emerald-400 font-medium">{money.format(p.totalPaid)}</td>
                    <td className={`font-semibold ${p.pendingAmount > 0 ? 'text-amber-300' : 'text-slate-500'}`}>{money.format(p.pendingAmount)}</td>
                    <td className="text-trace-300">{money.format(p.netProfit)}</td>
                    <td>
                      <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs capitalize ${PAYMENT_BADGE[p.paymentStatus]}`}>
                        {p.paymentStatus === 'paid' ? <FiCheckCircle /> : <FiClock />} {p.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button type="button" onClick={() => { setSelectedId(selectedId === p._id ? null : p._id); setPaymentForm({ ...EMPTY_PAYMENT, amount: p.pendingAmount > 0 ? String(p.pendingAmount) : '' }); }} className="btn-secondary !w-auto !rounded-xl !py-1.5 !px-3 text-xs">
                        <FiPlus /> {p.payments?.length || 0} {selectedId === p._id ? 'Close' : 'Manage'}
                      </button>
                    </td>
                  </tr>
                ))}
                {!projects.length && <tr><td colSpan={8} className="p-10 text-center text-slate-500">No client projects yet.</td></tr>}
              </tbody>
            </table>
          </div>

          {selected && (
            <div className="glass-card p-5 space-y-4 border border-trace-400/20">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-lg">{selected.projectName} ({selected.projectCode}) — {selected.clientName}</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Fixed: {money.format(selected.agreedAmount)} · Paid: <span className="text-emerald-400">{money.format(selected.totalPaid)}</span> · Pending: <span className="text-amber-300">{money.format(selected.pendingAmount)}</span>
                  </p>
                </div>
                {canWrite && (
                  <select className={`${inputClass} !w-40`} value={selected.projectStatus} onChange={(e) => act('status', () => updateClientProject(selected._id, { projectStatus: e.target.value }), 'Project status updated.')}>
                    <option value="planned">Planned</option>
                    <option value="in-progress">In progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                )}
              </div>

              {canWrite && (
                <form onSubmit={handleAddPayment} className="grid sm:grid-cols-5 gap-2 items-center pt-2 border-t border-white/10">
                  <input required type="number" min="0.01" step="0.01" className={inputClass} placeholder="Amount (₹)" value={paymentForm.amount} onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })} />
                  <input className={inputClass} placeholder="Method (UPI/Bank)" value={paymentForm.method} onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value })} />
                  <input className={inputClass} placeholder="Ref / UTR #" value={paymentForm.reference} onChange={(e) => setPaymentForm({ ...paymentForm, reference: e.target.value })} />
                  <input className={inputClass} placeholder="Note (e.g. 2nd installment)" value={paymentForm.note} onChange={(e) => setPaymentForm({ ...paymentForm, note: e.target.value })} />
                  <button disabled={!!state.action} className="btn-primary !rounded-xl">{state.action === 'payment' ? 'Saving…' : 'Record payment'}</button>
                </form>
              )}

              <div>
                <h4 className="text-xs uppercase text-slate-400 mb-2">Payment History ({selected.payments?.length || 0})</h4>
                {selected.payments?.length ? (
                  <table className="w-full text-xs">
                    <thead className="text-left text-slate-500"><tr><th className="py-2">Date</th><th>Amount</th><th>Method</th><th>Reference</th><th>Note</th></tr></thead>
                    <tbody>
                      {selected.payments.map((pay, idx) => (
                        <tr key={pay._id || idx} className="border-t border-white/5">
                          <td className="py-2 text-slate-400">{new Date(pay.paidAt).toLocaleDateString()}</td>
                          <td className="font-semibold text-emerald-400">+{money.format(pay.amount)}</td>
                          <td>{pay.method || '—'}</td>
                          <td className="font-mono">{pay.reference || '—'}</td>
                          <td className="text-slate-400">{pay.note || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p className="text-xs text-slate-500">No payments recorded yet.</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
