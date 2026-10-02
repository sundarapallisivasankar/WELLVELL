import { useEffect, useRef } from 'react';

export default function ParticleField({ className = '' }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const context = canvas.getContext('2d', { alpha: true });
    let frame; let visible = true; let width = 0; let height = 0;
    const particles = Array.from({ length: 34 }, (_, index) => ({
      x: (index * 67 % 101) / 101, y: (index * 43 % 97) / 97,
      vx: ((index % 5) - 2) * 0.000035, vy: (((index + 2) % 5) - 2) * 0.000025,
      radius: 0.7 + (index % 3) * 0.45,
    }));
    const resize = () => {
      const rect = canvas.getBoundingClientRect(); const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width; height = rect.height; canvas.width = width * ratio; canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = () => {
      context.clearRect(0, 0, width, height);
      particles.forEach((particle, index) => {
        particle.x = (particle.x + particle.vx + 1) % 1; particle.y = (particle.y + particle.vy + 1) % 1;
        const x = particle.x * width; const y = particle.y * height;
        context.beginPath(); context.arc(x, y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = index % 4 ? 'rgba(127,230,217,.32)' : 'rgba(255,255,255,.42)'; context.fill();
        particles.slice(index + 1).forEach((other) => {
          const ox = other.x * width; const oy = other.y * height; const distance = Math.hypot(x - ox, y - oy);
          if (distance < 105) { context.beginPath(); context.moveTo(x, y); context.lineTo(ox, oy); context.strokeStyle = `rgba(45,212,192,${(1 - distance / 105) * .09})`; context.stroke(); }
        });
      });
      if (visible) frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) { cancelAnimationFrame(frame); draw(); } else cancelAnimationFrame(frame); });
    resize(); observer.observe(canvas); window.addEventListener('resize', resize); draw();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className={`pointer-events-none ${className}`} aria-hidden="true" />;
}
