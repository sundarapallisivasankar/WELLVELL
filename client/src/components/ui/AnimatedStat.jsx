import { useCountUp } from '@/hooks/useCountUp';

export default function AnimatedStat({ value, suffix = '', label }) {
  const { ref, value: current } = useCountUp(value);
  return (
    <div ref={ref} className="flex flex-col items-center text-center gap-1.5">
      <span className="font-mono text-3xl sm:text-4xl font-semibold gradient-text">
        {current}
        {suffix}
      </span>
      <span className="text-xs sm:text-sm uppercase tracking-wide text-slate-400">{label}</span>
    </div>
  );
}
