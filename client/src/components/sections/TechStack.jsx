import { motion } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';

// Static by design: these are the tools the team actually uses day
// to day, not admin-managed content like services/projects are.
const TECHNOLOGIES = [
  'React', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Python', 'TypeScript',
  'Git', 'GitHub', 'Docker', 'AWS', 'Redis', 'GraphQL', 'Stripe',
  'HTML5', 'CSS3', 'Tailwind CSS', 'REST APIs', 'Figma', 'Kubernetes',
];

export default function TechStack() {
  return (
    <section className="section-pad py-24 lg:py-32">
      <SectionHeading eyebrow="Our Toolkit" title="Technologies we work with" />

      <motion.div
        className="mt-14 max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3"
        variants={staggerContainer(0.04)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        {TECHNOLOGIES.map((tech) => (
          <motion.div
            key={tech}
            variants={fadeUp}
            className="glass-card !p-4 flex items-center justify-center text-center hover:border-trace-400/40 hover:-translate-y-0.5 transition-all duration-300"
          >
            <span className="font-mono text-xs sm:text-sm text-slate-300">{tech}</span>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
