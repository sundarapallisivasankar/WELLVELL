import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeading from '@/components/ui/SectionHeading';
import ServiceCard from '@/components/ui/ServiceCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import Seo from '@/components/seo/Seo';
import { staggerContainer } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getServices } from '@/services/contentService';
import { fallbackServices } from '@/data/fallbackData';

export default function ServicesPage() {
  const { data: services, loading } = useFetchData(getServices, fallbackServices);
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.category)));
    return ['All', ...unique];
  }, [services]);

  const filtered = useMemo(
    () => (activeCategory === 'All' ? services : services.filter((s) => s.category === activeCategory)),
    [services, activeCategory]
  );

  return (
    <div className="pt-32 pb-24 section-pad">
      <Seo
        title="Services"
        description="Full-stack web development, e-commerce, dashboards, UI/UX design, systems integration, and cloud DevOps — everything Wellvell builds, in one place."
        path="/services"
      />
      <SectionHeading
        eyebrow="Services"
        title="Everything we build, filterable by category"
        description="Pick a service below, or tell us the problem and we'll figure out the right combination."
      />

      <div className="flex flex-wrap justify-center gap-2 mt-10">
        {categories.map((cat) => (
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
        <p className="text-center text-slate-500 mt-16">No services in this category yet — check back soon.</p>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12 max-w-6xl mx-auto">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div
          key={activeCategory}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12 max-w-6xl mx-auto"
          variants={staggerContainer(0.07)}
          initial="hidden"
          animate="show"
        >
          {filtered.map((service) => (
            <ServiceCard key={service._id || service.slug} service={service} />
          ))}
        </motion.div>
      )}
    </div>
  );
}
