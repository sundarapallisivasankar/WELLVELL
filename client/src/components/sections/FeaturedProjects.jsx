import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import ProjectCard from '@/components/ui/ProjectCard';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getProjects } from '@/services/contentService';
import { fallbackProjects } from '@/data/fallbackData';

export default function FeaturedProjects() {
  const { data: projects } = useFetchData(getProjects, fallbackProjects, { isFeatured: true, limit: 3 });
  const featured = projects.filter((p) => p.isFeatured).slice(0, 3);
  const list = featured.length > 0 ? featured : projects.slice(0, 3);

  return (
    <section id="projects" className="section-pad py-24 lg:py-32 bg-void-950/40 dark:bg-void-950/40">
      <SectionHeading
        eyebrow="Featured Work"
        title="Projects we're proud of"
        description="A mix of web platforms, internal tools, and full product builds — filterable in full on the projects page."
      />

      <motion.div
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-14 max-w-6xl mx-auto"
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        {list.map((project) => (
          <ProjectCard key={project._id || project.slug} project={project} />
        ))}
      </motion.div>

      <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce} className="flex justify-center mt-12">
        <Link to="/projects" className="btn-secondary">
          View All Projects <FiArrowUpRight size={15} />
        </Link>
      </motion.div>
    </section>
  );
}
