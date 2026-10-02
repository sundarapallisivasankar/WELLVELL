import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import GlassCard from '@/components/ui/GlassCard';
import { getIcon } from '@/utils/iconMap';
import { fadeUp } from '@/animations/variants';

export default function ServiceCard({ service }) {
  const Icon = getIcon(service.icon);
  const category = `${service.category || ''} ${service.title || ''}`.toLowerCase();
  const visual = category.includes('data') || category.includes('cloud') || category.includes('ai')
    ? '/images/service-data-cloud.webp'
    : category.includes('automat') || category.includes('integration') || category.includes('system')
      ? '/images/service-automation.webp' : '/images/service-product.webp';

  return (
    <motion.div variants={fadeUp}>
      <GlassCard className="h-full flex flex-col group service-card !p-0">
        <div className="relative aspect-[16/8] overflow-hidden border-b border-white/[.07]">
          <img src={visual} alt="" width="1200" height="900" loading="lazy" className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-[1.035] group-hover:opacity-100" />
          <div className="absolute inset-0 bg-gradient-to-t from-void-900/55 to-transparent" />
          <div className="absolute left-5 bottom-5 h-11 w-11 rounded-xl border border-white/15 bg-void-950/75 backdrop-blur-md flex items-center justify-center text-trace-300">
            <Icon size={21} strokeWidth={1.7} />
          </div>
        </div>
        <div className="p-6 sm:p-7 flex flex-col flex-1">
        {service.isComingSoon && (
          <span className="absolute top-4 right-4 text-[10px] font-mono uppercase tracking-wide text-signal-400 bg-signal-500/10 border border-signal-500/30 rounded-full px-2 py-1">
            Coming soon
          </span>
        )}
        <p className="font-mono text-[10px] uppercase tracking-[.18em] text-trace-400 mb-3">{service.category}</p>
        <h3 className="font-display text-xl font-semibold text-slate-50 mb-3">{service.title}</h3>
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
          to={`/services/${service.slug}`}
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-trace-300 transition-all duration-300 group-hover:gap-2.5"
        >
          Learn more <FiArrowRight size={14} />
        </Link>
        </div>
      </GlassCard>
    </motion.div>
  );
}
