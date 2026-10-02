import { motion } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import AnimatedStat from '@/components/ui/AnimatedStat';
import { Skeleton } from '@/components/ui/Skeleton';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getStats } from '@/services/contentService';
import { fallbackStats } from '@/data/fallbackData';

const VALUES = [
  { title: 'Mission', body: 'Give growing businesses access to the same systems quality as a full-size engineering team.' },
  { title: 'Vision', body: 'Become the technical partner founders call first — at every stage of growth.' },
  { title: 'Core Values', body: 'Honest timelines, clean code, and clear communication from the first call to final delivery.' },
];

export default function About() {
  const { data: liveStats, loading } = useFetchData(getStats, fallbackStats);

  const stats = [
    { label: 'Projects Completed', value: liveStats.projectsCount, suffix: '+' },
    { label: 'Satisfied Clients', value: liveStats.clientsCount, suffix: '+' },
    { label: 'Technologies Used', value: liveStats.technologiesCount, suffix: '+' },
    // Descriptive, not a database metric - always shown as-is.
    { label: 'Support Availability', value: 24, suffix: '/7' },
  ];

  return (
    <section id="about" className="section-pad py-24 lg:py-32">
      <SectionHeading
        eyebrow="About Us"
        title="A small team built for serious systems work"
        description="We're a systems-minded team who treats every project like production infrastructure — because for our clients, it is one. Seamless systems, built to grow with you."
      />

      <motion.div
        className="grid md:grid-cols-3 border-y border-white/10 mt-16 max-w-6xl mx-auto"
        variants={staggerContainer(0.12)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        {VALUES.map((v) => (
          <motion.div key={v.title} variants={fadeUp} className="p-7 lg:p-10 border-b md:border-b-0 md:border-r last:border-0 border-white/10">
            <span className="font-mono text-[10px] text-trace-400 uppercase tracking-[.2em]">Our {v.title}</span>
            <h3 className="font-display text-xl font-semibold text-slate-50 mt-4 mb-3">{v.title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{v.body}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        className="mt-12 max-w-5xl mx-auto py-8 px-4 grid grid-cols-2 sm:grid-cols-4 gap-8"
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <Skeleton className="h-9 w-16" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))
          : stats.map((s) => <AnimatedStat key={s.label} value={s.value} suffix={s.suffix} label={s.label} />)}
      </motion.div>
    </section>
  );
}
