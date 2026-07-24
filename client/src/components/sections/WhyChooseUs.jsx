import { motion } from 'framer-motion';
import {
  FiDollarSign, FiAward, FiZap, FiUsers, FiTrendingUp, FiCpu, FiMessageSquare, FiLifeBuoy,
} from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import GlassCard from '@/components/ui/GlassCard';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';

const REASONS = [
  { icon: FiDollarSign, title: 'Affordable', body: 'Student-team pricing without cutting corners on quality.' },
  { icon: FiAward, title: 'Quality Work', body: 'Every project is code-reviewed and tested before delivery.' },
  { icon: FiZap, title: 'Fast Delivery', body: 'Focused sprints and clear scope keep timelines short.' },
  { icon: FiUsers, title: 'Professional Team', body: 'Direct access to the people actually building your project.' },
  { icon: FiTrendingUp, title: 'Scalable Solutions', body: 'Architecture that holds up as your product grows.' },
  { icon: FiCpu, title: 'Modern Technologies', body: 'Current, well-supported tools — not outdated tutorials.' },
  { icon: FiMessageSquare, title: 'Transparent Communication', body: 'You always know what stage your project is at.' },
  { icon: FiLifeBuoy, title: 'Continuous Support', body: "Support doesn't end the day we deploy." },
];

export default function WhyChooseUs() {
  return (
    <section className="section-pad py-24 lg:py-32 section-alt">
      <SectionHeading eyebrow="Why Wellvell" title="Reasons teams choose to work with us" />

      <motion.div
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-14 max-w-6xl mx-auto"
        variants={staggerContainer(0.07)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        {REASONS.map(({ icon: Icon, title, body }) => (
          <motion.div key={title} variants={fadeUp}>
            <GlassCard className="h-full">
              <Icon size={20} className="text-trace-300 mb-4" />
              <h3 className="font-display text-base font-semibold text-slate-50 mb-1.5">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{body}</p>
            </GlassCard>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
