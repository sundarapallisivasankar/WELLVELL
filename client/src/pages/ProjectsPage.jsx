import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import ProjectCard from '@/components/ui/ProjectCard';
import { ProjectCardSkeleton } from '@/components/ui/Skeleton';
import Seo from '@/components/seo/Seo';
import { staggerContainer } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getProjects } from '@/services/contentService';
import { fallbackProjects } from '@/data/fallbackData';

const CATEGORIES = ['All', 'Web', 'Systems', 'Automation', 'Data', 'AI'];

export default function ProjectsPage() {
  const { data: projects, loading } = useFetchData(getProjects, fallbackProjects);
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = useMemo(
    () => (activeCategory === 'All' ? projects : projects.filter((p) => p.category === activeCategory)),
    [projects, activeCategory]
  );

  return (
    <div className="pt-32 pb-24 section-pad">
      <Seo
        title="Projects"
        description="Browse Wellvell's portfolio of web platforms, dashboards, e-commerce stores, and automation projects built for startups and small businesses."
        path="/projects"
      />
      <SectionHeading
        eyebrow="Our Work"
        title="Every project, filterable by category"
        description="Web platforms, internal tools, and everything in between."
      />

      <div className="flex flex-wrap justify-center gap-2 mt-10">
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

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 max-w-6xl mx-auto">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div
          key={activeCategory}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 max-w-6xl mx-auto"
          variants={staggerContainer(0.07)}
          initial="hidden"
          animate="show"
        >
          {filtered.map((project) => (
            <ProjectCard key={project._id || project.slug} project={project} />
          ))}
        </motion.div>
      )}
    </div>
  );
}
