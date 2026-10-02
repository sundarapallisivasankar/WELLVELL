import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ProjectCard from '@/components/ui/ProjectCard';
import { ProjectCardSkeleton } from '@/components/ui/Skeleton';
import Seo from '@/components/seo/Seo';
import { staggerContainer } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getProjects } from '@/services/contentService';
import { fallbackProjects } from '@/data/fallbackData';
import ParticleField from '@/components/ui/ParticleField';

const CATEGORIES = ['All', 'Web', 'Systems', 'Automation', 'Data', 'AI'];

export default function ProjectsPage() {
  const { data: projects, loading } = useFetchData(getProjects, fallbackProjects, undefined, { deferFallback: true });
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = useMemo(
    () => (activeCategory === 'All' ? projects : projects.filter((p) => p.category === activeCategory)),
    [projects, activeCategory]
  );

  return (
    <div className="pt-28 pb-24">
      <Seo
        title="Projects"
        description="Browse Wellvell's portfolio of web platforms, dashboards, e-commerce stores, and automation projects built for startups and small businesses."
        path="/projects"
      />
      <header className="section-pad py-14 lg:py-20 relative overflow-hidden"><ParticleField className="absolute inset-0 h-full w-full opacity-70" /><div className="relative max-w-7xl mx-auto grid lg:grid-cols-[1fr_.75fr] gap-10 items-end"><div><span className="eyebrow">Selected work</span><h1 className="mt-5 text-4xl sm:text-6xl font-semibold text-slate-50 leading-[1.02]">Products made to do <span className="gradient-text">real work.</span></h1></div><p className="text-lg text-slate-400 leading-relaxed">Explore platforms, automation, data products, and connected systems built around real business needs.</p></div></header>

      <section className="section-pad section-alt py-16 lg:py-20"><div className="max-w-7xl mx-auto"><div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={activeCategory === cat ? 'filter-pill-active' : 'filter-pill'}
          >
            {cat}
          </button>
        ))}
      </div>

      {!loading && filtered.length === 0 && (
        <p className="text-center text-slate-500 mt-16">No projects in this category yet — check back soon.</p>
      )}

      {loading ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">{Array.from({ length: 6 }).map((_, index) => <ProjectCardSkeleton key={index} />)}</div> : <motion.div
          key={activeCategory}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12"
          aria-busy={loading}
          variants={staggerContainer(0.07)}
          initial="hidden"
          animate="show"
        >
          {filtered.map((project) => (
            <ProjectCard key={project._id || project.slug} project={project} />
          ))}
        </motion.div>}
      </div></section>
    </div>
  );
}
