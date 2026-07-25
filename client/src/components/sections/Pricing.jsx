import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiCheck } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import GlassCard from '@/components/ui/GlassCard';
import { fadeUp, staggerContainer, viewportOnce } from '@/animations/variants';
import { useFetchData } from '@/hooks/useFetchData';
import { getPricingPlans } from '@/services/contentService';
import { fallbackPricing } from '@/data/fallbackData';

export default function Pricing() {
  const { data: plans } = useFetchData(getPricingPlans, fallbackPricing);

  return (
    <section id="pricing" className="section-pad py-24 lg:py-32">
      <SectionHeading
        eyebrow="Pricing"
        title="Straightforward starting prices"
        description="Every project is scoped individually — these are starting points, not final quotes."
      />

      <motion.div
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-14 max-w-6xl mx-auto items-stretch"
        variants={staggerContainer(0.08)}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        {plans.map((plan) => (
          <motion.div key={plan._id} variants={fadeUp}>
            <GlassCard
              className={`p-7 flex flex-col h-full ${plan.isMostPopular ? 'border-signal-400/50 ring-1 ring-signal-400/20' : ''}`}
            >
              {plan.isMostPopular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-mono uppercase tracking-wide text-white bg-signal-600 rounded-full px-3 py-1">
                  Most Popular
                </span>
              )}
              <h3 className="font-display text-lg font-semibold text-slate-50">{plan.name}</h3>
              <p className="text-xs text-slate-500 mt-1 mb-5">{plan.tagline}</p>

              <div className="mb-6">
                {plan.isCustomPricing ? (
                  <span className="font-display text-2xl font-semibold text-slate-50">Custom Quote</span>
                ) : (
                  <>
                    <span className="font-mono text-3xl font-semibold gradient-text">₹{plan.priceINR?.toLocaleString('en-IN')}</span>
                    <span className="text-xs text-slate-500 ml-1.5">{plan.billingNote}</span>
                  </>
                )}
              </div>

              <ul className="flex flex-col gap-2.5 mb-8 flex-1">
                {plan.features?.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-400">
                    <FiCheck size={15} className="text-trace-400 mt-0.5 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                to={plan.name === 'Enterprise' ? '/contact' : '/quote'}
                className={plan.isMostPopular ? 'btn-primary justify-center' : 'btn-secondary justify-center'}
              >
                {plan.ctaLabel || 'Get Started'}
              </Link>
            </GlassCard>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
