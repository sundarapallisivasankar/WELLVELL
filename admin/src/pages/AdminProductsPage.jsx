import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiBox, FiDollarSign, FiRefreshCw, FiTool } from 'react-icons/fi';
import { inputClass } from '@/components/ui/FormField';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { addProductBuildCost, createProduct, getProductsOverview, recordProductSale } from '@/services/adminService';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const EMPTY_PRODUCT = { name: '', sku: '', category: '', buildCost: '', unitPrice: '', stock: '', status: 'building', notes: '' };
const EMPTY_BUILD = { amount: '', addStock: '', description: '' };
const EMPTY_SALE = { buyerName: '', quantity: '1', totalAmount: '', method: '', reference: '' };

export default function AdminProductsPage() {
  const { canWrite } = useAdminAuth();
  const [data, setData] = useState({ products: [], recentSales: [] });
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [active, setActive] = useState({ id: null, mode: '' });
  const [buildForm, setBuildForm] = useState(EMPTY_BUILD);
  const [saleForm, setSaleForm] = useState(EMPTY_SALE);
  const [state, setState] = useState({ loading: true, action: '', error: '', message: '' });

  const load = useCallback(async (quiet = false) => {
    setState((s) => ({ ...s, loading: !quiet, error: '' }));
    try {
      const res = await getProductsOverview({ force: true });
      setData(res.data ?? { products: [], recentSales: [] });
      setState((s) => ({ ...s, loading: false }));
    } catch (error) {
      setState({ loading: false, action: '', error: error.message, message: '' });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => {
    const invested = data.products.reduce((n, p) => n + (p.buildCost || 0), 0);
    const revenue = data.products.reduce((n, p) => n + (p.totalRevenue || 0), 0);
    const net = revenue - invested;
    return [
      { label: 'Products', value: data.products.length, tone: 'text-white' },
      { label: 'Total build investment', value: money.format(invested), tone: 'text-red-400' },
      { label: 'Total product sales', value: money.format(revenue), tone: 'text-emerald-400' },
      { label: 'Net product ROI', value: money.format(net), tone: net >= 0 ? 'text-emerald-300' : 'text-amber-300' },
    ];
  }, [data.products]);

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
    const ok = await act('create', () => createProduct({
      ...form,
      buildCost: Number(form.buildCost || 0),
      unitPrice: Number(form.unitPrice || 0),
      stock: Number(form.stock || 0),
    }), 'Product created.');
    if (ok) setForm(EMPTY_PRODUCT);
  };

  const handleBuildCost = async (e) => {
    e.preventDefault();
    const ok = await act('build', () => addProductBuildCost(active.id, {
      amount: Number(buildForm.amount),
      addStock: Number(buildForm.addStock || 0),
      description: buildForm.description,
    }), 'Build cost debited from company balance.');
    if (ok) { setBuildForm(EMPTY_BUILD); setActive({ id: null, mode: '' }); }
  };

  const handleSale = async (e) => {
    e.preventDefault();
    const ok = await act('sale', () => recordProductSale(active.id, {
      ...saleForm,
      quantity: Number(saleForm.quantity || 1),
      totalAmount: Number(saleForm.totalAmount),
    }), 'Sale recorded and credited to company balance.');
    if (ok) { setSaleForm(EMPTY_SALE); setActive({ id: null, mode: '' }); }
  };

  if (state.loading) {
    return <div className="space-y-5"><div className="h-10 w-72 rounded-xl bg-white/5 animate-pulse" /><div className="h-80 rounded-2xl bg-white/[.04] animate-pulse" /></div>;
  }

  return (
    <div className="max-w-[1500px] mx-auto">
      <header className="flex flex-wrap justify-between gap-4">
        <div>
          <span className="eyebrow">Build & sell cycle</span>
          <h1 className="text-3xl font-semibold mt-2">Products & Sales</h1>
          <p className="text-sm text-slate-500 mt-1">Invest company balance to build products, then record sales back into company balance.</p>
        </div>
        <button disabled={!!state.action} onClick={() => load()} className="btn-secondary !w-auto !rounded-xl"><FiRefreshCw /> Refresh</button>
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

      <div className={`grid ${canWrite ? 'xl:grid-cols-[360px_1fr]' : ''} gap-5 mt-5`}>
        {canWrite && (
          <form onSubmit={handleCreate} className="glass-card p-5 space-y-3 h-fit">
            <h2 className="font-semibold">New product</h2>
            <input required className={inputClass} placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input className={inputClass} placeholder="SKU (optional)" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
              <input className={inputClass} placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="0" step="0.01" className={inputClass} placeholder="Initial build cost (₹)" value={form.buildCost} onChange={(e) => setForm({ ...form, buildCost: e.target.value })} />
              <input type="number" min="0" step="0.01" className={inputClass} placeholder="Selling price (₹)" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="0" className={inputClass} placeholder="Initial stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="building">Building</option>
                <option value="ready">Ready to sell</option>
                <option value="discontinued">Discontinued</option>
              </select>
            </div>
            <button disabled={!!state.action} className="btn-primary !rounded-xl">{state.action === 'create' ? 'Creating…' : 'Create product'}</button>
          </form>
        )}

        <div className="space-y-5">
          <div className="glass-card overflow-x-auto">
            <table className="w-full text-sm min-w-[780px]">
              <thead className="text-left text-slate-500">
                <tr><th className="p-4">Product</th><th>Stock / Sold</th><th>Build Cost</th><th>Sales Revenue</th><th>Net ROI</th>{canWrite && <th className="p-4 text-right">Actions</th>}</tr>
              </thead>
              <tbody>
                {data.products.map((p) => {
                  const roi = (p.totalRevenue || 0) - (p.buildCost || 0);
                  return (
                    <tr key={p._id} className="border-t border-white/5">
                      <td className="p-4">
                        <p className="font-medium flex items-center gap-2"><FiBox className="text-trace-300" /> {p.name}</p>
                        <p className="text-xs text-slate-500">{[p.sku, p.category, `Unit ${money.format(p.unitPrice)}`].filter(Boolean).join(' · ')}</p>
                      </td>
                      <td>{p.stock} in stock · <span className="text-slate-400">{p.unitsSold} sold</span></td>
                      <td className="text-red-400">−{money.format(p.buildCost)}</td>
                      <td className="text-emerald-400">+{money.format(p.totalRevenue)}</td>
                      <td className={`font-semibold ${roi >= 0 ? 'text-emerald-300' : 'text-amber-300'}`}>{money.format(roi)}</td>
                      {canWrite && (
                        <td className="p-4">
                          <div className="flex gap-2 justify-end">
                            <button type="button" onClick={() => setActive({ id: p._id, mode: 'build' })} className="btn-secondary !w-auto !rounded-xl !py-1.5 !px-3 text-xs"><FiTool /> Build cost</button>
                            <button type="button" onClick={() => { setActive({ id: p._id, mode: 'sale' }); setSaleForm({ ...EMPTY_SALE, totalAmount: p.unitPrice ? String(p.unitPrice) : '' }); }} className="btn-primary !w-auto !rounded-xl !py-1.5 !px-3 text-xs"><FiDollarSign /> Record sale</button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
                {!data.products.length && <tr><td colSpan={6} className="p-10 text-center text-slate-500">No products yet.</td></tr>}
              </tbody>
            </table>
          </div>

          {active.id && active.mode === 'build' && (
            <form onSubmit={handleBuildCost} className="glass-card p-5 grid sm:grid-cols-4 gap-3 items-center border border-red-400/20">
              <input required type="number" min="0.01" step="0.01" className={inputClass} placeholder="Build cost (₹)" value={buildForm.amount} onChange={(e) => setBuildForm({ ...buildForm, amount: e.target.value })} />
              <input type="number" min="0" className={inputClass} placeholder="Add stock units" value={buildForm.addStock} onChange={(e) => setBuildForm({ ...buildForm, addStock: e.target.value })} />
              <input className={inputClass} placeholder="Notes (parts, labor, etc.)" value={buildForm.description} onChange={(e) => setBuildForm({ ...buildForm, description: e.target.value })} />
              <div className="flex gap-2">
                <button disabled={!!state.action} className="btn-primary !rounded-xl">Debit cost</button>
                <button type="button" onClick={() => setActive({ id: null, mode: '' })} className="btn-secondary !w-auto !rounded-xl">Cancel</button>
              </div>
            </form>
          )}

          {active.id && active.mode === 'sale' && (
            <form onSubmit={handleSale} className="glass-card p-5 grid sm:grid-cols-5 gap-3 items-center border border-emerald-400/20">
              <input required className={inputClass} placeholder="Buyer / Client name" value={saleForm.buyerName} onChange={(e) => setSaleForm({ ...saleForm, buyerName: e.target.value })} />
              <input required type="number" min="1" className={inputClass} placeholder="Qty" value={saleForm.quantity} onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })} />
              <input required type="number" min="0.01" step="0.01" className={inputClass} placeholder="Total amount (₹)" value={saleForm.totalAmount} onChange={(e) => setSaleForm({ ...saleForm, totalAmount: e.target.value })} />
              <input className={inputClass} placeholder="Method (UPI/Bank)" value={saleForm.method} onChange={(e) => setSaleForm({ ...saleForm, method: e.target.value })} />
              <div className="flex gap-2">
                <button disabled={!!state.action} className="btn-primary !rounded-xl">Credit sale</button>
                <button type="button" onClick={() => setActive({ id: null, mode: '' })} className="btn-secondary !w-auto !rounded-xl">Cancel</button>
              </div>
            </form>
          )}

          <div className="glass-card overflow-x-auto">
            <div className="p-4 border-b border-white/5"><h3 className="font-semibold">Recent Product Sales</h3></div>
            <table className="w-full text-sm min-w-[640px]">
              <thead className="text-left text-slate-500"><tr><th className="p-4">Date</th><th>Product</th><th>Buyer</th><th>Qty</th><th>Method</th><th className="p-4 text-right">Amount</th></tr></thead>
              <tbody>
                {data.recentSales.map((s) => (
                  <tr key={s._id} className="border-t border-white/5">
                    <td className="p-4 text-slate-400">{new Date(s.soldAt).toLocaleDateString()}</td>
                    <td className="font-medium">{s.product?.name || 'Product'}</td>
                    <td>{s.buyerName}</td>
                    <td>{s.quantity}</td>
                    <td className="text-slate-400">{s.method || '—'}</td>
                    <td className="p-4 text-right font-semibold text-emerald-400">+{money.format(s.totalAmount)}</td>
                  </tr>
                ))}
                {!data.recentSales.length && <tr><td colSpan={6} className="p-8 text-center text-slate-500">No product sales recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
