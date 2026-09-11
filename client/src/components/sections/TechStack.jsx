import { motion } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { fadeUp, viewportOnce } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getTechnologies } from '@/services/contentService';
import { fallbackTechnologies } from '@/data/fallbackData';

export default function TechStack() {
  const { data: technologies, loading } = useFetchData(getTechnologies, fallbackTechnologies);

  return (
    <section className="section-pad py-24 lg:py-32">
      <SectionHeading eyebrow="Our Toolkit" title="Technologies we work with" />

      {loading ? (
        <div className="mt-14 max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {Array.from({ length: 15 }).map((_, i) => (
            <Skeleton key={i} className="h-12 rounded-2xl" />
          ))}
        </div>
      ) : (
        <motion.div
          className="relative mt-14 overflow-hidden"
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
        >
          <motion.div
            className="flex w-max items-center gap-3 pr-3"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 75, repeat: Infinity, ease: 'linear' }}
          >
            {[...technologies, ...technologies].map((tech, index) => (
              <span
                key={`${tech._id || tech.name}-${index}`}
                className="shrink-0 rounded-full border border-white bg-white px-5 py-3 font-mono text-xs font-medium tracking-wide text-void-900 transition-colors duration-300 hover:border-trace-300 hover:text-trace-600"
              >
                {tech.name}
              </span>
            ))}
          </motion.div>
        </motion.div>
      )}
    </section>
  );
}
