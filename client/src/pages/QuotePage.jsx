import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiCheck, FiChevronRight, FiChevronLeft, FiSend, FiCheckCircle } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import FormField, { inputClass } from '@/components/ui/FormField';
import { Skeleton } from '@/components/ui/Skeleton';
import EmailOtpVerifier from '@/components/ui/EmailOtpVerifier';
import Seo from '@/components/seo/Seo';
import { fadeUp } from '@/animations/variants';
import { submitQuoteRequest } from '@/services/contentService';
import { getServices } from '@/services/contentService';
import { useFetchData } from '@/hooks/useFetchData';
import { fallbackServices } from '@/data/fallbackData';
import { PROJECT_TYPES, BUDGET_RANGES, TIMELINES } from '@/utils/formOptions';

const STEP_LABELS = ['Contact', 'Project', 'Budget', 'Review'];
const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;
const PHONE_RE = /^\+?\d{7,15}$/;

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  organization: '',
  projectType: '',
  serviceIds: [],
  serviceNames: [],
  expectedFeatures: '',
  budgetRange: '',
  timeline: '',
  referenceWebsite: '',
  additionalNotes: '',
  referralInput: '',
};

export default function QuotePage() {
  const { data: services, loading: servicesLoading } = useFetchData(getServices, fallbackServices);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => ({ ...initialForm, referralInput: new URLSearchParams(window.location.search).get('ref') || '' }));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [serverError, setServerError] = useState('');
  const [emailVerification, setEmailVerification] = useState({ verified: false, otp: '', token: '' });

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const toggleService = (service) => {
    setForm((f) => {
      const has = f.serviceIds.includes(service._id);
      return {
        ...f,
        serviceIds: has ? f.serviceIds.filter((id) => id !== service._id) : [...f.serviceIds, service._id],
        serviceNames: has
          ? f.serviceNames.filter((n) => n !== service.title)
          : [...f.serviceNames, service.title],
      };
    });
  };

  const validateStep = (s) => {
    const next = {};
    if (s === 0) {
      if (!form.fullName.trim()) next.fullName = 'Full name is required';
      if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address';
      else if (!emailVerification.verified) next.email = 'Please verify your email to continue';
      if (!form.phone.trim()) next.phone = 'Phone number is required';
      else if (!PHONE_RE.test(form.phone.replace(/[\s()-]/g, ''))) next.phone = 'Enter a valid phone number';
    }
    if (s === 1) {
      if (!form.projectType) next.projectType = 'Choose the closest project type';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const goNext = () => {
    if (validateStep(step)) setStep((s) => Math.min(s + 1, STEP_LABELS.length - 1));
  };
  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = async () => {
    if (!validateStep(0) || !validateStep(1)) {
      setStep(0);
      return;
    }
    setStatus('submitting');
    setServerError('');

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      organization: form.organization.trim() || undefined,
      projectType: form.projectType,
      serviceRequired: form.serviceIds.filter((id) => OBJECT_ID_RE.test(id)),
      expectedFeatures:
        form.expectedFeatures.trim() +
        (form.serviceNames.length ? `\n\nInterested services: ${form.serviceNames.join(', ')}` : ''),
      budgetRange: form.budgetRange || undefined,
      timeline: form.timeline || undefined,
      referenceWebsite: form.referenceWebsite.trim() || undefined,
      additionalNotes: form.additionalNotes.trim() || undefined,
      referralInput: form.referralInput.trim() || undefined,
      emailVerificationToken: emailVerification.token,
      emailVerificationOtp: emailVerification.otp,
    };

    try {
      await submitQuoteRequest(payload);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setServerError(err.message || 'Something went wrong. Please try again.');
    }
  };

  if (status === 'success') {
    return (
      <div className="pt-32 pb-24 section-pad min-h-[70vh] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="glass-card max-w-md w-full p-10 text-center flex flex-col items-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 200, damping: 14 }}
            className="h-16 w-16 rounded-full bg-signal-600 flex items-center justify-center mb-6"
          >
            <FiCheckCircle size={30} className="text-white" />
          </motion.div>
          <h2 className="font-display text-2xl font-semibold text-slate-50 mb-3">Request received</h2>
          <p className="text-sm text-slate-400 leading-relaxed mb-8">
            Thanks, {form.fullName.split(' ')[0]}. We've logged your project details and will get back to you
            within 1-2 business days with a quote.
          </p>
          <Link to="/" className="btn-primary">Back to Home</Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 section-pad">
      <Seo
        title="Get a Free Quote"
        description="Tell us about your project and get a free, no-obligation quote from Wellvell within 1-2 business days."
        path="/quote"
      />
      <SectionHeading
        eyebrow="Free Quote"
        title="Tell us about your project"
        description="A few quick steps - the more detail you give us, the more accurate the quote."
      />

      <div className="max-w-2xl mx-auto mt-12">
        {/* Step indicator */}
        <div className="flex items-center justify-between mb-10">
          {STEP_LABELS.map((label, i) => (
            <div key={label} className="flex-1 flex items-center">
              <div className="flex flex-col items-center gap-2 flex-shrink-0">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-mono border transition-colors ${
                    i < step
                      ? 'bg-trace-400/20 border-trace-400 text-trace-300'
                      : i === step
                      ? 'bg-signal-600 border-transparent text-white'
                      : 'border-white/15 text-slate-500'
                  }`}
                >
                  {i < step ? <FiCheck size={14} /> : i + 1}
                </div>
                <span className={`text-[11px] font-mono uppercase tracking-wide ${i === step ? 'text-slate-200' : 'text-slate-600'}`}>
                  {label}
                </span>
              </div>
              {i < STEP_LABELS.length - 1 && (
                <div className={`h-px flex-1 mx-2 ${i < step ? 'bg-trace-400/60' : 'bg-white/10'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="glass-card p-7 sm:p-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}
              className="flex flex-col gap-5"
            >
              {step === 0 && (
                <>
                  <FormField label="Full Name" required error={errors.fullName}>
                    <input className={inputClass} value={form.fullName} onChange={(e) => update('fullName', e.target.value)} placeholder="Jane Doe" />
                  </FormField>
                  <FormField label="Email" required error={errors.email}>
                    <input type="email" className={inputClass} value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="jane@company.com" />
                    <EmailOtpVerifier email={form.email} onVerifiedChange={setEmailVerification} />
                  </FormField>
                  <FormField label="Phone" required error={errors.phone}>
                    <input className={inputClass} value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+91 98765 43210" />
                  </FormField>
                  <FormField label="Organization" hint="Optional - leave blank if this is a personal project">
                    <input className={inputClass} value={form.organization} onChange={(e) => update('organization', e.target.value)} placeholder="Company or college name" />
                  </FormField>
                </>
              )}

              {step === 1 && (
                <>
                  <FormField label="Project Type" required error={errors.projectType}>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {PROJECT_TYPES.map((type) => (
                        <button
                          type="button"
                          key={type}
                          onClick={() => update('projectType', type)}
                          className={`text-left text-sm px-4 py-2.5 rounded-xl border transition-colors ${
                            form.projectType === type
                              ? 'bg-circuit-500/15 border-circuit-400/60 text-trace-300'
                              : 'border-white/10 text-slate-400 hover:border-white/20'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </FormField>

                  <FormField label="Services Needed" hint="Select any that apply">
                    <div className="flex flex-wrap gap-2">
                      {servicesLoading &&
                        Array.from({ length: 6 }).map((_, i) => (
                          <Skeleton key={i} className="h-8 w-24 rounded-full" />
                        ))}
                      {!servicesLoading && services.map((service) => (
                        <button
                          type="button"
                          key={service._id}
                          onClick={() => toggleService(service)}
                          className={`text-xs px-3 py-2 rounded-full border transition-colors ${
                            form.serviceIds.includes(service._id)
                              ? 'bg-signal-500/15 border-signal-400/50 text-signal-300'
                              : 'border-white/10 text-slate-500 hover:border-white/20'
                          }`}
                        >
                          {service.title}
                        </button>
                      ))}
                    </div>
                  </FormField>

                  <FormField label="Expected Features" hint="What should this project be able to do?">
                    <textarea
                      className={`${inputClass} min-h-[100px] resize-y`}
                      value={form.expectedFeatures}
                      onChange={(e) => update('expectedFeatures', e.target.value)}
                      placeholder="e.g. user login, payment integration, admin dashboard..."
                    />
                  </FormField>
                </>
              )}

              {step === 2 && (
                <>
                  <FormField label="Budget Range">
                    <div className="grid sm:grid-cols-2 gap-2">
                      {BUDGET_RANGES.map((range) => (
                        <button
                          type="button"
                          key={range}
                          onClick={() => update('budgetRange', range)}
                          className={`text-left text-sm px-4 py-2.5 rounded-xl border transition-colors ${
                            form.budgetRange === range
                              ? 'bg-circuit-500/15 border-circuit-400/60 text-trace-300'
                              : 'border-white/10 text-slate-400 hover:border-white/20'
                          }`}
                        >
                          {range}
                        </button>
                      ))}
                    </div>
                  </FormField>

                  <FormField label="Timeline">
                    <div className="flex flex-wrap gap-2">
                      {TIMELINES.map((t) => (
                        <button
                          type="button"
                          key={t}
                          onClick={() => update('timeline', t)}
                          className={`text-xs px-3.5 py-2 rounded-full border transition-colors ${
                            form.timeline === t
                              ? 'bg-signal-500/15 border-signal-400/50 text-signal-300'
                              : 'border-white/10 text-slate-500 hover:border-white/20'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </FormField>

                  <FormField label="Reference Website" hint="A site whose style or functionality you like (optional)">
                    <input className={inputClass} value={form.referenceWebsite} onChange={(e) => update('referenceWebsite', e.target.value)} placeholder="https://example.com" />
                  </FormField>
                </>
              )}

              {step === 3 && (
                <>
                  <FormField label="Referral ID" hint="Optional — enter the ambassador code or use their personal referral link">
                    <input className={inputClass} value={form.referralInput} onChange={(e) => update('referralInput', e.target.value)} placeholder="20260002 or WV-A7K2P" />
                  </FormField>
                  <FormField label="Additional Notes" hint="Anything else we should know? (optional)">
                    <textarea
                      className={`${inputClass} min-h-[90px] resize-y`}
                      value={form.additionalNotes}
                      onChange={(e) => update('additionalNotes', e.target.value)}
                      placeholder="Deadlines, inspiration, constraints..."
                    />
                  </FormField>

                  <div className="rounded-xl border border-white/10 p-5 flex flex-col gap-2 text-sm">
                    <SummaryRow label="Name" value={form.fullName} />
                    <SummaryRow label="Email" value={form.email} />
                    <SummaryRow label="Project Type" value={form.projectType} />
                    <SummaryRow label="Services" value={form.serviceNames.join(', ') || '—'} />
                    <SummaryRow label="Budget" value={form.budgetRange || '—'} />
                    <SummaryRow label="Timeline" value={form.timeline || '—'} />
                    <SummaryRow label="Referral" value={form.referralInput || 'Independent'} />
                  </div>

                  {serverError && <p className="text-sm text-red-400">{serverError}</p>}
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={goBack}
              disabled={step === 0}
              className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200 disabled:opacity-0 transition-opacity"
            >
              <FiChevronLeft size={15} /> Back
            </button>

            {step < STEP_LABELS.length - 1 ? (
              <button type="button" onClick={goNext} className="btn-primary !py-2.5">
                Continue <FiChevronRight size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={status === 'submitting'}
                className="btn-primary !py-2.5 disabled:opacity-60"
              >
                {status === 'submitting' ? 'Sending...' : 'Submit Request'} <FiSend size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-500">{label}</span>
      <span className="text-slate-200 text-right">{value}</span>
    </div>
  );
}
