import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import ProjectCard from '@/components/ui/ProjectCard';
import { staggerContainer } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getProjects } from '@/services/contentService';
import { fallbackProjects } from '@/data/fallbackData';

const CATEGORIES = ['All', 'Web', 'IoT', 'PCB', 'Embedded', 'Automation', 'AI'];

export default function ProjectsPage() {
  const { data: projects, loading } = useFetchData(getProjects, fallbackProjects);
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = useMemo(
    () => (activeCategory === 'All' ? projects : projects.filter((p) => p.category === activeCategory)),
    [projects, activeCategory]
  );

  return (
    <div className="pt-32 pb-24 section-pad">
      <SectionHeading
        eyebrow="Our Work"
        title="Every project, filterable by category"
        description="Web platforms, embedded builds, PCBs, and everything in between."
      />

      <div className="flex flex-wrap justify-center gap-2 mt-10">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-mono tracking-wide border transition-colors ${
              activeCategory === cat
                ? 'bg-circuit-500/15 border-circuit-400/50 text-trace-300'
                : 'border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {!loading && filtered.length === 0 && (
        <p className="text-center text-slate-500 mt-16">No projects in this category yet — check back soon.</p>
      )}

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
    </div>
  );
}
