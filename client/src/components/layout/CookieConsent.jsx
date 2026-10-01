import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiShield } from 'react-icons/fi';
import { getCookieConsent, setCookieConsent } from '@/utils/cookieConsent';

// Standard "big company" pattern: necessary cookies (session/security)
// stay on regardless, since the site can't function as a lead-gen form
// without them; only analytics tracking is gated behind this choice.
// Shown once per browser until a choice is made, then remembered.
export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(!getCookieConsent());
  }, []);

  const choose = (value) => {
    setCookieConsent(value);
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 z-[60] p-4 sm:p-6"
        >
          <div className="glass-card mx-auto max-w-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-2xl">
            <div className="h-10 w-10 rounded-full bg-signal-600/15 border border-signal-400/30 flex items-center justify-center text-signal-400 flex-shrink-0">
              <FiShield size={18} />
            </div>
            <p className="text-sm text-slate-300 leading-relaxed flex-1">
              We use cookies to run this site and understand how it's used. Necessary cookies are always
              on; analytics cookies only run if you accept them.{' '}
              <Link to="/privacy" className="text-signal-400 hover:text-signal-300 underline underline-offset-2">
          Read our privacy policy
              </Link>
            </p>
            <div className="flex items-center gap-2.5 flex-shrink-0 w-full sm:w-auto">
              <button onClick={() => choose('declined')} className="btn-secondary flex-1 sm:flex-none justify-center !py-2.5 !px-4 text-sm">
                Decline
              </button>
              <button onClick={() => choose('accepted')} className="btn-primary flex-1 sm:flex-none justify-center !py-2.5 !px-4 text-sm">
                Accept All
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
