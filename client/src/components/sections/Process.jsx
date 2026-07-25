import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';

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

/**
 * Each step reveals on its own as it's scrolled to (not all at once via
 * a fast parent stagger), and a vertical line draws itself alongside -
 * tied to how far through the section the user has actually scrolled,
 * so the pacing matches their scroll speed instead of a fixed timer.
 */
export default function Process() {
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 0.75', 'end 0.4'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="process" className="section-pad py-24 lg:py-32">
      <SectionHeading
        eyebrow="How We Work"
        title="An eight-step process, every time"
        description="The same sequence for a landing page and a full platform build — it's what keeps timelines honest."
      />

      <ol ref={listRef} className="mt-16 max-w-3xl mx-auto relative">
        <div className="absolute left-[19px] top-2 bottom-2 w-px bg-white/10" />
        <motion.div
          className="absolute left-[19px] top-2 bottom-2 w-px bg-trace-400 origin-top"
          style={{ scaleY: lineScale }}
        />
        {STEPS.map((step, i) => (
          <motion.li
            key={step.title}
            className="relative flex gap-6 pb-12 last:pb-0"
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-120px 0px -120px 0px' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: (i % 2) * 0.08 }}
          >
            <div className="relative z-10 flex-shrink-0 h-10 w-10 rounded-full bg-void-900 border border-white/15 flex items-center justify-center font-mono text-xs text-trace-300">
              {String(i + 1).padStart(2, '0')}
            </div>
            <div className="pt-1.5">
              <h3 className="font-display text-base font-semibold text-slate-50 mb-1.5">{step.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed max-w-md">{step.body}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
