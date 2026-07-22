import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { FiArrowUpRight, FiPlay } from 'react-icons/fi';
import CircuitBackground from '@/components/ui/CircuitBackground';
import { fadeUp, staggerContainer } from '@/animations/variants';

export default function Hero() {
  const sectionRef = useRef(null);
  const blobA = useRef(null);
  const blobB = useRef(null);

  // GSAP-driven mouse parallax on the two ambient glow blobs - a subtle,
  // continuous interpolation GSAP handles more smoothly than manual
  // mousemove state updates would.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const section = sectionRef.current;
    if (!section) return;

    const moveA = gsap.quickTo(blobA.current, 'x', { duration: 1.1, ease: 'power3.out' });
    const moveAY = gsap.quickTo(blobA.current, 'y', { duration: 1.1, ease: 'power3.out' });
    const moveB = gsap.quickTo(blobB.current, 'x', { duration: 1.4, ease: 'power3.out' });
    const moveBY = gsap.quickTo(blobB.current, 'y', { duration: 1.4, ease: 'power3.out' });

    const onMove = (e) => {
      const { innerWidth, innerHeight } = window;
      const relX = (e.clientX / innerWidth - 0.5) * 2;
      const relY = (e.clientY / innerHeight - 0.5) * 2;
      moveA(relX * 26);
      moveAY(relY * 26);
      moveB(relX * -18);
      moveBY(relY * -18);
    };

    section.addEventListener('mousemove', onMove);
    return () => section.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <section ref={sectionRef} id="top" className="relative min-h-screen flex items-center overflow-hidden pt-28 pb-20">
      <div className="absolute inset-0">
        <CircuitBackground className="w-full h-full opacity-[0.35] dark:opacity-[0.35]" />
        <div className="hero-scrim" />
      </div>
      <div ref={blobA} className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-signal-500/20 blur-[120px]" />
      <div ref={blobB} className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-circuit-500/20 blur-[120px]" />

      <motion.div
        className="relative z-10 section-pad w-full flex flex-col items-center text-center gap-7"
        variants={staggerContainer(0.15)}
        initial="hidden"
        animate="show"
      >
        <motion.span variants={fadeUp} className="eyebrow">
          // Full-Stack &amp; Hardware Engineering Studio
        </motion.span>

        <motion.h1
          variants={fadeUp}
          className="max-w-4xl text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-slate-50"
        >
          Engineering Digital Solutions <span className="gradient-text">for Tomorrow</span>
        </motion.h1>

        <motion.p variants={fadeUp} className="max-w-xl text-base sm:text-lg text-slate-400 leading-relaxed">
          We design and build web applications, dashboards, and e-commerce platforms — and the PCBs,
          firmware, and IoT systems behind them. One team, from schematic to ship date.
        </motion.p>

        <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center gap-4 mt-2">
          <Link to="/quote" className="btn-primary">
            Get Free Quote <FiArrowUpRight size={16} />
          </Link>
          <a href="#projects" className="btn-secondary">
            <FiPlay size={14} /> Explore Projects
          </a>
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 mt-10 font-mono text-xs text-slate-500"
        >
          {['React', 'Node.js', 'MongoDB', 'ESP32', 'KiCad'].map((tech) => (
            <span key={tech} className="tracking-wide">{tech}</span>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
