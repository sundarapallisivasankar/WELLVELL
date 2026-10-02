import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowRight, FiAward, FiCheckCircle, FiClock, FiShield, FiXCircle } from 'react-icons/fi';
import Seo from '@/components/seo/Seo';
import { verifyCertificate } from '@/services/certificateService';

const date = (value) => value ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(value)) : '—';

export default function CertificateVerifyPage() {
  const { code } = useParams();
  const [state, setState] = useState({ loading: true, certificate: null, error: '' });
  useEffect(() => {
    let active = true;
    verifyCertificate(code).then((response) => active && setState({ loading: false, certificate: response.data ?? response, error: '' })).catch((error) => active && setState({ loading: false, certificate: null, error: error.message }));
    return () => { active = false; };
  }, [code]);
  const certificate = state.certificate;
  const valid = certificate?.status === 'valid';
  const revoked = certificate?.status === 'revoked';

  return <div className="relative min-h-[80vh] pt-32 pb-24 section-pad overflow-hidden">
    <Seo title="Verify Certificate" description="Verify the authenticity and current validity of a certificate issued by Wellvell." path={`/certificates/verify/${code}`} noindex />
    <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,rgba(45,212,192,.12),transparent_42%)]" />
    <div className="relative max-w-3xl mx-auto">
      <div className="text-center"><span className="eyebrow"><FiShield /> Credential verification</span><h1 className="text-4xl sm:text-5xl font-semibold mt-5">Wellvell certificate</h1><p className="text-slate-400 mt-4">A secure public record for credentials issued by Wellvell.</p></div>
      {state.loading ? <div className="glass-card mt-12 p-12 text-center"><span className="inline-block h-9 w-9 rounded-full border-2 border-white/10 border-t-trace-400 animate-spin" /><p className="text-sm text-slate-500 mt-4">Checking certificate record…</p></div> : !certificate ? <div className="glass-card mt-12 p-8 sm:p-12 text-center"><FiXCircle className="mx-auto text-4xl text-red-400" /><h2 className="text-2xl font-semibold mt-5">Certificate not verified</h2><p className="text-slate-400 mt-3">{state.error || 'This verification link does not match an issued certificate.'}</p></div> : <article className="glass-card mt-12 overflow-hidden">
        <div className={`p-6 sm:p-8 border-b border-white/10 flex flex-col sm:flex-row sm:items-center gap-5 ${valid ? 'bg-trace-400/[.06]' : revoked ? 'bg-red-400/[.06]' : 'bg-amber-400/[.06]'}`}><span className={`grid place-items-center h-14 w-14 rounded-full ${valid ? 'bg-trace-400/10 text-trace-300' : revoked ? 'bg-red-400/10 text-red-300' : 'bg-amber-400/10 text-amber-300'}`}>{valid ? <FiCheckCircle className="text-2xl" /> : revoked ? <FiXCircle className="text-2xl" /> : <FiClock className="text-2xl" />}</span><div><p className={`text-xs font-mono uppercase tracking-[.18em] ${valid ? 'text-trace-300' : revoked ? 'text-red-300' : 'text-amber-300'}`}>{valid ? 'Verified · currently valid' : revoked ? 'Verified · invalidated by Wellvell' : 'Verified · validity expired'}</p><h2 className="text-2xl sm:text-3xl font-semibold mt-2">{certificate.recipientName}</h2></div></div>
        <div className="p-6 sm:p-8 grid sm:grid-cols-2 gap-x-10 gap-y-7"><Detail label="Certificate number" value={certificate.certificateNumber} mono /><Detail label="Program" value={certificate.programTitle} /><Detail label="Institution" value={certificate.institution || 'Not specified'} /><Detail label="Credential type" value={certificate.type?.replaceAll('-', ' ')} /><Detail label="Issue date" value={date(certificate.issueDate)} /><Detail label="Valid until" value={date(certificate.validUntil)} /></div>
        <div className="px-6 sm:px-8 py-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500"><span className="flex items-center gap-2"><FiAward className="text-trace-400" /> MSME UDYAM-AP-17-0087861</span><a className="inline-flex items-center gap-2 text-trace-300 hover:text-trace-200" href="https://wellvell.tech">wellvell.tech <FiArrowRight /></a></div>
      </article>}
      <div className="text-center mt-8"><Link to="/" className="text-sm text-slate-500 hover:text-trace-300">Return to Wellvell</Link></div>
    </div>
  </div>;
}

function Detail({ label, value, mono }) { return <div><p className="text-xs uppercase tracking-[.14em] text-slate-500">{label}</p><p className={`mt-2 text-slate-200 capitalize ${mono ? 'font-mono text-sm' : ''}`}>{value}</p></div>; }
