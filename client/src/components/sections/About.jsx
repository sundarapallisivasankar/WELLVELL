import { motion } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import AnimatedStat from '@/components/ui/AnimatedStat';
import ScrollVideo from '@/components/ui/ScrollVideo';
import { Skeleton } from '@/components/ui/Skeleton';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getStats } from '@/services/contentService';
import { fallbackStats } from '@/data/fallbackData';

const ABOUT_VIDEO_SOURCES = [
  { src: '/videos/wellvell-animation.webm', type: 'video/webm' },
  { src: '/videos/wellvell-animation.mp4', type: 'video/mp4' },
];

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

      <ScrollVideo
        sources={ABOUT_VIDEO_SOURCES}
        poster="/videos/wellvell-animation-poster.jpg"
        className="max-w-5xl mx-auto mt-16"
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
