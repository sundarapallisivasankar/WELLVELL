import { motion } from 'framer-motion';
import { fadeUp, viewportOnce } from '@/animations/variants';

export default function SectionHeading({ eyebrow, title, description, align = 'center' }) {
  const alignClass = align === 'left' ? 'items-start text-left' : 'items-center text-center';
  return (
    <motion.div
      className={`flex flex-col ${alignClass} gap-4 max-w-2xl ${align === 'center' ? 'mx-auto' : ''}`}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
    >
      {eyebrow && <span className="eyebrow">// {eyebrow}</span>}
      <h2 className="text-3xl sm:text-4xl font-semibold text-slate-50">
        {title}
      </h2>
      {description && (
        <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  );
}
