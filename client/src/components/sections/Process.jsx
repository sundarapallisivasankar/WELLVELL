import { motion } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';

const STEPS = [
  { title: 'Discovery', body: 'A short call to understand the problem, the users, and what success looks like.' },
  { title: 'Requirement Analysis', body: 'We turn the conversation into a concrete feature list and technical scope.' },
  { title: 'Planning', body: 'Timeline, milestones, and tech-stack decisions, agreed before any code is written.' },
  { title: 'UI Design', body: 'Wireframes and a visual design pass you approve before development starts.' },
  { title: 'Development', body: 'Build in focused sprints, with regular check-ins so nothing drifts silently.' },
  { title: 'Testing', body: 'Functional, responsive, and cross-browser testing before anything ships.' },
  { title: 'Deployment', body: 'Production deployment to Vercel, Render, or your infrastructure of choice.' },
  { title: 'Support', body: 'A post-launch support window, plus optional ongoing maintenance.' },
];

export default function Process() {
  return (
    <section id="process" className="section-pad py-24 lg:py-32">
      <SectionHeading
        eyebrow="How We Work"
        title="An eight-step process, every time"
        description="The same sequence for a landing page and a full platform build — it's what keeps timelines honest."
      />

      <motion.ol
        className="mt-16 max-w-3xl mx-auto relative"
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        <div className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-circuit-500/60 via-signal-500/40 to-trace-400/60" />
        {STEPS.map((step, i) => (
          <motion.li key={step.title} variants={fadeUp} className="relative flex gap-6 pb-10 last:pb-0">
            <div className="relative z-10 flex-shrink-0 h-10 w-10 rounded-full bg-void-900 border border-white/15 flex items-center justify-center font-mono text-xs text-trace-300">
              {String(i + 1).padStart(2, '0')}
            </div>
            <div className="pt-1.5">
              <h3 className="font-display text-base font-semibold text-slate-50 mb-1.5">{step.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed max-w-md">{step.body}</p>
            </div>
          </motion.li>
        ))}
      </motion.ol>
    </section>
  );
}
