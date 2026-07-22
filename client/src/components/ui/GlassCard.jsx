import { motion } from 'framer-motion';

/**
 * Standard card surface used across Services, Projects, Team,
 * Pricing, etc. `hoverTrace` adds a thin glowing border-trace on
 * hover to reinforce the site's circuit motif.
 */
export default function GlassCard({ children, className = '', hoverTrace = true, as: Comp = motion.div, ...rest }) {
  return (
    <Comp
      className={`glass-card p-6 relative overflow-hidden transition-colors duration-300 ${
        hoverTrace ? 'hover:border-trace-400/40' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </Comp>
  );
}
