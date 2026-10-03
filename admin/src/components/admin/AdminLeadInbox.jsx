import { useEffect, useState } from 'react';
import { FiMail, FiCornerUpLeft, FiSend } from 'react-icons/fi';
import AdminModal from '@/components/admin/AdminModal';
import { RowSkeleton } from '@/components/ui/Skeleton';
import { inputClass } from '@/components/ui/FormField';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { getEmailTemplates } from '@/services/adminService';

// Extra fields the admin needs to fill in per-template that aren't
// already on the lead record itself (amount/dueDate/link for the
// payment_details email, project name for both later-stage emails).
const TEMPLATE_EXTRA_FIELDS = {
  welcome: [],
  payment_details: [
    { key: 'projectName', label: 'Project Name' },
    { key: 'amount', label: 'Amount Due' },
    { key: 'dueDate', label: 'Due Date' },
    { key: 'paymentLink', label: 'Payment Link' },
  ],
  thank_you: [{ key: 'projectName', label: 'Project Name' }],
};

const STATUS_COLORS = {
  new: 'bg-signal-500/15 text-signal-300 border-signal-400/30',
  contacted: 'bg-trace-400/15 text-trace-300 border-trace-400/30',
  read: 'bg-trace-400/15 text-trace-300 border-trace-400/30',
  'in-discussion': 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  responded: 'bg-circuit-500/15 text-circuit-300 border-circuit-400/30',
  converted: 'bg-circuit-500/15 text-circuit-300 border-circuit-400/30',
  closed: 'bg-white/10 text-slate-400 border-white/15',
  archived: 'bg-white/10 text-slate-400 border-white/15',
};

/**
 * Shared list + detail/reply panel for both Quotes and Contact
 * messages - the two lead types are similar enough (name, email,
 * status, replies[]) to share this UI, with each page supplying its
 * own detail renderer for the fields that differ.
 */
export default function AdminLeadInbox({ title, fetchFn, replyFn, updateStatusFn, sendTemplateFn, statusOptions, columns, renderDetail, headerAction }) {
  const { canWrite } = useAdminAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const [templates, setTemplates] = useState([]);
  const [templateKey, setTemplateKey] = useState('');
  const [templateExtra, setTemplateExtra] = useState({});
  const [sendingTemplate, setSendingTemplate] = useState(false);
  const [templateStatus, setTemplateStatus] = useState('');

  const load = () => {
    setLoading(true);
    fetchFn(statusFilter ? { status: statusFilter } : undefined)
      .then((res) => setItems(res?.data ?? res ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [statusFilter]);

  useEffect(() => {
    if (!sendTemplateFn) return;
    getEmailTemplates()
      .then((res) => setTemplates(res?.data ?? []))
      .catch(() => setTemplates([]));
  }, [sendTemplateFn]);

  const openDetail = (item) => {
    setSelected(item);
    setReplyMessage('');
    setError('');
    setTemplateKey('');
    setTemplateExtra({});
    setTemplateStatus('');
  };

  const handleSendTemplate = async (e) => {
    e.preventDefault();
    if (!templateKey) return;
    setSendingTemplate(true);
    setTemplateStatus('');
    try {
      await sendTemplateFn(selected._id, templateKey, templateExtra);
      setTemplateStatus('sent');
      load();
    } catch (err) {
      setTemplateStatus(err.message || 'Failed to send email');
    } finally {
      setSendingTemplate(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    setSending(true);
    setError('');
    try {
      await replyFn(selected._id, replyMessage);
      setSelected(null);
      load();
    } catch (err) {
      setError(err.message || 'Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (status) => {
    try {
      await updateStatusFn(selected._id, { status });
      setSelected((s) => ({ ...s, status }));
      load();
    } catch (err) {
      window.alert(err.message || 'Failed to update status');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="font-display text-2xl font-semibold text-slate-50">{title}</h1>
        <div className="flex flex-wrap gap-2">{headerAction}<select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputClass} w-auto`}>
            <option value="">All statuses</option>
            {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="hidden sm:flex items-center gap-4 px-4 py-3 border-b border-white/10 text-xs font-mono uppercase tracking-wide text-slate-500">
          {columns.map((col) => (
            <span key={col.key} className={col.key === columns[0].key ? 'w-1/4' : 'flex-1'}>
              {col.label}
            </span>
          ))}
          <span className="w-24">Status</span>
        </div>

        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} columns={columns.length + 1} />)
        ) : items.length === 0 ? (
          <p className="text-center text-sm text-slate-500 py-10">No messages yet.</p>
        ) : (
          items.map((item) => (
            <button
              key={item._id}
              onClick={() => openDetail(item)}
              className="w-full flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3.5 border-b border-white/5 last:border-b-0 text-sm text-left hover:bg-white/[0.03] transition-colors"
            >
              {columns.map((col) => (
                <span
                  key={col.key}
                  className={`text-slate-300 truncate ${col.key === columns[0].key ? 'sm:w-1/4 font-medium text-slate-100' : 'sm:flex-1'}`}
                >
                  {col.render ? col.render(item) : String(item[col.key] ?? '—')}
                </span>
              ))}
              <span className="sm:w-24">
                <span className={`inline-block text-[10px] font-mono uppercase tracking-wide rounded-full px-2 py-0.5 border ${STATUS_COLORS[item.status] || 'border-white/15 text-slate-400'}`}>
                  {item.status}
                </span>
              </span>
            </button>
          ))
        )}
      </div>

      <AdminModal open={!!selected} onClose={() => setSelected(null)} title={title.slice(0, -1) + ' Detail'} wide>
        {selected && (
          <div className="flex flex-col gap-5">
            {renderDetail(selected)}

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Status:</span>
              {statusOptions.map((s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  disabled={!canWrite}
                  className={`text-[10px] font-mono uppercase tracking-wide rounded-full px-2.5 py-1 border transition-colors disabled:opacity-50 ${
                    selected.status === s ? STATUS_COLORS[s] || 'border-trace-400/40 text-trace-300' : 'border-white/10 text-slate-500 hover:border-white/20'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {sendTemplateFn && canWrite && selected.email && (
              <form onSubmit={handleSendTemplate} className="flex flex-col gap-2 border-t border-white/10 pt-4">
                <span className="text-xs font-mono uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                  <FiSend size={12} /> Send Lifecycle Email
                </span>
                <select
                  value={templateKey}
                  onChange={(e) => {
                    setTemplateKey(e.target.value);
                    setTemplateExtra({});
                  }}
                  className={inputClass}
                >
                  <option value="">Select a template...</option>
                  {templates.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.name}
                    </option>
                  ))}
                </select>
                {templateKey &&
                  (TEMPLATE_EXTRA_FIELDS[templateKey] || []).map((f) => (
                    <input
                      key={f.key}
                      className={inputClass}
                      placeholder={f.label}
                      value={templateExtra[f.key] || ''}
                      onChange={(e) => setTemplateExtra({ ...templateExtra, [f.key]: e.target.value })}
                    />
                  ))}
                {templateStatus === 'sent' && <p className="text-sm text-signal-400">Email sent to {selected.email}.</p>}
                {templateStatus && templateStatus !== 'sent' && <p className="text-sm text-red-400">{templateStatus}</p>}
                <button type="submit" disabled={!templateKey || sendingTemplate} className="btn-primary justify-center disabled:opacity-60">
                  {sendingTemplate ? 'Sending...' : 'Send Email'}
                </button>
                {selected.templateEmailsSent?.length > 0 && (
                  <p className="text-[11px] text-slate-600">
                    Previously sent: {selected.templateEmailsSent.map((t) => t.templateKey).join(', ')}
                  </p>
                )}
              </form>
            )}

            {selected.replies?.length > 0 && (
              <div className="flex flex-col gap-2 border-t border-white/10 pt-4">
                <span className="text-xs font-mono uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                  <FiCornerUpLeft size={12} /> Previous Replies
                </span>
                {selected.replies.map((r, i) => (
                  <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-sm text-slate-300">
                    {r.message}
                    <p className="text-[11px] text-slate-600 mt-1">{new Date(r.sentAt).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}

            {canWrite && selected.email && (
              <form onSubmit={handleReply} className="flex flex-col gap-2 border-t border-white/10 pt-4">
                <span className="text-xs font-mono uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                  <FiMail size={12} /> Reply by Email
                </span>
                <textarea
                  className={`${inputClass} min-h-[100px]`}
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder={`Write a reply to ${selected.email}...`}
                />
                {error && <p className="text-sm text-red-400">{error}</p>}
                <button type="submit" disabled={sending || !replyMessage.trim()} className="btn-primary justify-center disabled:opacity-60">
                  {sending ? 'Sending...' : 'Send Reply'}
                </button>
              </form>
            )}
            {canWrite && !selected.email && <p className="rounded-xl border border-amber-400/20 bg-amber-500/10 p-3 text-sm text-amber-200">This lead has no email address. Add one before using email templates or replies; continue communication through the recorded source meanwhile.</p>}
          </div>
        )}
      </AdminModal>
    </div>
  );
}
