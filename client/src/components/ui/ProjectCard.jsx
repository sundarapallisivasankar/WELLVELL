import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import { fadeUp } from '@/animations/variants';

const FALLBACKS = ['/images/wellvell-systems-hero.webp', '/images/service-product.webp', '/images/service-automation.webp', '/images/service-data-cloud.webp'];

export default function ProjectCard({ project }) {
  const seed = [...(project.slug || project.title || '')].reduce((total, character) => total + character.charCodeAt(0), 0);
  const image = project.coverImage || FALLBACKS[seed % FALLBACKS.length];
  return (
    <motion.div variants={fadeUp} className="h-full">
      <Link to={`/projects/${project.slug}`} className="block h-full">
        <GlassCard className="p-0 h-full group project-card" hoverTrace={false}>
          <div className="relative aspect-[4/3] overflow-hidden bg-void-800">
            <img
              src={image}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
            <span className="absolute top-4 left-4 text-[10px] font-mono uppercase tracking-[.14em] text-white bg-void-950/75 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5">
              {project.category}
            </span>
          </div>

          <div className="p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4"><h3 className="font-display text-xl font-semibold text-slate-50 mb-3 group-hover:text-trace-300 transition-colors">
              {project.title}
            </h3><span className="text-trace-400 transition-transform duration-300 group-hover:translate-x-1">↗</span></div>
            <p className="text-sm text-slate-400 leading-relaxed line-clamp-2">{project.description}</p>

            {project.techStack?.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {project.techStack.slice(0, 4).map((t) => (
                  <li key={t} className="text-[11px] font-mono text-slate-500 bg-white/[0.04] border border-white/[0.06] rounded-full px-2.5 py-1">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </GlassCard>
      </Link>
    </motion.div>
  );
}
