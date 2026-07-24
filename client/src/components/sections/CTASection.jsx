import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import FlowBackground from '@/components/ui/FlowBackground';
import { fadeUp, viewportOnce } from '@/animations/variants';

export default function CTASection() {
  return (
    <section className="section-pad py-24">
      <motion.div
        className="relative max-w-5xl mx-auto rounded-3xl overflow-hidden glass-card !p-12 sm:!p-16 text-center"
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        <FlowBackground className="absolute inset-0 w-full h-full opacity-20" />
        <div className="relative z-10 flex flex-col items-center gap-6">
          <h2 className="text-3xl sm:text-4xl font-semibold text-slate-50 max-w-xl">
            Have a project in mind? Let&rsquo;s build it properly.
          </h2>
          <p className="text-slate-400 max-w-md">
            Tell us what you're trying to build — a new product, a systems overhaul, or something in between — and we'll get back to you with a real timeline.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <Link to="/quote" className="btn-primary">
              Get Free Quote <FiArrowUpRight size={16} />
            </Link>
            <Link to="/contact" className="btn-secondary">
              Contact Us
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
