import { useId } from 'react';

/**
 * Decorative ambient background: a few long, smooth ribbon-like
 * curves drifting past each other with soft glowing points riding
 * along them. Replaces the old rigid circuit-node grid with
 * something that echoes the Wellvell mark's flowing checkmark swoosh
 * and the "seamless systems, infinite growth" positioning - motion
 * that curves and continues, rather than snaps between fixed nodes.
 */
export default function FlowBackground({ className = '' }) {
  const id = useId();

  const ribbons = [
    'M -40,120 C 160,40 260,220 460,140 S 760,20 900,160',
    'M -40,300 C 180,220 300,380 480,300 S 720,180 900,340',
    'M -40,460 C 200,420 320,520 520,440 S 780,360 900,480',
  ];

  return (
    <svg
      className={`pointer-events-none select-none ${className}`}
      viewBox="0 0 800 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="800" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0E8F63" stopOpacity="0" />
          <stop offset="35%" stopColor="#0E8F63" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#12968F" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#2DD4C0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-b`} x1="0" y1="200" x2="800" y2="400" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4C0" stopOpacity="0" />
          <stop offset="40%" stopColor="#12968F" stopOpacity="0.45" />
          <stop offset="75%" stopColor="#0E8F63" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#0E8F63" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-c`} x1="0" y1="360" x2="800" y2="520" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0E8F63" stopOpacity="0" />
          <stop offset="45%" stopColor="#2DBFAE" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#7FE6D9" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-dot`}>
          <stop offset="0%" stopColor="#bff5ec" />
          <stop offset="100%" stopColor="#2dd4c0" />
        </radialGradient>
      </defs>

      <path d={ribbons[0]} stroke={`url(#${id}-a)`} strokeWidth="1.5" />
      <path d={ribbons[1]} stroke={`url(#${id}-b)`} strokeWidth="1.5" />
      <path d={ribbons[2]} stroke={`url(#${id}-c)`} strokeWidth="1.5" />

      {/* Soft glowing points drifting continuously along the ribbons -
          slow, uninterrupted motion rather than snapping node-to-node. */}
      <circle r="3.2" fill={`url(#${id}-dot)`}>
        <animateMotion dur="9s" repeatCount="indefinite" path={ribbons[0]} />
      </circle>
      <circle r="2.6" fill={`url(#${id}-dot)`} opacity="0.85">
        <animateMotion dur="12s" repeatCount="indefinite" path={ribbons[1]} begin="-3s" />
      </circle>
      <circle r="2.2" fill={`url(#${id}-dot)`} opacity="0.7">
        <animateMotion dur="14s" repeatCount="indefinite" path={ribbons[2]} begin="-6s" />
      </circle>
    </svg>
  );
}
