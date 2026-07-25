import { useEffect, useRef, useState } from 'react';
import { FiCheckCircle, FiSend, FiRefreshCw } from 'react-icons/fi';
import { inputClass } from '@/components/ui/FormField';
import { requestEmailOtp, verifyEmailOtp } from '@/services/contentService';

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const RESEND_COOLDOWN = 30; // seconds

/**
 * Sits under an email field on Quote/Contact forms. Sends a 6-digit
 * code to the typed address, lets the visitor enter it, and reports
 * verification state up via onVerifiedChange - the parent form carries
 * the resulting {otp, token} pair through to submission, where the
 * backend re-checks them (see backend/services/otpService.js).
 */
export default function EmailOtpVerifier({ email, onVerifiedChange }) {
  const [stage, setStage] = useState('idle'); // idle | sending | sent | verifying | verified
  const [code, setCode] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const lastVerifiedEmail = useRef('');

  // If the visitor edits the email after verifying, the old
  // verification no longer applies to the new address.
  useEffect(() => {
    if (stage === 'verified' && email !== lastVerifiedEmail.current) {
      setStage('idle');
      setCode('');
      setToken('');
      onVerifiedChange({ verified: false, otp: '', token: '' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const sendCode = async () => {
    if (!EMAIL_RE.test(email)) {
      setError('Enter a valid email address first');
      return;
    }
    setStage('sending');
    setError('');
    try {
      const res = await requestEmailOtp(email);
      setToken(res.data.token);
      setStage('sent');
      setCooldown(RESEND_COOLDOWN);
    } catch (err) {
      setError(err.message || 'Could not send verification code');
      setStage('idle');
    }
  };

  const verifyCode = async () => {
    if (!code.trim()) {
      setError('Enter the 6-digit code from your email');
      return;
    }
    setStage('verifying');
    setError('');
    try {
      await verifyEmailOtp({ email, otp: code.trim(), token });
      lastVerifiedEmail.current = email;
      setStage('verified');
      onVerifiedChange({ verified: true, otp: code.trim(), token });
    } catch (err) {
      setError(err.message || 'Incorrect or expired code');
      setStage('sent');
    }
  };

  if (stage === 'verified') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-signal-400 mt-1.5">
        <FiCheckCircle size={13} /> Email verified
      </p>
    );
  }

  return (
    <div className="mt-2 flex flex-col gap-2">
      {(stage === 'idle' || stage === 'sending') && (
        <button
          type="button"
          onClick={sendCode}
          disabled={stage === 'sending'}
          className="self-start flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-signal-400/40 text-signal-400 hover:border-signal-400/70 transition-colors disabled:opacity-60"
        >
          <FiSend size={12} /> {stage === 'sending' ? 'Sending code...' : 'Verify Email'}
        </button>
      )}

      {(stage === 'sent' || stage === 'verifying') && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-slate-500">We sent a 6-digit code to {email}. It expires in 15 minutes.</p>
          <div className="flex items-center gap-2">
            <input
              className={`${inputClass} !py-2 w-32 tracking-[0.3em] text-center`}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              inputMode="numeric"
            />
            <button
              type="button"
              onClick={verifyCode}
              disabled={stage === 'verifying'}
              className="btn-primary !py-2 !px-3.5 text-xs disabled:opacity-60"
            >
              {stage === 'verifying' ? 'Verifying...' : 'Verify'}
            </button>
            <button
              type="button"
              onClick={sendCode}
              disabled={cooldown > 0}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300 disabled:opacity-40 transition-colors"
            >
              <FiRefreshCw size={11} /> {cooldown > 0 ? `Resend (${cooldown}s)` : 'Resend'}
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
