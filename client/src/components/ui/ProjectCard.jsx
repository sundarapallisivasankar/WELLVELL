import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import { fadeUp } from '@/animations/variants';

export default function ProjectCard({ project }) {
  return (
    <motion.div variants={fadeUp} className="h-full">
      <Link to={`/projects/${project.slug}`} className="block h-full">
        <GlassCard className="p-0 h-full group project-card" hoverTrace={false}>
          <div className="relative aspect-[4/3] overflow-hidden bg-void-800">
            <img
              src={project.coverImage || '/images/wellvell-systems-hero.webp'}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
            <span className="absolute top-3 left-3 text-[10px] font-mono uppercase tracking-wide text-trace-300 bg-void-950/70 border border-white/10 rounded-full px-2.5 py-1">
              {project.category}
            </span>
          </div>

          <div className="p-6 sm:p-7">
            <h3 className="font-display text-xl font-semibold text-slate-50 mb-3 group-hover:text-trace-300 transition-colors">
              {project.title}
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed line-clamp-2">{project.description}</p>

            {project.techStack?.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {project.techStack.map((t) => (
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
