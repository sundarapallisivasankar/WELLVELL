import { motion } from 'framer-motion';
import { FiGithub, FiExternalLink } from 'react-icons/fi';
import { fadeUp } from '@/animations/variants';

export default function ProjectCard({ project }) {
  return (
    <motion.div variants={fadeUp} className="glass-card p-0 overflow-hidden group">
      <div className="relative h-44 overflow-hidden bg-void-800">
        <img
          src={project.coverImage}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-void-950/80 via-transparent to-transparent" />
        <span className="absolute top-3 left-3 text-[10px] font-mono uppercase tracking-wide text-trace-300 bg-void-950/70 border border-white/10 rounded-full px-2.5 py-1">
          {project.category}
        </span>
      </div>

      <div className="p-6">
        <h3 className="font-display text-lg font-semibold text-slate-50 mb-2">{project.title}</h3>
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

        {(project.githubUrl || project.liveUrl) && (
          <div className="flex items-center gap-4 mt-5 pt-5 border-t border-white/[0.06]">
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-trace-300 transition-colors">
                <FiGithub size={14} /> Code
              </a>
            )}
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-trace-300 transition-colors">
                <FiExternalLink size={14} /> Live Demo
              </a>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
