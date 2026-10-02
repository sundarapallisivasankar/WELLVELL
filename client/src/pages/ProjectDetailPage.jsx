import { useParams, Link } from 'react-router-dom';
import { FiGithub, FiExternalLink, FiArrowLeft, FiArrowUpRight } from 'react-icons/fi';
import Seo from '@/components/seo/Seo';
import { useFetchData } from '@/hooks/useFetchData';
import { getProjects } from '@/services/contentService';
import { fallbackProjects } from '@/data/fallbackData';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { data: projects, loading } = useFetchData(getProjects, fallbackProjects);
  const project = projects.find((p) => p.slug === slug);

  if (!loading && !project) {
    return (
      <div className="pt-40 pb-24 section-pad text-center">
        <Seo title="Project Not Found" noindex path={`/projects/${slug}`} />
        <p className="text-slate-400">We couldn't find that project.</p>
        <Link to="/projects" className="btn-secondary inline-flex mt-6">
          <FiArrowLeft size={15} /> Back to Projects
        </Link>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="pt-32 pb-24 section-pad">
      <Seo
        title={`${project.title} — Case Study`}
        description={project.description}
        image={project.coverImage}
        imageAlt={`${project.title} project by Wellvell`}
        type="article"
        path={`/projects/${project.slug}`}
      />

      <div className="max-w-3xl mx-auto">
        <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-trace-300 transition-colors mb-8">
          <FiArrowLeft size={15} /> Back to Projects
        </Link>

        <span className="eyebrow">// {project.category}</span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-semibold text-slate-50">{project.title}</h1>
        <p className="mt-4 text-base sm:text-lg text-slate-400 leading-relaxed">{project.description}</p>

        <div className="relative mt-8 aspect-video rounded-2xl overflow-hidden border border-white/10 bg-void-800">
          <img src={project.coverImage} alt={project.title} className="h-full w-full object-cover" />
        </div>

        {project.techStack?.length > 0 && (
          <div className="mt-8">
            <h2 className="font-display text-sm font-semibold text-slate-200 mb-3">Tech Stack</h2>
            <ul className="flex flex-wrap gap-2">
              {project.techStack.map((t) => (
                <li key={t} className="text-xs font-mono text-slate-400 bg-white/[0.04] border border-white/[0.08] rounded-full px-3 py-1.5">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}

        {(project.githubUrl || project.liveUrl) && (
          <div className="flex flex-wrap items-center gap-4 mt-10 pt-8 border-t border-white/[0.08]">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn-primary">
                <FiExternalLink size={15} /> View Live Demo
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                <FiGithub size={15} /> View Code
              </a>
            )}
          </div>
        )}

        <div className="mt-10 pt-8 border-t border-white/[0.08]">
          <p className="text-sm text-slate-400 mb-4">Want something like this built for you?</p>
          <Link to="/quote" className="btn-secondary">
            Get a Free Quote <FiArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
