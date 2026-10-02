import { useCallback, useEffect, useState } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import { getApplicationCaptcha } from '@/services/contentService';

export default function ApplicationCaptcha({ onChange }) {
  const [challenge, setChallenge] = useState(null);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setError(''); setAnswer(''); onChange({ token: '', answer: '' });
    try {
      const response = await getApplicationCaptcha();
      setChallenge(response.data ?? response);
    } catch (err) { setError(err.message || 'Unable to load security question.'); }
  }, [onChange]);

  useEffect(() => { refresh(); }, [refresh]);

  const updateAnswer = (value) => {
    setAnswer(value);
    onChange({ token: challenge?.token || '', answer: value });
  };

  return <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
    <div className="flex items-center justify-between gap-4">
      <div><p className="text-xs font-mono uppercase tracking-wide text-slate-500">Security check</p><p className="text-sm text-slate-300 mt-1">What is <strong className="text-slate-100">{challenge?.question || '…'}</strong>?</p></div>
      <button type="button" onClick={refresh} aria-label="Get a new security question" className="h-9 w-9 grid place-items-center rounded-full border border-white/10 text-slate-400 hover:text-trace-300"><FiRefreshCw /></button>
    </div>
    <input className="input-field mt-3" type="number" inputMode="numeric" required aria-label="Security answer" placeholder="Enter the answer" value={answer} onChange={(e) => updateAnswer(e.target.value)} />
    {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
  </div>;
}
