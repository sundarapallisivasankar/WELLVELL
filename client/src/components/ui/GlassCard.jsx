import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

const TILT_DEGREES = 7;

/**
 * Standard content-card surface used across Services, Team, Pricing,
 * Projects, etc: a solid dark card (always dark, in both themes - the
 * contrast against the page is the point) that tilts toward the
 * cursor in 3D and reveals a soft spotlight beneath the pointer.
 * `interactive={false}` opts a card out of the tilt/spotlight (e.g. a
 * single wide reading card) while keeping the same surface styling.
 */
export default function GlassCard({
  children,
  className = '',
  hoverTrace = true,
  interactive = true,
  as: Comp = motion.div,
  ...rest
}) {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [TILT_DEGREES, -TILT_DEGREES]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(px, [0, 1], [-TILT_DEGREES, TILT_DEGREES]), { stiffness: 300, damping: 30 });

  const handlePointerMove = (e) => {
    if (!interactive || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    px.set(relX);
    py.set(relY);
    e.currentTarget.style.setProperty('--mx', `${relX * 100}%`);
    e.currentTarget.style.setProperty('--my', `${relY * 100}%`);
  };

  const handlePointerLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <Comp
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={interactive ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
      className={`spot-card p-6 ${hoverTrace ? 'hover:border-trace-400/40' : ''} ${className}`}
      {...rest}
    >
      {interactive && <span className="spot-card-spotlight pointer-events-none" aria-hidden="true" />}
      <div style={interactive ? { transform: 'translateZ(24px)' } : undefined} className="relative z-10 h-full">
        {children}
      </div>
    </Comp>
  );
}
