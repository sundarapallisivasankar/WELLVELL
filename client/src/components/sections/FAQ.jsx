import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { useJsonLd } from '@/hooks/useJsonLd';
import { getFAQs } from '@/services/contentService';
import { fallbackFAQs } from '@/data/fallbackData';

export default function FAQ() {
  const { data: faqs } = useFetchData(getFAQs, fallbackFAQs);
  const [openId, setOpenId] = useState(faqs[0]?._id ?? null);

  useJsonLd(
    faqs.length
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }
      : null,
    'faq-page'
  );

  return (
    <section id="faq" className="section-pad py-24 lg:py-32 section-alt">
      <SectionHeading eyebrow="FAQ" title="Common questions" />

      <motion.div
        className="max-w-2xl mx-auto mt-14 flex flex-col gap-3"
        variants={staggerContainer(0.06)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        {faqs.map((item) => {
          const isOpen = openId === item._id;
          return (
            <motion.div key={item._id} variants={fadeUp} className="glass-card !p-0 overflow-hidden">
              <button
                onClick={() => setOpenId(isOpen ? null : item._id)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                aria-expanded={isOpen}
              >
                <span className="font-display text-sm sm:text-base font-medium text-slate-100">{item.question}</span>
                <FiPlus size={16} className={`flex-shrink-0 text-trace-300 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-5 text-sm text-slate-400 leading-relaxed">{item.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
