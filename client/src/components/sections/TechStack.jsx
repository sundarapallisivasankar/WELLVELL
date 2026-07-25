import { motion } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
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
          className="mt-14 max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3"
          variants={staggerContainer(0.04)}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
        >
          {technologies.map((tech) => (
            <motion.div
              key={tech._id || tech.name}
              variants={fadeUp}
              className="glass-card !p-4 flex items-center justify-center text-center hover:border-trace-400/40 hover:-translate-y-0.5 transition-all duration-300"
            >
              <span className="font-mono text-xs sm:text-sm text-slate-300">{tech.name}</span>
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
