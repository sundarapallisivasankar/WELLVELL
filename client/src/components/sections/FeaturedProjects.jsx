import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowDown, FiArrowUpRight } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import ProjectCard from '@/components/ui/ProjectCard';
import { ProjectCardSkeleton } from '@/components/ui/Skeleton';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getProjects } from '@/services/contentService';
import { fallbackProjects } from '@/data/fallbackData';

/**
 * On desktop, this section pins itself and pans the project cards
 * horizontally as the user scrolls down - a distinct "new world"
 * beat rather than the same vertical fade every other section uses.
 * Smaller screens (where scroll-jacked panning tends to feel janky
 * on touch) get the plain vertical grid instead.
 */
function HorizontalShowcase({ list, loading }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [panDistance, setPanDistance] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      setPanDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [list.length]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -panDistance]);

  return (
    <section ref={sectionRef} id="projects" className="relative h-[240vh] section-alt">
      <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden pt-16">
        <div className="section-pad flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <SectionHeading align="left"
            eyebrow="Featured Work"
            title="Projects we're proud of"
            description="A mix of web platforms, internal tools, and full product builds — filterable in full on the projects page."
          />
          <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="hidden lg:inline-flex items-center gap-2 self-end rounded-full border border-white/10 bg-white/[.04] px-3.5 py-2 text-xs text-slate-400" aria-label="Scroll down to explore projects horizontally">
            <FiArrowDown className="text-trace-300 animate-bounce" aria-hidden="true" /> Scroll to explore
          </motion.div>
        </div>

        <motion.div ref={trackRef} style={{ x }} className="flex gap-6 mt-14 pl-6 sm:pl-10 lg:pl-16 xl:pl-24 pr-6 w-max">
          {list.map((project) => (
            <div key={project._id || project.slug} className="w-[85vw] sm:w-[50vw] lg:w-[34vw] max-w-md flex-shrink-0">
              {loading ? <ProjectCardSkeleton /> : <ProjectCard project={project} />}
            </div>
          ))}
          <div className="w-[50vw] sm:w-[28vw] lg:w-[18vw] max-w-xs flex-shrink-0 flex items-center justify-center">
            <Link to="/projects" className="btn-secondary whitespace-nowrap">
              View All Projects <FiArrowUpRight size={15} />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function GridShowcase({ list, loading }) {
  return (
    <section id="projects" className="section-pad py-24 section-alt">
      <SectionHeading
        eyebrow="Featured Work"
        title="Projects we're proud of"
        description="A mix of web platforms, internal tools, and full product builds — filterable in full on the projects page."
      />

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-6 mt-14 max-w-3xl mx-auto">
          {Array.from({ length: list.length || 6 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div
          className="grid sm:grid-cols-2 gap-6 mt-14 max-w-3xl mx-auto"
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
        >
          {list.map((project) => (
            <ProjectCard key={project._id || project.slug} project={project} />
          ))}
        </motion.div>
      )}

      <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce} className="flex justify-center mt-12">
        <Link to="/projects" className="btn-secondary">
          View All Projects <FiArrowUpRight size={15} />
        </Link>
      </motion.div>
    </section>
  );
}

const SHOWCASE_COUNT = 6;

export default function FeaturedProjects() {
  const { data: projects, loading } = useFetchData(getProjects, fallbackProjects, { limit: SHOWCASE_COUNT });
  // Featured projects lead the showcase, topped up with the rest so the
  // section always has enough cards for the horizontal-pan effect to
  // actually be visible, even if only a couple are marked isFeatured.
  const featured = projects.filter((p) => p.isFeatured);
  const rest = projects.filter((p) => !p.isFeatured);
  const list = [...featured, ...rest].slice(0, SHOWCASE_COUNT);

  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const update = () => setIsDesktop(mq.matches && !reduceMotion);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktop ? (
    <HorizontalShowcase list={list} loading={loading} />
  ) : (
    <GridShowcase list={list} loading={loading} />
  );
}
