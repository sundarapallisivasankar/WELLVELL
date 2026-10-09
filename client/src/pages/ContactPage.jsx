import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiPhone, FiMapPin, FiLinkedin, FiInstagram, FiMessageCircle, FiCheckCircle } from 'react-icons/fi';
import { FaXTwitter } from 'react-icons/fa6';
import SectionHeading from '@/components/ui/SectionHeading';
import FormField, { inputClass } from '@/components/ui/FormField';
import EmailOtpVerifier from '@/components/ui/EmailOtpVerifier';
import Seo from '@/components/seo/Seo';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { submitContactRequest } from '@/services/contentService';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/utils/socialLinks';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '919059343677';
const PHONE_RE = /^\+?\d{7,15}$/;

const initialForm = { name: '', email: '', phone: '', subject: '', message: '' };

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverError, setServerError] = useState('');
  const [emailVerification, setEmailVerification] = useState({ verified: false, otp: '', token: '' });

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address';
    else if (!emailVerification.verified) next.email = 'Please verify your email to continue';
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim().replace(/[\s()-]/g, ''))) next.phone = 'Enter a valid phone number';
    if (!form.message.trim()) next.message = 'Please add a short message';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('submitting');
    setServerError('');
    try {
      await submitContactRequest({
        ...form,
        emailVerificationToken: emailVerification.token,
        emailVerificationOtp: emailVerification.otp,
      });
      setStatus('success');
      setForm(initialForm);
      setEmailVerification({ verified: false, otp: '', token: '' });
    } catch (err) {
      setStatus('error');
      setServerError(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="pt-32 pb-24 section-pad">
      <Seo
        title="Contact Us"
        description="Get in touch with Wellvell to discuss your web app, e-commerce, dashboard, or custom software project. We usually reply within a day or two."
        path="/contact"
      />
      <SectionHeading
        eyebrow="Contact"
        title="Let's talk about your project"
        description="Prefer a form to a quote wizard? Send us a message and we'll reply within a day or two."
      />

      <div className="grid lg:grid-cols-5 gap-8 mt-14 max-w-5xl mx-auto items-start">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="lg:col-span-3 glass-card p-7 sm:p-9"
        >
          {status === 'success' ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center text-center py-10"
            >
              <div className="h-14 w-14 rounded-full bg-signal-600 flex items-center justify-center mb-5">
                <FiCheckCircle size={26} className="text-white" />
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-50 mb-2">Message sent</h3>
              <p className="text-sm text-slate-400 max-w-xs">
                Thanks for reaching out — we'll get back to you soon.
              </p>
              <button onClick={() => setStatus('idle')} className="btn-secondary mt-6">
                Send another message
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <FormField label="Name" required error={errors.name}>
                  <input className={inputClass} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Your name" />
                </FormField>
                <FormField label="Email" required error={errors.email}>
                  <input type="email" className={inputClass} value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" />
                  <EmailOtpVerifier email={form.email} onVerifiedChange={setEmailVerification} />
                </FormField>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <FormField label="Phone" hint="Optional">
                  <input className={inputClass} value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+91 98765 43210" />
                </FormField>
                <FormField label="Subject" hint="Optional">
                  <input className={inputClass} value={form.subject} onChange={(e) => update('subject', e.target.value)} placeholder="What's this about?" />
                </FormField>
              </div>
              <FormField label="Message" required error={errors.message}>
                <textarea
                  className={`${inputClass} min-h-[140px] resize-y`}
                  value={form.message}
                  onChange={(e) => update('message', e.target.value)}
                  placeholder="Tell us a bit about what you need..."
                />
              </FormField>

              {serverError && <p className="text-sm text-red-400">{serverError}</p>}

              <button type="submit" disabled={status === 'submitting'} className="btn-primary justify-center disabled:opacity-60 mt-1">
                {status === 'submitting' ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </motion.div>

        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="lg:col-span-2 flex flex-col gap-5"
        >
          <motion.div variants={fadeUp} className="glass-card p-6 flex flex-col gap-5">
            <ContactRow icon={FiMail} label="Email" value={CONTACT_EMAIL} href={`mailto:${CONTACT_EMAIL}`} />
            <ContactRow icon={FiPhone} label="Phone" value="+91 90593 43677" href="tel:+919059343677" />
            <ContactRow icon={FiMapPin} label="Location" value="Vijayawada, Andhra Pradesh, India" />
            <ContactRow icon={FiMessageCircle} label="WhatsApp" value="Chat with us" href={`https://wa.me/${WHATSAPP_NUMBER}`} external />
          </motion.div>

          <motion.div variants={fadeUp} className="glass-card !p-0 overflow-hidden h-48 relative">
            {/* Google Map placeholder - swap for an embedded iframe once you have a real address & API key */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-void-800/60 text-slate-500">
              <FiMapPin size={22} />
              <span className="text-xs font-mono">Map embed goes here</span>
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="flex items-center gap-3">
            {[
              { icon: FaXTwitter, href: SOCIAL_LINKS.twitter, label: 'Twitter' },
              { icon: FiLinkedin, href: SOCIAL_LINKS.linkedin, label: 'LinkedIn' },
              { icon: FiInstagram, href: SOCIAL_LINKS.instagram, label: 'Instagram' },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="h-10 w-10 flex items-center justify-center rounded-full border border-white/10 text-slate-400 hover:text-trace-300 hover:border-trace-400/40 transition-colors"
              >
                <Icon size={16} />
              </a>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

function ContactRow({ icon: Icon, label, value, href, external }) {
  const content = (
    <div className="flex items-center gap-3.5">
      <div className="h-10 w-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-trace-300 flex-shrink-0">
        <Icon size={16} />
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm text-slate-200">{value}</p>
      </div>
    </div>
  );
  if (!href) return content;
  return (
    <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className="hover:opacity-80 transition-opacity">
      {content}
    </a>
  );
}
