import { useId } from 'react';

/**
 * Decorative animated PCB-trace background: nodes connected by thin
 * lines, with a slow pulse traveling along a couple of traces.
 * Used behind the Hero and the intro loader. Pure SVG/CSS so it's
 * cheap to render and respects the site-wide reduced-motion rule.
 */
export default function CircuitBackground({ className = '' }) {
  const id = useId();
  const nodes = [
    [80, 90], [260, 60], [420, 140], [610, 70], [760, 160],
    [140, 260], [340, 300], [560, 320], [720, 280],
    [60, 420], [300, 460], [500, 440], [700, 480],
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 4], [1, 6], [2, 6], [5, 6], [6, 7], [7, 8], [3, 8],
    [5, 9], [6, 10], [7, 11], [8, 12],
  ];

  return (
    <svg
      className={`pointer-events-none select-none ${className}`}
      viewBox="0 0 800 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-line`} x1="0" y1="0" x2="800" y2="520" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2F5DFF" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={`${id}-node`}>
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="100%" stopColor="#2F5DFF" />
        </radialGradient>
      </defs>

      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a][0]} y1={nodes[a][1]}
          x2={nodes[b][0]} y2={nodes[b][1]}
          stroke={`url(#${id}-line)`}
          strokeWidth="1"
        />
      ))}

      {/* Two "signal pulses" traveling along traces for ambient motion */}
      <circle r="3" fill="#67e8f9">
        <animateMotion dur="6s" repeatCount="indefinite" path="M80,90 L260,60 L420,140 L610,70 L760,160" />
      </circle>
      <circle r="2.5" fill="#a78bfa">
        <animateMotion dur="8s" repeatCount="indefinite" path="M60,420 L140,260 L340,300 L560,320 L700,480" />
      </circle>

      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3.2 : 2.2} fill={`url(#${id}-node)`} opacity="0.85" />
      ))}
    </svg>
  );
}
