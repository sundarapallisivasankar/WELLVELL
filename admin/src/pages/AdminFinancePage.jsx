import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiArrowDownLeft, FiArrowUpRight, FiEdit2, FiRefreshCw, FiSearch, FiTrash2 } from 'react-icons/fi';
import { inputClass } from '@/components/ui/FormField';
import { useAdminAuth } from '@/context/AdminAuthContext';
import {
  addFinanceLedgerEntry,
  deleteFinanceLedgerEntry,
  getFinanceLedger,
  getFinanceSummary,
  updateFinanceLedgerEntry,
} from '@/services/adminService';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

const TYPE_OPTIONS = {
  credit: [
    { value: 'direct-income', label: 'Direct Income' },
    { value: 'product-sale', label: 'Product Sale' },
    { value: 'adjustment', label: 'Balance Adjustment (+)' },
  ],
  debit: [
    { value: 'expense', label: 'General Expense' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'product-build', label: 'Product Build / Manufacturing' },
    { value: 'project-cost', label: 'Project Cost' },
    { value: 'developer-payout', label: 'Developer Payout' },
    { value: 'commission-payout', label: 'Commission Payout' },
    { value: 'adjustment', label: 'Balance Adjustment (−)' },
  ],
};

const AUTO_SETTLED_TYPES = new Set(['project-profit', 'project-payment']);
const EMPTY_FORM = {
  direction: 'credit',
  type: 'direct-income',
  amount: '',
  category: '',
  clientName: '',
  projectName: '',
  paymentMethod: '',
  reference: '',
  transactionDate: '',
  description: '',
};

const formatType = (type) => String(type || '').replaceAll('-', ' ');

export default function AdminFinancePage() {
  const { isSuperAdmin } = useAdminAuth();
  const [summary, setSummary] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [filters, setFilters] = useState({ direction: 'all', type: '', search: '' });
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [state, setState] = useState({ loading: true, action: '', error: '', message: '' });

  const load = useCallback(async (quiet = false) => {
    setState((s) => ({ ...s, loading: !quiet, error: '' }));
    try {
      const params = {};
      if (filters.direction !== 'all') params.direction = filters.direction;
      if (filters.type) params.type = filters.type;
      if (filters.search.trim()) params.search = filters.search.trim();

      const [sumRes, ledRes] = await Promise.all([
        getFinanceSummary({ force: true }),
        getFinanceLedger(params, { force: true }),
      ]);
      setSummary(sumRes.data ?? sumRes);
      setLedger(ledRes.data ?? ledRes ?? []);
      setState((s) => ({ ...s, loading: false }));
    } catch (error) {
      setState({ loading: false, action: '', error: error.message, message: '' });
    }
  }, [filters.direction, filters.type, filters.search]);

  useEffect(() => {
    load();
  }, [load]);

  const cards = useMemo(() => {
    const monthNet = (summary?.thisMonthCredits || 0) - (summary?.thisMonthDebits || 0);
    return [
      { label: 'Company balance', value: money.format(summary?.balance || 0), tone: 'text-white' },
      { label: 'Total income', value: money.format(summary?.credits || 0), tone: 'text-emerald-400' },
      { label: 'Total spendings', value: money.format(summary?.debits || 0), tone: 'text-red-400' },
      { label: 'Pending receivables', value: money.format(summary?.pendingReceivables || 0), tone: 'text-amber-300' },
      { label: 'This month net', value: money.format(monthNet), tone: monthNet >= 0 ? 'text-emerald-300' : 'text-red-300' },
    ];
  }, [summary]);

  const runAction = async (name, fn, successMessage) => {
    setState((s) => ({ ...s, action: name, error: '', message: '' }));
    try {
      const res = await fn();
      await load(true);
      setState((s) => ({ ...s, action: '', message: res?.message || successMessage }));
      return true;
    } catch (error) {
      setState((s) => ({ ...s, action: '', error: error.message }));
      return false;
    }
  };

  const handleDirectionChange = (direction) => {
    setForm((prev) => ({
      ...prev,
      direction,
      type: TYPE_OPTIONS[direction][0].value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, amount: Number(form.amount) };
    const ok = await runAction(
      'save',
      () => (editingId ? updateFinanceLedgerEntry(editingId, payload) : addFinanceLedgerEntry(payload)),
      editingId ? 'Ledger entry updated.' : 'Transaction recorded.'
    );
    if (ok) {
      setForm(EMPTY_FORM);
      setEditingId(null);
    }
  };

  const startEdit = (item) => {
    const direction = item.direction === 'credit' ? 'credit' : 'debit';
    setEditingId(item._id);
    setForm({
      direction,
      type: item.type,
      amount: item.amount,
      category: item.category || '',
      clientName: item.clientName || '',
      projectName: item.projectName || '',
      paymentMethod: item.paymentMethod || '',
      reference: item.reference || '',
      transactionDate: item.transactionDate ? new Date(item.transactionDate).toISOString().slice(0, 10) : '',
      description: item.description || '',
    });
  };

  if (state.loading) {
    return (
      <div className="space-y-5">
        <div className="h-10 w-72 rounded-xl bg-white/5 animate-pulse" />
        <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((x) => <div key={x} className="h-28 rounded-2xl bg-white/[.04] animate-pulse" />)}
        </div>
        <div className="h-80 rounded-2xl bg-white/[.04] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-[1500px] mx-auto">
      <header className="flex flex-wrap justify-between gap-4">
        <div>
          <span className="eyebrow">Treasury & cashflow</span>
          <h1 className="text-3xl font-semibold mt-2">Finance & Ledger</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track every income, maintenance, project cost, and product spending in one place.
          </p>
        </div>
        <button disabled={!!state.action} onClick={() => load()} className="btn-secondary !w-auto !rounded-xl">
          <FiRefreshCw /> Refresh
        </button>
      </header>

      <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4 mt-6">
        {cards.map((card) => (
          <div className="glass-card p-5" key={card.label}>
            <p className={`text-2xl font-semibold ${card.tone}`}>{card.value}</p>
            <p className="text-xs text-slate-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div aria-live="polite" className="mt-4">
        {state.error && (
          <p className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">{state.error}</p>
        )}
        {state.message && (
          <p className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">{state.message}</p>
        )}
      </div>

      <div className={`grid ${isSuperAdmin ? 'xl:grid-cols-[380px_1fr]' : ''} gap-5 mt-5`}>
        {isSuperAdmin && (
          <form onSubmit={handleSubmit} className="glass-card p-5 space-y-3 h-fit">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{editingId ? 'Edit transaction' : 'Record transaction'}</h2>
              {editingId && (
                <button
                  type="button"
                  onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'credit', label: 'Income (+)', icon: FiArrowDownLeft, active: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300' },
                { key: 'debit', label: 'Spending (−)', icon: FiArrowUpRight, active: 'bg-red-500/20 border-red-400/40 text-red-300' },
              ].map(({ key, label, icon: Icon, active }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleDirectionChange(key)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-sm font-medium transition-colors ${
                    form.direction === key ? active : 'border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon /> {label}
                </button>
              ))}
            </div>

            <select
              className={inputClass}
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              {TYPE_OPTIONS[form.direction].map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2">
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                className={inputClass}
                placeholder="Amount (₹)"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
              <input
                type="date"
                className={inputClass}
                value={form.transactionDate}
                onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
              />
            </div>

            <input
              className={inputClass}
              placeholder="Category (e.g. Server, Hosting, Sales)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                className={inputClass}
                placeholder="Client (optional)"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              />
              <input
                className={inputClass}
                placeholder="Project / Product"
                value={form.projectName}
                onChange={(e) => setForm({ ...form, projectName: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                className={inputClass}
                placeholder="Method (UPI/Bank)"
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              />
              <input
                className={inputClass}
                placeholder="Ref / Invoice #"
                value={form.reference}
                onChange={(e) => setForm({ ...form, reference: e.target.value })}
              />
            </div>

            <textarea
              required
              rows="3"
              className={inputClass}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <button disabled={!!state.action} className="btn-primary !rounded-xl">
              {state.action === 'save'
                ? 'Saving…'
                : editingId
                  ? 'Save changes'
                  : form.direction === 'credit'
                    ? 'Add income'
                    : 'Add spending'}
            </button>
          </form>
        )}

        <div className="space-y-4">
          <div className="glass-card p-4 flex flex-wrap items-center gap-3">
            <div className="flex gap-1.5">
              {[
                { key: 'all', label: 'All' },
                { key: 'credit', label: 'Income' },
                { key: 'debit', label: 'Spendings' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, direction: opt.key }))}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
                    filters.direction === opt.key
                      ? 'bg-signal-600 text-white border-signal-500'
                      : 'border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 min-w-[200px]">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                className={`${inputClass} !pl-9`}
                placeholder="Search client, project, category, description…"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              />
            </div>
          </div>

          <div className="glass-card overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead className="text-left text-slate-500">
                <tr>
                  <th className="p-4">Date</th>
                  <th>Type</th>
                  <th>Client / Project</th>
                  <th>Description</th>
                  <th className="text-right">Amount</th>
                  {isSuperAdmin && <th className="p-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {ledger.map((item) => {
                  const client = item.clientName || item.clientProject?.clientName || item.referral?.clientSnapshot?.name;
                  const project = item.projectName || item.clientProject?.projectName || item.referral?.referralNumber;
                  const editable = !AUTO_SETTLED_TYPES.has(item.type);
                  return (
                    <tr key={item._id} className="border-t border-white/5">
                      <td className="p-4 whitespace-nowrap text-slate-400">
                        {new Date(item.transactionDate).toLocaleDateString()}
                      </td>
                      <td>
                        <span className="capitalize font-medium">{formatType(item.type)}</span>
                        {item.category && <p className="text-xs text-slate-500">{item.category}</p>}
                      </td>
                      <td>
                        {client || project ? (
                          <div>
                            {client && <p className="font-medium">{client}</p>}
                            {project && <p className="text-xs text-slate-500">{project}</p>}
                          </div>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                      <td>
                        <p>{item.description}</p>
                        {(item.paymentMethod || item.reference) && (
                          <p className="text-xs text-slate-500 mt-0.5">
                            {[item.paymentMethod, item.reference].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </td>
                      <td className={`text-right font-semibold whitespace-nowrap ${item.direction === 'credit' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {item.direction === 'credit' ? '+' : '−'}{money.format(item.amount)}
                      </td>
                      {isSuperAdmin && (
                        <td className="p-4">
                          {editable && (
                            <div className="flex gap-2 justify-end">
                              <button
                                type="button"
                                onClick={() => startEdit(item)}
                                aria-label="Edit transaction"
                                className="h-9 w-9 rounded-xl border border-white/10 grid place-items-center hover:border-white/25"
                              >
                                <FiEdit2 />
                              </button>
                              <button
                                type="button"
                                onClick={() => confirm('Delete this transaction?') && runAction(`del-${item._id}`, () => deleteFinanceLedgerEntry(item._id), 'Transaction deleted.')}
                                aria-label="Delete transaction"
                                className="h-9 w-9 rounded-xl border border-red-400/20 text-red-300 grid place-items-center hover:border-red-400/40"
                              >
                                <FiTrash2 />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
                {!ledger.length && (
                  <tr>
                    <td colSpan={isSuperAdmin ? 6 : 5} className="p-10 text-center text-slate-500">
                      No transactions match your current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
