import { useEffect, useState } from 'react';
import { FiMail, FiEdit2, FiSend, FiEye, FiPlus, FiTrash2 } from 'react-icons/fi';
import AdminModal from '@/components/admin/AdminModal';
import FormField, { inputClass } from '@/components/ui/FormField';
import { RowSkeleton } from '@/components/ui/Skeleton';
import { useAdminAuth } from '@/context/AdminAuthContext';
import {
  getEmailTemplates,
  addEmailTemplate,
  updateEmailTemplate,
  deleteEmailTemplate,
  previewEmailTemplate,
  sendTestEmailTemplate,
} from '@/services/adminService';

const STAGE_LABEL = {
  welcome: '1. Sent when a website request comes in',
  payment_details: '2. Sent manually once the project is complete',
  thank_you: '3. Sent manually after payment is received',
};

const EMPTY_FORM = { name: '', description: '', subject: '', heading: '', body: '', ctaLabel: '', ctaUrl: '', placeholders: '' };

export default function AdminEmailTemplatesPage() {
  const { canWrite, user } = useAdminAuth();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [testStatus, setTestStatus] = useState({});

  const load = () => {
    setLoading(true);
    getEmailTemplates()
      .then((res) => setTemplates(res?.data ?? []))
      .catch(() => setTemplates([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openEdit = (template) => {
    setEditing(template);
    setForm({
      name: template.name,
      description: template.description || '',
      subject: template.subject,
      heading: template.heading,
      body: template.body,
      ctaLabel: template.ctaLabel || '',
      ctaUrl: template.ctaUrl || '',
    });
    setError('');
  };

  const openCreate = () => {
    setCreating(true);
    setForm(EMPTY_FORM);
    setError('');
  };

  const closeModal = () => {
    setEditing(null);
    setCreating(false);
    setForm(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (creating) {
        const placeholders = form.placeholders
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean);
        await addEmailTemplate({ ...form, placeholders });
      } else {
        await updateEmailTemplate(editing.key, form);
      }
      closeModal();
      load();
    } catch (err) {
      setError(err.message || 'Failed to save template');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (template) => {
    if (!window.confirm(`Delete "${template.name}"? This cannot be undone.`)) return;
    try {
      await deleteEmailTemplate(template.key);
      load();
    } catch (err) {
      window.alert(err.message || 'Failed to delete template');
    }
  };

  const openPreview = async (template) => {
    try {
      const res = await previewEmailTemplate(template.key);
      setPreview({ key: template.key, html: res?.data?.html || res?.html });
    } catch (err) {
      window.alert(err.message || 'Failed to load preview');
    }
  };

  const handleSendTest = async (template) => {
    setTestStatus((s) => ({ ...s, [template.key]: 'sending' }));
    try {
      await sendTestEmailTemplate(template.key);
      setTestStatus((s) => ({ ...s, [template.key]: 'sent' }));
      setTimeout(() => setTestStatus((s) => ({ ...s, [template.key]: undefined })), 4000);
    } catch (err) {
      window.alert(err.message || 'Failed to send test email');
      setTestStatus((s) => ({ ...s, [template.key]: undefined }));
    }
  };

  const modalOpen = !!editing || creating;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-50">Email Templates</h1>
          <p className="text-sm text-slate-500 mt-1">
            The three lifecycle emails clients receive: request &rarr; welcome, completion &rarr; payment details, delivery &rarr; thank you. Add your own for anything else.
          </p>
        </div>
        {canWrite && (
          <button onClick={openCreate} className="btn-primary text-sm px-4 py-2.5 flex items-center gap-1.5">
            <FiPlus size={15} /> New Template
          </button>
        )}
      </div>

      <div className="glass-card overflow-hidden">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <RowSkeleton key={i} columns={3} />)
        ) : (
          templates.map((template) => (
            <div
              key={template.key}
              className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-4 border-b border-white/5 last:border-b-0"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <FiMail className="text-signal-400 flex-shrink-0" size={16} />
                  <span className="font-medium text-slate-100">{template.name}</span>
                  {!template.isCore && (
                    <span className="text-[10px] font-mono uppercase tracking-wide rounded-full px-2 py-0.5 border border-white/15 text-slate-400">Custom</span>
                  )}
                </div>
                <p className="text-xs font-mono uppercase tracking-wide text-signal-400/80 mt-1">
                  {STAGE_LABEL[template.key] || template.description || 'Custom template'}
                </p>
                <p className="text-sm text-slate-500 mt-1 truncate">{template.subject}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => openPreview(template)}
                  className="text-xs px-3 py-1.5 rounded-full border border-white/15 text-slate-300 hover:border-white/30 hover:text-slate-100 transition-colors flex items-center gap-1.5"
                >
                  <FiEye size={13} /> Preview
                </button>
                <button
                  onClick={() => handleSendTest(template)}
                  disabled={testStatus[template.key] === 'sending'}
                  className="text-xs px-3 py-1.5 rounded-full border border-white/15 text-slate-300 hover:border-white/30 hover:text-slate-100 transition-colors flex items-center gap-1.5 disabled:opacity-60"
                >
                  <FiSend size={13} />
                  {testStatus[template.key] === 'sending' ? 'Sending...' : testStatus[template.key] === 'sent' ? `Sent to ${user?.email}` : 'Send Test'}
                </button>
                {canWrite && (
                  <button onClick={() => openEdit(template)} className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5">
                    <FiEdit2 size={13} /> Edit
                  </button>
                )}
                {canWrite && !template.isCore && (
                  <button
                    onClick={() => handleDelete(template)}
                    aria-label="Delete template"
                    className="text-xs p-1.5 rounded-full border border-white/15 text-slate-400 hover:border-red-400/40 hover:text-red-400 transition-colors"
                  >
                    <FiTrash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
        {!loading && templates.length === 0 && <p className="text-center text-sm text-slate-500 py-10">No templates yet.</p>}
      </div>

      <AdminModal open={modalOpen} onClose={closeModal} title={creating ? 'New Email Template' : editing ? `Edit: ${editing.name}` : ''} wide>
        {form && (
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            {!creating && editing?.placeholders?.length > 0 && (
              <p className="text-xs text-slate-500 -mt-2">
                Available placeholders:{' '}
                {editing.placeholders.map((p) => (
                  <code key={p} className="mx-0.5 text-signal-400 font-mono">{`{{${p}}}`}</code>
                ))}
              </p>
            )}
            <FormField label="Internal Name" required>
              <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </FormField>
            {creating && (
              <FormField label="Description" hint="Shown in the templates list as a reminder of when to use this.">
                <input className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </FormField>
            )}
            <FormField label="Subject Line" required hint="Shown in the recipient's inbox.">
              <input className={inputClass} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            </FormField>
            <FormField label="Email Heading" required>
              <input className={inputClass} value={form.heading} onChange={(e) => setForm({ ...form, heading: e.target.value })} />
            </FormField>
            <FormField label="Body" required hint="Separate paragraphs with a blank line. Use {{token}} for placeholders.">
              <textarea className={`${inputClass} min-h-[160px]`} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
            </FormField>
            {creating && (
              <FormField label="Placeholders" hint="Comma-separated token names, without braces (e.g. clientName, amount).">
                <input className={inputClass} value={form.placeholders} onChange={(e) => setForm({ ...form, placeholders: e.target.value })} />
              </FormField>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField label="Button Label" hint="Leave blank to hide the button.">
                <input className={inputClass} value={form.ctaLabel} onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })} />
              </FormField>
              <FormField label="Button URL">
                <input className={inputClass} value={form.ctaUrl} onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })} />
              </FormField>
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button type="submit" disabled={saving} className="btn-primary justify-center disabled:opacity-60">
              {saving ? 'Saving...' : creating ? 'Create Template' : 'Save Template'}
            </button>
          </form>
        )}
      </AdminModal>

      <AdminModal open={!!preview} onClose={() => setPreview(null)} title="Email Preview (sample data)" wide>
        {preview && (
          <iframe title="Email preview" srcDoc={preview.html} className="w-full h-[70vh] rounded-xl border border-white/10 bg-white" />
        )}
      </AdminModal>
    </div>
  );
}
