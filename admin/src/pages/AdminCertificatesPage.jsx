import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiAward, FiDownload, FiEye, FiMail, FiSave } from 'react-icons/fi';
import { inputClass } from '@/components/ui/FormField';
import { useAdminAuth } from '@/context/AdminAuthContext';
import {
  createCertificate, getCertificateCandidates, getCertificates, getCertificatePdf,
  getCertificateTemplate, previewCertificate, saveCertificateTemplate, sendCertificateEmail,
} from '@/services/adminService';

const DEFAULT_FORM = {
  type: 'campus-ambassador', name: 'Campus Ambassador Certificate', heading: 'Certificate of Appreciation',
  introText: 'This certificate is proudly presented to',
  achievementText: 'for successfully serving as a Campus Ambassador for {{program}} and demonstrating initiative, professionalism, and meaningful contribution to the Wellvell community.',
  signatoryName: 'Authorized Signatory', signatoryTitle: 'Wellvell', accentColor: '#12968f',
};

const openPdf = (blob) => {
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

export default function AdminCertificatesPage() {
  const { canWrite } = useAdminAuth();
  const [template, setTemplate] = useState(DEFAULT_FORM);
  const [candidates, setCandidates] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [issue, setIssue] = useState({ applicationId: '', programTitle: 'Wellvell Campus Ambassador Program', institution: '', startDate: '', endDate: '', issueDate: new Date().toISOString().slice(0, 10) });
  const [busy, setBusy] = useState(''); const [message, setMessage] = useState(''); const [error, setError] = useState('');

  const loadCertificates = () => getCertificates({ force: true }).then((response) => setCertificates(response.data ?? response ?? []));
  useEffect(() => { getCertificateCandidates().then((response) => setCandidates(response.data ?? response ?? [])); loadCertificates(); }, []);
  useEffect(() => { getCertificateTemplate(template.type).then((response) => setTemplate({ ...DEFAULT_FORM, ...(response.data ?? response), type: template.type })); }, [template.type]);
  const selectedCandidate = useMemo(() => candidates.find((candidate) => candidate._id === issue.applicationId), [candidates, issue.applicationId]);
  const payload = { ...issue, type: template.type, template };
  const run = async (key, action, success) => { setBusy(key); setError(''); setMessage(''); try { await action(); setMessage(success); } catch (err) { setError(err.message); } finally { setBusy(''); } };

  return <div>
    <Link to="/hiring" className="text-xs text-slate-500 inline-flex gap-1 items-center"><FiArrowLeft /> Hiring</Link>
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mt-2 mb-7"><div><span className="eyebrow">Ambassador onboarding</span><h1 className="text-3xl font-semibold mt-2">Certificates</h1><p className="text-sm text-slate-400 mt-2 max-w-2xl">Edit one reusable design, preview each candidate’s PDF, issue it, and send it without leaving the hiring workspace.</p></div><div className="rounded-xl border border-trace-400/20 bg-trace-400/5 px-4 py-3 text-xs text-slate-400"><strong className="text-slate-200">MSME UDYAM</strong><br />UDYAM-AP-17-0087861</div></div>
    {(error || message) && <p className={`mb-5 rounded-xl border p-3 text-sm ${error ? 'border-red-400/20 bg-red-500/10 text-red-300' : 'border-trace-400/20 bg-trace-400/10 text-trace-300'}`}>{error || message}</p>}
    <div className="grid xl:grid-cols-[1.05fr_.95fr] gap-6">
      <section className="glass-card p-6"><div className="flex items-center justify-between gap-4"><div><p className="text-xs font-mono uppercase tracking-wider text-trace-400">Template</p><h2 className="text-xl font-semibold mt-1">Certificate content</h2></div><select className={`${inputClass} !w-auto`} value={template.type} onChange={(event) => setTemplate((value) => ({ ...value, type: event.target.value }))}><option value="campus-ambassador">Campus ambassador</option><option value="internship">Internship — future ready</option></select></div>
        <div className="grid sm:grid-cols-2 gap-4 mt-6"><Field label="Internal template name" value={template.name} onChange={(name) => setTemplate({ ...template, name })} /><Field label="Certificate heading" value={template.heading} onChange={(heading) => setTemplate({ ...template, heading })} /><Field label="Presented-to line" value={template.introText} onChange={(introText) => setTemplate({ ...template, introText })} /><label className="flex flex-col gap-2 text-sm">Accent color<input type="color" className="h-11 w-full rounded-xl bg-transparent border border-white/10 p-1" value={template.accentColor} onChange={(event) => setTemplate({ ...template, accentColor: event.target.value })} /></label></div>
        <label className="block text-sm mt-4">Achievement wording<textarea className={`${inputClass} mt-2 min-h-28`} value={template.achievementText} onChange={(event) => setTemplate({ ...template, achievementText: event.target.value })} /></label><p className="text-xs text-slate-500 mt-2">Available placeholders: {'{{name}}'}, {'{{program}}'}, {'{{institution}}'}, {'{{startDate}}'}, {'{{endDate}}'}, {'{{issueDate}}'}</p>
        <div className="grid sm:grid-cols-2 gap-4 mt-4"><Field label="Signatory name" value={template.signatoryName} onChange={(signatoryName) => setTemplate({ ...template, signatoryName })} /><Field label="Signatory title" value={template.signatoryTitle} onChange={(signatoryTitle) => setTemplate({ ...template, signatoryTitle })} /></div>
        <button disabled={!canWrite || !!busy} className="btn-secondary mt-5" onClick={() => run('save', () => saveCertificateTemplate(template.type, template), 'Certificate template saved.')}><FiSave /> {busy === 'save' ? 'Saving…' : 'Save template'}</button>
      </section>
      <section className="glass-card p-6"><p className="text-xs font-mono uppercase tracking-wider text-trace-400">Issue certificate</p><h2 className="text-xl font-semibold mt-1">Candidate details</h2>
        <label className="block text-sm mt-6">Selected or hired candidate<select className={`${inputClass} mt-2`} value={issue.applicationId} onChange={(event) => { const candidate = candidates.find((item) => item._id === event.target.value); setIssue({ ...issue, applicationId: event.target.value, institution: candidate?.institution || issue.institution }); }}><option value="">Choose candidate…</option>{candidates.map((candidate) => <option key={candidate._id} value={candidate._id}>{candidate.name} — {candidate.jobTitle}</option>)}</select></label>
        {selectedCandidate && <div className="rounded-xl border border-white/10 bg-white/[.025] p-4 mt-4 text-sm"><p className="font-medium">{selectedCandidate.name}</p><p className="text-slate-500 mt-1">{selectedCandidate.email} · {selectedCandidate.status}</p></div>}
        <div className="grid sm:grid-cols-2 gap-4 mt-4"><Field label="Program title" value={issue.programTitle} onChange={(programTitle) => setIssue({ ...issue, programTitle })} /><Field label="College / institution" value={issue.institution} onChange={(institution) => setIssue({ ...issue, institution })} /><DateField label="Start date" value={issue.startDate} onChange={(startDate) => setIssue({ ...issue, startDate })} /><DateField label="End date" value={issue.endDate} onChange={(endDate) => setIssue({ ...issue, endDate })} /><DateField label="Issue date" value={issue.issueDate} onChange={(issueDate) => setIssue({ ...issue, issueDate })} /></div>
        <div className="flex flex-wrap gap-3 mt-6"><button disabled={!issue.applicationId || !canWrite || !!busy} className="btn-secondary" onClick={() => run('preview', async () => openPdf(await previewCertificate(payload)), 'Preview generated in a new tab.')}><FiEye /> {busy === 'preview' ? 'Preparing…' : 'Preview PDF'}</button><button disabled={!issue.applicationId || !canWrite || !!busy} className="btn-primary" onClick={() => run('create', async () => { await createCertificate(payload); await loadCertificates(); }, 'Certificate issued and stored.')}><FiAward /> {busy === 'create' ? 'Issuing…' : 'Issue certificate'}</button></div>
      </section>
    </div>
    <section className="glass-card mt-6 overflow-hidden"><div className="p-5 border-b border-white/10"><h2 className="font-semibold">Issued certificates</h2><p className="text-xs text-slate-500 mt-1">PDF content is snapshotted when issued, so later template edits do not alter old certificates.</p></div>{certificates.length ? certificates.map((certificate) => <div key={certificate._id} className="p-4 border-b last:border-0 border-white/5 flex flex-col md:flex-row md:items-center gap-4"><div className="flex-1"><p className="font-medium">{certificate.recipientName}</p><p className="text-xs text-slate-500 mt-1">{certificate.certificateNumber} · {certificate.programTitle}</p></div><span className={`text-xs ${certificate.sentAt ? 'text-trace-300' : 'text-slate-500'}`}>{certificate.sentAt ? `Sent ${new Date(certificate.sentAt).toLocaleDateString()}` : 'Not sent'}</span><div className="flex gap-2"><button className="btn-secondary !py-2 !px-3" onClick={() => run(`pdf-${certificate._id}`, async () => openPdf(await getCertificatePdf(certificate._id)), 'PDF opened.')}><FiDownload /> PDF</button><button disabled={!canWrite || !!busy} className="btn-primary !py-2 !px-3" onClick={() => run(`send-${certificate._id}`, async () => { await sendCertificateEmail(certificate._id); await loadCertificates(); }, `Certificate emailed to ${certificate.recipientEmail}.`)}><FiMail /> {busy === `send-${certificate._id}` ? 'Sending…' : certificate.sentAt ? 'Send again' : 'Send'}</button></div></div>) : <p className="p-10 text-center text-slate-500">No certificates issued yet.</p>}</section>
  </div>;
}

function Field({ label, value, onChange }) { return <label className="flex flex-col gap-2 text-sm">{label}<input className={inputClass} value={value || ''} onChange={(event) => onChange(event.target.value)} /></label>; }
function DateField({ label, value, onChange }) { return <label className="flex flex-col gap-2 text-sm">{label}<input type="date" className={inputClass} value={value || ''} onChange={(event) => onChange(event.target.value)} /></label>; }
