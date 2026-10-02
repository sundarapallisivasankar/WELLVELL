import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import AdminModal from '@/components/admin/AdminModal';
import { RowSkeleton } from '@/components/ui/Skeleton';
import { inputClass } from '@/components/ui/FormField';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { adminCreate, adminUpdate, adminDelete, adminCreateWithFile, adminUpdateWithFile } from '@/services/adminService';
import { getIcon, getIconLabel } from '@/utils/iconMap';

function emptyFormFrom(fields) {
  const form = {};
  fields.forEach((f) => {
    if (f.type === 'checkbox') form[f.key] = false;
    else if (f.type === 'tags') form[f.key] = '';
    else form[f.key] = '';
  });
  return form;
}

function toFormValues(item, fields) {
  const form = {};
  fields.forEach((f) => {
    // nestUnder fields (e.g. socials.github) read from the nested
    // subdocument the API actually returns.
    const value = f.nestUnder ? item[f.nestUnder]?.[f.key] : item[f.key];
    if (f.type === 'tags') form[f.key] = Array.isArray(value) ? value.join(', ') : '';
    else if (f.type === 'checkbox') form[f.key] = !!value;
    else if (f.type === 'file') form[f.key] = null; // never pre-fill a file input
    else form[f.key] = value ?? '';
  });
  return form;
}

/**
 * Generic list + create/edit modal + delete for the simple
 * admin-managed resources (services, technologies, team, testimonials,
 * projects). Each resource page is just this component plus a field
 * config and a table-column config - see pages/admin/Admin*Page.jsx.
 */
export default function AdminResourceManager({
  resource,
  title,
  fields,
  tableColumns,
  fetchFn,
  fileConfig, // { fieldKey, formFieldName } if this resource supports an image upload
  idKey = '_id',
  headerExtra, // optional extra node rendered next to "Add New" (e.g. Team's section toggle)
}) {
  const { canWrite } = useAdminAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(() => emptyFormFrom(fields));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    fetchFn()
      .then((res) => setItems(res?.data ?? res ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [resource]);

  const openCreate = () => {
    setEditingItem(null);
    const form = emptyFormFrom(fields);
    // Default "Display Order" to one past whatever's already there, so
    // a new item naturally goes to the end of the list instead of
    // forcing the admin to go count and type it themselves.
    if (fields.some((f) => f.key === 'order' && f.type === 'number')) {
      const maxOrder = items.reduce((max, item) => Math.max(max, Number(item.order) || 0), 0);
      form.order = String(maxOrder + 1);
    }
    setForm(form);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm(toFormValues(item, fields));
    setError('');
    setModalOpen(true);
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title || item.name || item.clientName || 'this item'}"? This can't be undone.`)) return;
    try {
      await adminDelete(resource, item[idKey]);
      load();
    } catch (err) {
      window.alert(err.message || 'Delete failed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      // Build the payload: tags fields split on commas, checkboxes stay
      // booleans, nestUnder fields (e.g. socials.github) collect into a
      // sub-object, everything else passes through as-is.
      const payload = {};
      fields.forEach((f) => {
        let value;
        if (f.type === 'tags') {
          value = form[f.key]
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        } else if (f.type === 'file') {
          return; // handled separately below via fileConfig
        } else if (f.type === 'number') {
          value = form[f.key] === '' ? undefined : Number(form[f.key]);
        } else {
          value = form[f.key];
        }

        if (f.nestUnder) {
          payload[f.nestUnder] = payload[f.nestUnder] || {};
          payload[f.nestUnder][f.key] = value;
        } else {
          payload[f.key] = value;
        }
      });

      const fileInput = fileConfig ? form[fileConfig.fieldKey] : null;

      if (fileConfig && fileInput instanceof File) {
        const formData = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (value && typeof value === 'object' && !Array.isArray(value)) {
            // Nested subdocuments (e.g. socials) - multipart has no
            // object type, so send as JSON and let
            // middleware/upload.js's parseJsonFields undo this server-side.
            formData.append(key, JSON.stringify(value));
          } else if (Array.isArray(value)) {
            // multer collects repeated same-name fields into an array
            // on req.body automatically - no bracket suffix needed.
            value.forEach((v) => formData.append(key, v));
          } else if (value !== undefined) {
            formData.append(key, value);
          }
        });
        formData.append(fileConfig.formFieldName, fileInput);

        if (editingItem) await adminUpdateWithFile(resource, editingItem[idKey], formData);
        else await adminCreateWithFile(resource, formData);
      } else if (editingItem) {
        await adminUpdate(resource, editingItem[idKey], payload);
      } else {
        await adminCreate(resource, payload);
      }

      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold text-slate-50">{title}</h1>
        <div className="flex items-center gap-2.5">
          {headerExtra}
          {canWrite && (
            <button onClick={openCreate} className="btn-primary !py-2.5 !px-4 text-sm">
              <FiPlus size={16} /> Add New
            </button>
          )}
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="hidden sm:flex items-center gap-4 px-4 py-3 border-b border-white/10 text-xs font-mono uppercase tracking-wide text-slate-500">
          {tableColumns.map((col) => (
            <span key={col.key} className={col.key === tableColumns[0].key ? 'w-1/4' : 'flex-1'}>
              {col.label}
            </span>
          ))}
          {canWrite && <span className="w-20 text-right">Actions</span>}
        </div>

        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} columns={tableColumns.length} />)
        ) : items.length === 0 ? (
          <p className="text-center text-sm text-slate-500 py-10">Nothing here yet.</p>
        ) : (
          items.map((item) => (
            <div
              key={item[idKey]}
              className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3.5 border-b border-white/5 last:border-b-0 text-sm"
            >
              {tableColumns.map((col) => (
                <span
                  key={col.key}
                  className={`text-slate-300 truncate ${col.key === tableColumns[0].key ? 'sm:w-1/4 font-medium text-slate-100' : 'sm:flex-1'}`}
                >
                  {col.render ? col.render(item) : String(item[col.key] ?? '—')}
                </span>
              ))}
              {canWrite && (
                <span className="sm:w-20 flex items-center gap-2 sm:justify-end">
                  <button onClick={() => openEdit(item)} aria-label="Edit" className="text-slate-400 hover:text-trace-300 transition-colors">
                    <FiEdit2 size={15} />
                  </button>
                  <button onClick={() => handleDelete(item)} aria-label="Delete" className="text-slate-400 hover:text-red-400 transition-colors">
                    <FiTrash2 size={15} />
                  </button>
                </span>
              )}
            </div>
          ))
        )}
      </div>

      <AdminModal open={modalOpen} onClose={() => setModalOpen(false)} title={editingItem ? `Edit ${title}` : `Add ${title}`} wide>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {fields.map((f) => (
            <label key={f.key} className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-slate-300">
                {f.label} {f.required && <span className="text-signal-400">*</span>}
              </span>

              {f.type === 'textarea' && (
                <textarea
                  required={f.required}
                  className={`${inputClass} min-h-[90px]`}
                  value={form[f.key]}
                  onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                />
              )}

              {f.type === 'select' && (
                <select
                  required={f.required}
                  className={inputClass}
                  value={form[f.key]}
                  onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
                >
                  <option value="">Select...</option>
                  {f.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}

              {/* Picks from the suggested list via native autocomplete, but
                  typing anything else (e.g. "Mobile Development") is just
                  as valid - the backend stores category as free text. */}
              {f.type === 'combobox' && (
                <>
                  <input
                    list={`${f.key}-options`}
                    required={f.required}
                    className={inputClass}
                    value={form[f.key]}
                    onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
                    placeholder={f.placeholder || 'Select or type a new one...'}
                  />
                  <datalist id={`${f.key}-options`}>
                    {f.options.map((opt) => (
                      <option key={opt} value={opt} />
                    ))}
                  </datalist>
                </>
              )}

              {f.type === 'icon-select' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" aria-label={f.label}>
                  {f.options.map((option) => {
                    const key = typeof option === 'string' ? option : option.key;
                    const label = typeof option === 'string' ? getIconLabel(option) : option.label;
                    const Icon = getIcon(key);
                    const selected = form[f.key] === key;
                    return <button key={key} type="button" role="radio" aria-checked={selected} onClick={() => setForm((state) => ({ ...state, [f.key]: key }))} className={`min-h-24 rounded-xl border p-3 text-left transition-colors ${selected ? 'border-trace-400 bg-trace-400/10 text-trace-300' : 'border-white/10 bg-white/[.025] text-slate-400 hover:border-white/25 hover:text-slate-200'}`}>
                      <Icon size={22} />
                      <span className="block mt-3 text-xs font-medium leading-tight">{label}</span>
                    </button>;
                  })}
                  <input className="sr-only" tabIndex={-1} required={f.required} value={form[f.key]} onChange={() => {}} />
                </div>
              )}

              {f.type === 'checkbox' && (
                <input
                  type="checkbox"
                  className="h-5 w-5 rounded accent-signal-500"
                  checked={!!form[f.key]}
                  onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.checked }))}
                />
              )}

              {f.type === 'file' && (
                <input
                  type="file"
                  accept={f.accept || 'image/*'}
                  className={`${inputClass} py-2`}
                  onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.files?.[0] || null }))}
                />
              )}

              {(f.type === 'text' || f.type === 'tags' || f.type === 'number') && (
                <input
                  type={f.type === 'number' ? 'number' : 'text'}
                  required={f.required}
                  className={inputClass}
                  value={form[f.key]}
                  onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
                  placeholder={f.type === 'tags' ? `${f.placeholder || ''} (comma separated)` : f.placeholder}
                />
              )}

              {f.hint && <span className="text-xs text-slate-500">{f.hint}</span>}
            </label>
          ))}

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button type="submit" disabled={saving} className="btn-primary justify-center disabled:opacity-60 mt-2">
            {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create'}
          </button>
        </form>
      </AdminModal>
    </div>
  );
}
