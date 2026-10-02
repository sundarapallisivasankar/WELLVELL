import { useEffect, useState } from 'react';
import { FiEyeOff, FiEye } from 'react-icons/fi';
import AdminResourceManager from '@/components/admin/AdminResourceManager';
import { getTeamMembers } from '@/services/contentService';
import { getSiteSettings, updateSiteSettings } from '@/services/adminService';
import { useAdminAuth } from '@/context/AdminAuthContext';

const fields = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'role', label: 'Role', type: 'text', required: true },
  { key: 'bio', label: 'Bio', type: 'textarea' },
  { key: 'photoUrl', label: 'Photo', type: 'file', hint: 'Leave blank to keep the current photo when editing' },
  { key: 'skills', label: 'Skills', type: 'tags', placeholder: 'React, Node.js, MongoDB' },
  { key: 'github', label: 'GitHub URL', type: 'text', nestUnder: 'socials' },
  { key: 'linkedin', label: 'LinkedIn URL', type: 'text', nestUnder: 'socials' },
  { key: 'email', label: 'Contact Email', type: 'text', nestUnder: 'socials' },
  { key: 'portfolio', label: 'Portfolio URL', type: 'text', nestUnder: 'socials' },
  { key: 'order', label: 'Display Order', type: 'number' },
];

const tableColumns = [
  { key: 'name', label: 'Team member', render: (item) => <span className="inline-flex min-w-0 items-center gap-3">{item.photoUrl ? <img src={item.photoUrl} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover border border-white/10 bg-white/5" /> : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-xs text-trace-300">{item.name?.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</span>}<span className="min-w-0"><strong className="block truncate">{item.name}</strong><small className="block truncate text-slate-500">{item.bio || 'No bio added'}</small></span></span> },
  { key: 'role', label: 'Role' },
  { key: 'skills', label: 'Skills', render: (item) => item.skills?.length ? item.skills.join(' · ') : '—' },
  { key: 'socials', label: 'Contact', render: (item) => [item.socials?.email, item.socials?.linkedin ? 'LinkedIn' : '', item.socials?.github ? 'GitHub' : '', item.socials?.portfolio ? 'Portfolio' : ''].filter(Boolean).join(' · ') || '—' },
  { key: 'order', label: 'Order' },
];

function TeamSectionToggle() {
  const { canWrite } = useAdminAuth();
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSiteSettings()
      .then((res) => setEnabled(res?.data?.teamSectionEnabled ?? true))
      .finally(() => setLoading(false));
  }, []);

  const toggle = async () => {
    setSaving(true);
    try {
      const res = await updateSiteSettings({ teamSectionEnabled: !enabled });
      setEnabled(res?.data?.teamSectionEnabled ?? !enabled);
    } catch (err) {
      window.alert(err.message || 'Failed to update setting');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !canWrite) return null;

  return (
    <button
      onClick={toggle}
      disabled={saving}
      className={`flex items-center gap-1.5 text-sm px-4 py-2.5 rounded-full border transition-colors disabled:opacity-60 ${
        enabled
          ? 'border-white/15 text-slate-300 hover:border-red-400/40 hover:text-red-400'
          : 'border-amber-400/40 text-amber-400 bg-amber-500/10'
      }`}
    >
      {enabled ? <FiEyeOff size={14} /> : <FiEye size={14} />}
      {enabled ? 'Disable Section' : 'Section Disabled — Enable'}
    </button>
  );
}

export default function AdminTeamPage() {
  return (
    <AdminResourceManager
      resource="team"
      title="Team"
      fields={fields}
      tableColumns={tableColumns}
      fetchFn={getTeamMembers}
      fileConfig={{ fieldKey: 'photoUrl', formFieldName: 'photo' }}
      headerExtra={<TeamSectionToggle />}
    />
  );
}
