import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import ServiceCard from '@/components/ui/ServiceCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getServices } from '@/services/contentService';
import { fallbackServices } from '@/data/fallbackData';

const HOME_LIMIT = 6;

export default function Services() {
  const { data: services, loading } = useFetchData(getServices, fallbackServices);
  const featured = services.filter((s) => s.isFeatured).slice(0, HOME_LIMIT);
  const list = featured.length > 0 ? featured : services.slice(0, HOME_LIMIT);

  return (
    <section id="services" className="section-pad py-24 lg:py-32 section-alt">
      <SectionHeading
        eyebrow="Services"
        title="What we build"
        description="From a single product or application to a complete connected system or platform — here's a slice of what we do. Explore our capabilities, or tell us the problem and we'll figure out the right combination."
      />

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12 max-w-6xl mx-auto">
          {Array.from({ length: HOME_LIMIT }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12 max-w-6xl mx-auto"
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
        >
          {list.map((service) => (
            <ServiceCard key={service._id || service.slug} service={service} />
          ))}
        </motion.div>
      )}

      <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce} className="flex justify-center mt-12">
        <Link to="/services" className="btn-secondary">
          See All Services <FiArrowUpRight size={15} />
        </Link>
      </motion.div>
    </section>
  );
}
