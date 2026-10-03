import { useState } from 'react';
import { FiMessageCircle, FiPlus } from 'react-icons/fi';
import AdminLeadInbox from '@/components/admin/AdminLeadInbox';
import AdminModal from '@/components/admin/AdminModal';
import { inputClass } from '@/components/ui/FormField';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { createManualQuote, getQuotes, replyToQuote, updateQuote, sendQuoteTemplate } from '@/services/adminService';
import { PROJECT_TYPES, QUOTE_STATUS } from '@/utils/formOptions';

const columns = [
  { key: 'fullName', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'leadSource', label: 'Source', render: (item) => (item.leadSource || 'website').replaceAll('-', ' ') },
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
      <Detail label="Lead Source" value={(quote.leadSource || 'website').replaceAll('-', ' ')} />
      <Detail label="Entry Method" value={(quote.entryMethod || 'website-form').replaceAll('-', ' ')} />
      <Detail label="Source Reference" value={quote.sourceReference} />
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
  const { canWrite } = useAdminAuth();
  const [open, setOpen] = useState(false); const [refreshKey, setRefreshKey] = useState(0);
  return (
    <><AdminLeadInbox
      key={refreshKey}
      title="Quotes"
      fetchFn={getQuotes}
      replyFn={replyToQuote}
      updateStatusFn={updateQuote}
      sendTemplateFn={sendQuoteTemplate}
      statusOptions={QUOTE_STATUS}
      columns={columns}
      renderDetail={renderDetail}
      headerAction={canWrite ? <button onClick={() => setOpen(true)} className="btn-primary !w-auto !rounded-xl !py-2.5"><FiPlus/> Add lead</button> : null}
    /><ManualLeadModal open={open} onClose={() => setOpen(false)} onCreated={() => { setOpen(false); setRefreshKey((key) => key + 1); }}/></>
  );
}

const EMPTY = { fullName: '', email: '', phone: '', organization: '', projectType: '', leadSource: 'whatsapp', expectedFeatures: '', additionalNotes: '', referralInput: '', sourceReference: '' };
function ManualLeadModal({ open, onClose, onCreated }) {
  const [form,setForm]=useState(EMPTY); const [state,setState]=useState({busy:false,error:'',duplicate:false});
  const close=()=>{setForm(EMPTY);setState({busy:false,error:'',duplicate:false});onClose();};
  const submit=async(event,allowDuplicate=false)=>{event?.preventDefault();setState({busy:true,error:'',duplicate:false});try{await createManualQuote({...form,allowDuplicate});setForm(EMPTY);setState({busy:false,error:'',duplicate:false});onCreated();}catch(error){setState({busy:false,error:error.message,duplicate:error.message.startsWith('Possible duplicate:')});}};
  return <AdminModal open={open} onClose={close} title="Add client lead" wide><form onSubmit={submit} className="space-y-5"><div className="rounded-2xl border border-white/10 bg-white/[.025] p-4 flex gap-3"><FiMessageCircle className="text-trace-400 mt-0.5"/><div><p className="text-sm font-medium">Manual enquiry</p><p className="text-xs text-slate-500 mt-1">Use this for WhatsApp, calls, email, social media, offline and existing-client enquiries. It enters the same quote and finance workflow as the website form.</p></div></div><div className="grid sm:grid-cols-2 gap-3"><Field label="Client name" required><input required className={inputClass} value={form.fullName} onChange={(e)=>setForm({...form,fullName:e.target.value})}/></Field><Field label="WhatsApp / mobile" required><input required className={inputClass} placeholder="+91…" value={form.phone} onChange={(e)=>setForm({...form,phone:e.target.value})}/></Field><Field label="Email" hint="Optional"><input type="email" className={inputClass} value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})}/></Field><Field label="Organization" hint="Optional"><input className={inputClass} value={form.organization} onChange={(e)=>setForm({...form,organization:e.target.value})}/></Field><Field label="Project type" required><select required className={inputClass} value={form.projectType} onChange={(e)=>setForm({...form,projectType:e.target.value})}><option value="">Select project type</option>{PROJECT_TYPES.map((value)=><option key={value}>{value}</option>)}</select></Field><Field label="Lead source" required><select className={inputClass} value={form.leadSource} onChange={(e)=>setForm({...form,leadSource:e.target.value})}>{['whatsapp','phone','email','instagram','social-media','existing-client','offline','other'].map((value)=><option key={value} value={value}>{value.replaceAll('-',' ')}</option>)}</select></Field><Field label="Ambassador referral" hint="Optional; blank means Independent"><input className={inputClass} placeholder="20260002 or referral code" value={form.referralInput} onChange={(e)=>setForm({...form,referralInput:e.target.value})}/></Field><Field label="Source reference" hint="Optional conversation/ticket reference"><input className={inputClass} value={form.sourceReference} onChange={(e)=>setForm({...form,sourceReference:e.target.value})}/></Field></div><Field label="Project requirements"><textarea rows="4" className={inputClass} value={form.expectedFeatures} onChange={(e)=>setForm({...form,expectedFeatures:e.target.value})}/></Field><Field label="Internal notes"><textarea rows="3" className={inputClass} value={form.additionalNotes} onChange={(e)=>setForm({...form,additionalNotes:e.target.value})}/></Field><div aria-live="polite">{state.error&&<p className={`rounded-xl border p-3 text-sm ${state.duplicate?'border-amber-400/20 bg-amber-500/10 text-amber-200':'border-red-400/20 bg-red-500/10 text-red-300'}`}>{state.error}</p>}</div><div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2"><button type="button" onClick={close} className="btn-secondary !w-auto !rounded-xl">Cancel</button>{state.duplicate&&<button type="button" disabled={state.busy} onClick={()=>submit(null,true)} className="btn-secondary !w-auto !rounded-xl">Create as different project</button>}<button disabled={state.busy} className="btn-primary !w-auto !rounded-xl">{state.busy?'Creating lead…':'Create lead'}</button></div></form></AdminModal>;
}
function Field({ label, hint, required, children }) { return <label className="block"><span className="text-sm text-slate-300">{label}{required&&<span className="text-red-300"> *</span>}</span>{hint&&<span className="text-xs text-slate-600 ml-2">{hint}</span>}<div className="mt-1.5">{children}</div></label>; }
