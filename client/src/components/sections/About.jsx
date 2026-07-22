import { motion } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import AnimatedStat from '@/components/ui/AnimatedStat';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { stats } from '@/data/fallbackData';

const VALUES = [
  { title: 'Mission', body: 'Give small teams and growing businesses access to the same engineering quality as a full-size studio.' },
  { title: 'Vision', body: 'Become the technical partner founders and students call first — for software and for hardware.' },
  { title: 'Core Values', body: 'Honest timelines, clean code, and clear communication from the first call to final delivery.' },
];

export default function About() {
  return (
    <section id="about" className="section-pad py-24 lg:py-32">
      <SectionHeading
        eyebrow="About Us"
        title="A small team built for serious engineering work"
        description="We're a team of engineering students who treat every project like a production system — because for our clients, it is one. Software and hardware, under one roof."
      />

      <motion.div
        className="grid sm:grid-cols-3 gap-5 mt-16 max-w-4xl mx-auto"
        variants={staggerContainer(0.12)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        {VALUES.map((v) => (
          <motion.div key={v.title} variants={fadeUp} className="glass-card p-6">
            <h3 className="font-display text-lg font-semibold text-slate-50 mb-2">{v.title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{v.body}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        className="glass-card mt-14 max-w-5xl mx-auto py-10 px-6 sm:px-10 grid grid-cols-2 sm:grid-cols-4 gap-8"
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        {stats.map((s) => (
          <AnimatedStat key={s.label} value={s.value} suffix={s.suffix} label={s.label} />
        ))}
      </motion.div>
    </section>
  );
}
