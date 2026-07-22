import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CircuitBackground from '@/components/ui/CircuitBackground';

const TAGLINES = ['Engineering Ideas Into Reality'];

/**
 * One-time cinematic loader shown on first visit per browser session:
 * logo glows/zooms/rotates in over the circuit-trace background, then
 * the wordmark and tagline resolve, then the whole thing dissolves
 * into the homepage. Skipped entirely for reduced-motion users.
 */
export default function IntroAnimation({ onComplete }) {
  const [stage, setStage] = useState(0);
  const prefersReducedMotion = typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (prefersReducedMotion) {
      onComplete();
      return;
    }
    const timers = [
      setTimeout(() => setStage(1), 1000), // wordmark appears
      setTimeout(() => setStage(2), 1900), // tagline appears
      setTimeout(() => setStage(3), 3100), // begin exit
      setTimeout(() => onComplete(), 3700), // unmount
    ];
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {stage < 3 && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-void-950 overflow-hidden"
          exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeInOut' } }}
        >
          <CircuitBackground className="absolute inset-0 w-full h-full opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-void-950 via-transparent to-void-950" />

          <motion.div
            className="relative z-10 h-24 w-24 sm:h-28 sm:w-28"
            initial={{ opacity: 0, scale: 0.6, rotate: -18 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotate: 0,
              filter: [
                'drop-shadow(0 0 0px rgba(139,92,246,0))',
                'drop-shadow(0 0 26px rgba(139,92,246,0.65))',
                'drop-shadow(0 0 14px rgba(34,211,238,0.5))',
              ],
            }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <svg viewBox="0 0 40 40" className="h-full w-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="introGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2F5DFF" />
                  <stop offset="55%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#22D3EE" />
                </linearGradient>
              </defs>
              <path d="M20 2 L35.3 11 V29 L20 38 L4.6 29 V11 Z" stroke="url(#introGrad)" strokeWidth="1.6" fill="none" />
              <circle cx="20" cy="20" r="3.5" fill="url(#introGrad)" />
              <path d="M20 6.5V16.5" stroke="url(#introGrad)" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M31 27L22.5 22" stroke="url(#introGrad)" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M9 27L17.5 22" stroke="url(#introGrad)" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </motion.div>

          <AnimatePresence>
            {stage >= 1 && (
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="relative z-10 mt-6 font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight"
              >
                Nexbuild<span className="text-trace-400">.</span>
              </motion.h1>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {stage >= 2 && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="relative z-10 mt-3 font-mono text-xs sm:text-sm tracking-[0.15em] uppercase text-slate-400"
              >
                {TAGLINES[0]}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
