import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import GlassCard from '@/components/ui/GlassCard';
import { getIcon } from '@/utils/iconMap';
import { fadeUp } from '@/animations/variants';

export default function ServiceCard({ service }) {
  const Icon = getIcon(service.icon);

  return (
    <motion.div variants={fadeUp}>
      <GlassCard className="h-full flex flex-col group service-card">
        {service.isComingSoon && (
          <span className="absolute top-4 right-4 text-[10px] font-mono uppercase tracking-wide text-signal-400 bg-signal-500/10 border border-signal-500/30 rounded-full px-2 py-1">
            Coming soon
          </span>
        )}
        <div className="h-12 w-12 rounded-full border border-trace-400/25 bg-trace-400/10 flex items-center justify-center text-trace-300 mb-7 transition-colors duration-300 group-hover:bg-signal-600 group-hover:text-white">
          <Icon size={20} />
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
          to={`/services/${service.slug}`}
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-trace-300 transition-all duration-300 group-hover:gap-2.5"
        >
          Learn more <FiArrowRight size={14} />
        </Link>
      </GlassCard>
    </motion.div>
  );
}
