import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiPlay } from 'react-icons/fi';
import FlowBackground from '@/components/ui/FlowBackground';
import { fadeUp, staggerContainer } from '@/animations/variants';

export default function Hero() {
  return (
    <section id="top" className="relative min-h-[100svh] flex items-center overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-20">
      <div className="absolute inset-0">
        <FlowBackground className="w-full h-full opacity-[0.35] dark:opacity-[0.35]" />
        <div className="hero-scrim" />
      </div>

      <motion.div
        className="relative z-10 section-pad w-full flex flex-col items-center text-center gap-7"
        variants={staggerContainer(0.15)}
        initial="hidden"
        animate="show"
      >
        <motion.span variants={fadeUp} className="eyebrow">
          // Seamless Systems. Infinite Growth.
        </motion.span>

        <motion.h1
          variants={fadeUp}
          className="max-w-4xl text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-slate-50"
        >
          Systems Built to <span className="gradient-text">Grow Without Friction</span>
        </motion.h1>

        <motion.p variants={fadeUp} className="max-w-xl text-base sm:text-lg text-slate-400 leading-relaxed">
          We design and build the software, platforms, and digital infrastructure that let
          growing businesses move faster — from first product to full-scale systems.
        </motion.p>

        <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center gap-4 mt-2">
          <Link to="/quote" className="btn-primary">
            Get Free Quote <FiArrowUpRight size={16} />
          </Link>
          <button
            type="button"
            onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="btn-secondary"
          >
            <FiPlay size={14} /> Explore Projects
          </button>
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 mt-10 font-mono text-xs text-slate-500"
        >
          {['React', 'Node.js', 'MongoDB', 'AWS', 'Docker'].map((tech) => (
            <span key={tech} className="tracking-wide">{tech}</span>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
