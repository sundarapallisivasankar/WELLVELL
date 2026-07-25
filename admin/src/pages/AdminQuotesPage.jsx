import AdminLeadInbox from '@/components/admin/AdminLeadInbox';
import { getQuotes, replyToQuote, updateQuote, sendQuoteTemplate } from '@/services/adminService';
import { QUOTE_STATUS } from '@/utils/formOptions';

const columns = [
  { key: 'fullName', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'projectType', label: 'Project Type' },
  { key: 'createdAt', label: 'Received', render: (item) => new Date(item.createdAt).toLocaleDateString() },
];

function renderDetail(quote) {
  return (
    <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
      <Detail label="Full Name" value={quote.fullName} />
      <Detail label="Email" value={quote.email} />
      <Detail label="Phone" value={quote.phone} />
      <Detail label="Organization" value={quote.organization} />
      <Detail label="Project Type" value={quote.projectType} />
      <Detail label="Budget Range" value={quote.budgetRange} />
      <Detail label="Timeline" value={quote.timeline} />
      <Detail label="Reference Website" value={quote.referenceWebsite} />
      <Detail label="Received" value={new Date(quote.createdAt).toLocaleString()} />
      <Detail label="Source IP" value={quote.ipAddress} />
      {quote.expectedFeatures && (
        <div className="sm:col-span-2">
          <p className="text-xs text-slate-500 mb-1">Expected Features</p>
          <p className="text-slate-300">{quote.expectedFeatures}</p>
        </div>
      )}
      {quote.additionalNotes && (
        <div className="sm:col-span-2">
          <p className="text-xs text-slate-500 mb-1">Additional Notes</p>
          <p className="text-slate-300">{quote.additionalNotes}</p>
        </div>
      )}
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

export default function AdminQuotesPage() {
  return (
    <AdminLeadInbox
      title="Quotes"
      fetchFn={getQuotes}
      replyFn={replyToQuote}
      updateStatusFn={updateQuote}
      sendTemplateFn={sendQuoteTemplate}
      statusOptions={QUOTE_STATUS}
      columns={columns}
      renderDetail={renderDetail}
    />
  );
}
