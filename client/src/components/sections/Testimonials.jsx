import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiStar } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import { useFetchData } from '@/hooks/useFetchData';
import { getTestimonials } from '@/services/contentService';
import { fallbackTestimonials } from '@/data/fallbackData';

export default function Testimonials() {
  const { data: testimonials } = useFetchData(getTestimonials, fallbackTestimonials);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (testimonials.length <= 1) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % testimonials.length), 6000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  if (testimonials.length === 0) return null;
  const current = testimonials[index % testimonials.length];

  const go = (dir) => setIndex((i) => (i + dir + testimonials.length) % testimonials.length);

  return (
    <section id="testimonials" className="section-pad py-24 lg:py-32">
      <SectionHeading eyebrow="Client Words" title="What clients say after we ship" />

      <div className="relative max-w-2xl mx-auto mt-14">
        <div className="glass-card p-8 sm:p-10 min-h-[240px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={current._id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              <div className="flex gap-1 mb-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FiStar key={i} size={14} className={i < current.rating ? 'text-trace-400 fill-trace-400' : 'text-slate-700'} />
                ))}
              </div>
              <p className="text-lg sm:text-xl text-slate-200 leading-relaxed font-display">
                &ldquo;{current.review}&rdquo;
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-gradient-to-br from-circuit-500 to-signal-500 flex items-center justify-center font-mono text-sm text-white font-semibold">
                  {current.clientName.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-100">{current.clientName}</p>
                  <p className="text-xs text-slate-500">
                    {current.role}{current.company ? `, ${current.company}` : ''}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {testimonials.length > 1 && (
          <div className="flex items-center justify-center gap-4 mt-6">
            <button onClick={() => go(-1)} aria-label="Previous testimonial" className="h-9 w-9 rounded-full border border-white/10 flex items-center justify-center text-slate-400 hover:text-trace-300 hover:border-trace-400/40 transition-colors">
              <FiChevronLeft size={16} />
            </button>
            <div className="flex gap-1.5">
              {testimonials.map((t, i) => (
                <button
                  key={t._id}
                  onClick={() => setIndex(i)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${i === index ? 'w-6 bg-trace-400' : 'w-1.5 bg-white/15'}`}
                />
              ))}
            </div>
            <button onClick={() => go(1)} aria-label="Next testimonial" className="h-9 w-9 rounded-full border border-white/10 flex items-center justify-center text-slate-400 hover:text-trace-300 hover:border-trace-400/40 transition-colors">
              <FiChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
