import AdminLeadInbox from '@/components/admin/AdminLeadInbox';
import { getContacts, replyToContact, updateContact, sendContactTemplate } from '@/services/adminService';
import { CONTACT_STATUS } from '@/utils/formOptions';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'subject', label: 'Subject', render: (item) => item.subject || '—' },
  { key: 'createdAt', label: 'Received', render: (item) => new Date(item.createdAt).toLocaleDateString() },
];

function renderDetail(contact) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
        <Detail label="Name" value={contact.name} />
        <Detail label="Email" value={contact.email} />
        <Detail label="Phone" value={contact.phone} />
        <Detail label="Subject" value={contact.subject} />
        <Detail label="Received" value={new Date(contact.createdAt).toLocaleString()} />
        <Detail label="Source IP" value={contact.ipAddress} />
      </div>
      <div>
        <p className="text-xs text-slate-500 mb-1">Message</p>
        <p className="text-slate-300 whitespace-pre-wrap">{contact.message}</p>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs text-slate-500 mb-0.5">{label}</p>
      <p className="text-slate-300">{value}</p>
    </div>
  );
}

export default function AdminContactPage() {
  return (
    <AdminLeadInbox
      title="Contact Messages"
      fetchFn={getContacts}
      replyFn={replyToContact}
      updateStatusFn={updateContact}
      sendTemplateFn={sendContactTemplate}
      statusOptions={CONTACT_STATUS}
      columns={columns}
      renderDetail={renderDetail}
    />
  );
}
