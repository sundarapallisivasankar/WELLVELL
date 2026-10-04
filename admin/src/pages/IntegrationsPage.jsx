import { useCallback, useEffect, useState } from 'react';
import { FiCopy, FiKey, FiPlus, FiRefreshCw, FiShield, FiSlash } from 'react-icons/fi';
import AdminModal from '@/components/admin/AdminModal';
import { inputClass } from '@/components/ui/FormField';
import { createIntegrationClient, getIntegrationClients, revokeIntegrationClient } from '@/services/adminService';

const SCOPE_OPTIONS = [
  { id: 'summary:read', label: 'Business summary' },
  { id: 'content:read', label: 'Public website content' },
  { id: 'leads:read', label: 'Quote and contact counts/status' },
  { id: 'hiring:read', label: 'Jobs and application counts/status' },
  { id: 'events:read', label: 'Change notifications' },
];
const DEFAULT_SCOPES = SCOPE_OPTIONS.map(({ id }) => id).filter((id) => id !== 'content:read');
const EMPTY_FORM = { name: 'Igris', expiresInDays: 90, scopes: DEFAULT_SCOPES };

const date = (value) => value ? new Date(value).toLocaleString() : 'Never';

export default function IntegrationsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [newKey, setNewKey] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getIntegrationClients();
      setClients(response?.data ?? []);
    } catch (err) {
      setError(err.message || 'Could not load integration keys.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const create = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await createIntegrationClient({ ...form, expiresInDays: Number(form.expiresInDays) });
      const key = response?.data?.key;
      if (!key) throw new Error('The server did not return the new key. Refresh and check the integration list.');
      setNewKey(key);
      setModalOpen(false);
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      setError(err.message || 'Could not create the integration key.');
    } finally {
      setSaving(false);
    }
  };

  const revoke = async (client) => {
    if (!window.confirm(`Revoke ${client.name} (${client.keyPrefix}…)? Igris will immediately lose access.`)) return;
    setError('');
    setMessage('');
    try {
      await revokeIntegrationClient(client._id);
      setMessage(`${client.name} key revoked.`);
      await load();
    } catch (err) {
      setError(err.message || 'Could not revoke the integration key.');
    }
  };

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(newKey);
      setMessage('Key copied. Paste it into AntDeploy as WELLVELL_INTEGRATION_KEY, then close this dialog.');
    } catch {
      setError('Clipboard access failed. Select and copy the key manually.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-50">Integrations</h1>
          <p className="mt-1 text-sm text-slate-400">Manage scoped, read-only API keys for Igris.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn-secondary !py-2.5 !px-3 text-sm" aria-label="Refresh keys"><FiRefreshCw /></button>
          <button onClick={() => { setError(''); setModalOpen(true); }} className="btn-primary !py-2.5 !px-4 text-sm"><FiPlus /> Create key</button>
        </div>
      </div>

      <div className="rounded-2xl border border-trace-400/20 bg-trace-400/[.06] p-4 flex gap-3">
        <FiShield className="mt-0.5 shrink-0 text-trace-300" />
        <div className="text-sm text-slate-300">
          <p className="font-medium text-slate-100">Keep this key on the server</p>
          <p className="mt-1 text-slate-400">Copy it once into AntDeploy’s encrypted <code>WELLVELL_INTEGRATION_KEY</code> secret. Do not put it in the desktop or Android app. Devices sign in to Igris with Firebase instead.</p>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      {message && <p role="status" className="rounded-xl border border-trace-400/20 bg-trace-500/10 p-3 text-sm text-trace-200">{message}</p>}

      <section className="glass-card overflow-hidden">
        <div className="hidden lg:grid grid-cols-[1.2fr_1fr_1.2fr_1.2fr_auto] gap-4 border-b border-white/10 px-4 py-3 text-xs font-mono uppercase tracking-wide text-slate-500">
          <span>Name / prefix</span><span>Scopes</span><span>Created / expires</span><span>Last used</span><span>Action</span>
        </div>
        {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading integration keys…</p>
          : clients.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No integration keys created.</p>
            : clients.map((client) => (
              <article key={client._id} className="grid gap-3 border-b border-white/5 p-4 last:border-0 lg:grid-cols-[1.2fr_1fr_1.2fr_1.2fr_auto] lg:items-center lg:gap-4">
                <div><p className="font-medium text-slate-100">{client.name}</p><p className="font-mono text-xs text-slate-500">{client.keyPrefix}… · {client.isActive ? 'Active' : 'Revoked'}</p></div>
                <div className="flex flex-wrap gap-1">{client.scopes?.map((scope) => <span key={scope} className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-slate-400">{scope}</span>)}</div>
                <div className="text-xs text-slate-400"><p>Created {date(client.createdAt)}</p><p>Expires {date(client.expiresAt)}</p></div>
                <p className="text-xs text-slate-400">{date(client.lastUsedAt)}</p>
                <button disabled={!client.isActive} onClick={() => revoke(client)} className="inline-flex items-center gap-1.5 text-xs text-red-300 hover:text-red-200 disabled:opacity-40"><FiSlash /> Revoke</button>
              </article>
            ))}
      </section>

      <AdminModal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Igris integration key">
        <form onSubmit={create} className="space-y-4">
          <label className="flex flex-col gap-1.5"><span className="text-sm font-medium text-slate-300">Key name</span><input required maxLength={80} className={inputClass} value={form.name} onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))} /></label>
          <label className="flex flex-col gap-1.5"><span className="text-sm font-medium text-slate-300">Expires in days (1–365)</span><input required type="number" min="1" max="365" className={inputClass} value={form.expiresInDays} onChange={(e) => setForm((current) => ({ ...current, expiresInDays: e.target.value }))} /></label>
          <fieldset className="space-y-2"><legend className="mb-2 text-sm font-medium text-slate-300">Read scopes</legend>{SCOPE_OPTIONS.map(({ id, label }) => <label key={id} className="flex items-center gap-2.5 text-sm text-slate-300"><input type="checkbox" className="h-4 w-4 rounded accent-signal-500" checked={form.scopes.includes(id)} onChange={(event) => setForm((current) => ({ ...current, scopes: event.target.checked ? [...current.scopes, id] : current.scopes.filter((scope) => scope !== id) }))} />{label}</label>)}</fieldset>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          <button type="submit" disabled={saving || form.scopes.length === 0} className="btn-primary w-full justify-center disabled:opacity-60"><FiKey />{saving ? 'Creating…' : 'Create read-only key'}</button>
        </form>
      </AdminModal>

      <AdminModal open={!!newKey} onClose={() => setNewKey('')} title="Copy the integration key now">
        <div className="space-y-4">
          <p className="rounded-xl border border-amber-400/20 bg-amber-500/10 p-3 text-sm text-amber-200">This secret is shown only once. Copy it to AntDeploy now; closing this window cannot reveal it again.</p>
          <textarea readOnly rows={3} className={`${inputClass} break-all font-mono text-xs`} value={newKey} onFocus={(e) => e.target.select()} />
          <button onClick={copyKey} className="btn-primary w-full justify-center"><FiCopy /> Copy key</button>
        </div>
      </AdminModal>
    </div>
  );
}
