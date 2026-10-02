import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import GlassCard from '@/components/ui/GlassCard';
import { fadeUp } from '@/animations/variants';

const FALLBACKS = ['/images/wellvell-systems-hero.webp', '/images/service-product.webp', '/images/service-automation.webp', '/images/service-data-cloud.webp'];

export default function ProjectCard({ project }) {
  const seed = [...(project.slug || project.title || '')].reduce((total, character) => total + character.charCodeAt(0), 0);
  const image = project.coverImage || FALLBACKS[seed % FALLBACKS.length];
  return (
    <motion.div variants={fadeUp} className="h-full">
      <Link to={`/projects/${project.slug}`} className="block h-full">
        <GlassCard className="p-0 h-full group project-card !overflow-visible" hoverTrace={false}>
          <div className="relative aspect-[16/11] overflow-hidden rounded-[1.4rem] bg-void-800 project-card-media">
            <img
              src={image}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-void-950/55 via-transparent to-transparent" />
            <span className="absolute top-4 left-4 text-[10px] font-mono uppercase tracking-[.14em] text-white bg-void-950/75 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5">
              {project.category}
            </span>
          </div>

          <div className="project-card-panel relative z-10 mx-4 -mt-14 p-5 sm:p-6 rounded-2xl">
            <div className="flex items-start justify-between gap-4"><h3 className="font-display text-xl font-semibold text-slate-50 mb-3 group-hover:text-trace-300 transition-colors">
              {project.title}
            </h3><span className="project-card-arrow grid place-items-center h-9 w-9 rounded-full flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true"><FiArrowUpRight size={17} strokeWidth={2} /></span></div>
            <p className="text-sm text-slate-400 leading-relaxed line-clamp-2">{project.description}</p>

            {project.techStack?.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
                {project.techStack.slice(0, 4).map((t) => (
                  <li key={t} className="text-[10px] font-mono uppercase tracking-[.12em] text-slate-500 flex items-center gap-1.5 before:h-1 before:w-1 before:rounded-full before:bg-trace-400/70">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div><div className="h-4" />
        </GlassCard>
      </Link>
    </motion.div>
  );
}
