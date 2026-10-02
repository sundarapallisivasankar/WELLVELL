import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ServiceCard from '@/components/ui/ServiceCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import Seo from '@/components/seo/Seo';
import { staggerContainer } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getServices } from '@/services/contentService';
import { fallbackServices } from '@/data/fallbackData';
import ParticleField from '@/components/ui/ParticleField';

export default function ServicesPage() {
  const { data: services, loading } = useFetchData(getServices, fallbackServices, undefined, { deferFallback: true });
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
    <div className="pt-28 pb-24">
      <Seo
        title="Services"
        description="Full-stack web development, e-commerce, dashboards, UI/UX design, systems integration, and cloud DevOps — everything Wellvell builds, in one place."
        path="/services"
      />
      <header className="section-pad py-14 lg:py-20 relative overflow-hidden"><ParticleField className="absolute inset-0 h-full w-full opacity-70" /><div className="relative max-w-7xl mx-auto grid lg:grid-cols-[.9fr_1.1fr] gap-10 items-end"><div><span className="eyebrow">Capabilities</span><h1 className="mt-5 text-4xl sm:text-6xl font-semibold text-slate-50 leading-[1.02]">Technology shaped around <span className="gradient-text">your outcome.</span></h1></div><p className="text-lg text-slate-400 leading-relaxed max-w-xl lg:justify-self-end">From focused product builds to connected business systems, we combine the right capabilities around the problem—not a predetermined stack.</p></div></header>

      <section className="section-pad section-alt py-16 lg:py-20"><div className="max-w-7xl mx-auto"><div className="flex flex-wrap gap-2">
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

      {loading ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">{Array.from({ length: 3 }).map((_, index) => <CardSkeleton key={index} />)}</div> : <motion.div
          key={activeCategory}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12"
          aria-busy={loading}
          variants={staggerContainer(0.07)}
          initial="hidden"
          animate="show"
        >
          {filtered.map((service) => (
            <ServiceCard key={service._id || service.slug} service={service} />
          ))}
        </motion.div>}
      </div></section>
    </div>
  );
}
