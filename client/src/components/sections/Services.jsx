import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import GlassCard from '@/components/ui/GlassCard';
import { getIcon } from '@/utils/iconMap';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getServices } from '@/services/contentService';
import { fallbackServices } from '@/data/fallbackData';

export default function Services() {
  const { data: services } = useFetchData(getServices, fallbackServices);
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.category)));
    return ['All', ...unique];
  }, [services]);

  const filtered = activeCategory === 'All' ? services : services.filter((s) => s.category === activeCategory);

  return (
    <section id="services" className="section-pad py-24 lg:py-32 section-alt">
      <SectionHeading
        eyebrow="Services"
        title="What we build"
        description="From a single landing page to a full hardware + software product — pick a service, or tell us the problem and we'll figure out the right combination."
      />

      <div className="flex flex-wrap justify-center gap-2 mt-10">
        {categories.map((cat) => (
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

      <motion.div
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12 max-w-6xl mx-auto"
        variants={staggerContainer(0.08)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        key={activeCategory}
      >
        {filtered.map((service) => {
          const Icon = getIcon(service.icon);
          return (
            <motion.div key={service._id || service.slug} variants={fadeUp}>
              <GlassCard className="h-full flex flex-col group">
                {service.isComingSoon && (
                  <span className="absolute top-4 right-4 text-[10px] font-mono uppercase tracking-wide text-signal-400 bg-signal-500/10 border border-signal-500/30 rounded-full px-2 py-1">
                    Coming soon
                  </span>
                )}
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-circuit-500/20 to-trace-400/20 border border-white/10 flex items-center justify-center text-trace-300 mb-5">
                  <Icon size={19} />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-50 mb-2">{service.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed flex-1">{service.shortDescription}</p>
                {service.features?.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {service.features.slice(0, 3).map((f) => (
                      <li key={f} className="text-[11px] font-mono text-slate-500 bg-white/[0.04] border border-white/[0.06] rounded-full px-2.5 py-1">
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  to="/quote"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm text-trace-300 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-300"
                >
                  Learn more <FiArrowRight size={14} />
                </Link>
              </GlassCard>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
