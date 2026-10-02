import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiCheck } from 'react-icons/fi';
import { fadeUp, staggerContainer } from '@/animations/variants';

export default function Hero() {
  return (
    <section id="top" className="relative min-h-[92svh] flex items-center overflow-hidden pt-28 pb-16 lg:pt-32">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(18,150,143,.14),transparent_38%)]" />

      <motion.div
        className="relative z-10 section-pad w-full min-w-0 grid lg:grid-cols-[0.9fr_1.1fr] items-center gap-10 xl:gap-20"
        variants={staggerContainer(0.15)}
        initial="hidden"
        animate="show"
      >
        <div>
          <motion.span variants={fadeUp} className="eyebrow">Digital products · connected systems</motion.span>
          <motion.h1 variants={fadeUp} className="mt-6 max-w-3xl text-5xl sm:text-6xl xl:text-7xl font-semibold leading-[0.98] text-slate-50">
            Build the system your <span className="gradient-text">next stage needs.</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-7 max-w-xl text-base sm:text-lg text-slate-400 leading-relaxed">
            Wellvell turns ambitious ideas and messy workflows into reliable software, platforms, and connected products built to scale.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-9">
            <Link to="/quote" className="btn-primary">Start a project <FiArrowUpRight size={16} /></Link>
            <Link to="/projects" className="btn-secondary">Explore our work</Link>
          </motion.div>
          <motion.ul variants={fadeUp} className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-400">
            {['Clear scope', 'Production-ready builds', 'Direct communication'].map((item) => <li key={item} className="flex items-center gap-2"><FiCheck className="text-trace-400" />{item}</li>)}
          </motion.ul>
        </div>
        <motion.div variants={fadeUp} className="relative min-w-0 w-full max-w-2xl mx-auto">
          <div className="hero-visual-frame w-full">
            <img src="/images/wellvell-systems-hero.webp" alt="Abstract connected digital systems architecture" width="1935" height="812" fetchPriority="high" className="absolute inset-0 block h-full w-full max-w-full object-cover object-center" />
          </div>
          <div className="absolute -bottom-5 left-5 sm:left-8 rounded-2xl border border-white/10 bg-void-900/90 backdrop-blur-xl p-4 shadow-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[.18em] text-trace-400">From concept to production</p>
            <p className="mt-1 text-sm font-semibold text-slate-100">One accountable technical partner</p>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
