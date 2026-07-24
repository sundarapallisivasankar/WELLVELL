import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FlowBackground from '@/components/ui/FlowBackground';

const TAGLINE = 'Seamless Systems. Infinite Growth.';

/**
 * One-time cinematic loader shown on first visit per browser session:
 * the Wellvell mark glows/zooms in over the flow-line background,
 * then the wordmark and tagline resolve, then the whole thing
 * dissolves into the homepage. Skipped entirely for reduced-motion
 * users.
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
          <FlowBackground className="absolute inset-0 w-full h-full opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-void-950 via-transparent to-void-950" />

          <motion.div
            className="relative z-10 w-40 sm:w-48"
            initial={{ opacity: 0, scale: 0.7, rotate: -10 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotate: 0,
              filter: [
                'drop-shadow(0 0 0px rgba(45,212,192,0))',
                'drop-shadow(0 0 30px rgba(45,212,192,0.65))',
                'drop-shadow(0 0 16px rgba(45,212,192,0.45))',
              ],
            }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <img src="/logo-mark.png" alt="Wellvell" className="w-full h-auto object-contain" />
          </motion.div>

          <AnimatePresence>
            {stage >= 1 && (
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="relative z-10 mt-6 font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight"
              >
                Wellvell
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
                {TAGLINE}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
