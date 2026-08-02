import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import ScrollVideo from '@/components/ui/ScrollVideo';
import { useNavVisibilityProgress } from '@/context/NavVisibilityContext';

const VIDEO_SOURCES = [
  { src: '/videos/why-choose-us.webm', type: 'video/webm' },
  { src: '/videos/why-choose-us.mp4', type: 'video/mp4' },
];
const POSTER = '/videos/why-choose-us-poster.jpg';

// Simple rounded-corner video, no pinning/full-screen - phones don't have
// the vertical scroll room (or the desire) for a scrubbed full-bleed effect.
function MobileVideo() {
  const navProgress = useNavVisibilityProgress();
  useEffect(() => {
    navProgress?.set(0);
  }, [navProgress]);

  return (
    <section className="section-pad py-24">
      <SectionHeading eyebrow="Why Wellvell" title="Reasons teams choose to work with us" />
      <ScrollVideo sources={VIDEO_SOURCES} poster={POSTER} className="max-w-2xl mx-auto mt-12" />
    </section>
  );
}

// Tall scroll runway with a sticky (not fixed) video pinned inside it -
// sticky releases itself the moment the runway is scrolled past, so the
// page keeps scrolling normally and nothing ever blocks the user. Scroll
// progress through that runway drives the video from full-bleed down to a
// rounded, inset frame, then back out as it leaves - and the same progress
// is mirrored into the navbar (see NavVisibilityContext) so it fades out in
// step with the video going full-screen. Desktop/laptop only: phones get
// MobileVideo instead, see below.
function DesktopVideo() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const navProgress = useNavVisibilityProgress();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  const scale = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.82, 1, 1, 0.82]);
  const radius = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [28, 0, 0, 28]);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    navProgress?.set(v);
  });

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (v) => {
      const video = videoRef.current;
      if (!video) return;
      if (v > 0.03 && v < 0.97) video.play?.().catch(() => {});
      else video.pause?.();
    });
    return () => {
      unsubscribe();
      navProgress?.set(0);
    };
  }, [scrollYProgress, navProgress]);

  return (
    <section ref={sectionRef} className="relative h-[240vh]">
      <div className="pt-24 lg:pt-32">
        <SectionHeading eyebrow="Why Wellvell" title="Reasons teams choose to work with us" />
      </div>

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-void-950 flex items-center justify-center">
        <motion.div style={{ scale, borderRadius: radius }} className="relative h-full w-full overflow-hidden">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            poster={POSTER}
            muted
            loop
            playsInline
            preload="metadata"
          >
            {VIDEO_SOURCES.map((src) => (
              <source key={src.src} src={src.src} type={src.type} />
            ))}
          </video>
        </motion.div>
      </div>
    </section>
  );
}

export default function WhyChooseUs() {
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktop ? <DesktopVideo /> : <MobileVideo />;
}
