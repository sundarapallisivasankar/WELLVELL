import { FiStar } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import GlassCard from '@/components/ui/GlassCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useFetchData } from '@/hooks/useFetchData';
import { getTestimonials } from '@/services/contentService';
import { fallbackTestimonials } from '@/data/fallbackData';

// Each column auto-scrolls at its own speed, offset from the others,
// so the three columns drift past each other rather than moving in
// lockstep - closer to a brick wall than a synced carousel.
const COLUMN_DURATIONS = [34, 42, 38];

function TestimonialCard({ testimonial }) {
  return (
    <GlassCard as="div" interactive={false} hoverTrace={false} className="p-6">
      <div className="flex gap-1 mb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <FiStar key={i} size={13} className={i < testimonial.rating ? 'text-trace-400 fill-trace-400' : 'text-slate-700'} />
        ))}
      </div>
      <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-display">
        &ldquo;{testimonial.review}&rdquo;
      </p>
      <div className="mt-5 flex items-center gap-3">
        <div className="h-9 w-9 flex-shrink-0 rounded-full bg-signal-600 flex items-center justify-center font-mono text-xs text-white font-semibold">
          {testimonial.clientName.charAt(0)}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-100">{testimonial.clientName}</p>
          <p className="text-xs text-slate-500">
            {testimonial.role}{testimonial.company ? `, ${testimonial.company}` : ''}
          </p>
        </div>
      </div>
    </GlassCard>
  );
}

function TestimonialColumn({ items, duration }) {
  // Doubled so the track can loop seamlessly: animating from 0% to
  // -50% (the height of one copy) snaps back to an identical frame.
  const doubled = [...items, ...items];

  return (
    <div className="testimonial-column relative h-[560px] overflow-hidden">
      <div
        className="testimonial-track flex flex-col gap-5"
        style={{ animationDuration: `${duration}s` }}
      >
        {doubled.map((t, i) => (
          <TestimonialCard key={`${t._id}-${i}`} testimonial={t} />
        ))}
      </div>
    </div>
  );
}

export default function Testimonials() {
  const { data: testimonials, loading } = useFetchData(getTestimonials, fallbackTestimonials);
  if (!loading && testimonials.length === 0) return null;

  // Rotate the same set into three differently-ordered columns so
  // each one feels distinct rather than repeating in sync.
  const columns = loading
    ? []
    : [0, 1, 2].map((offset) => {
        const rotated = [...testimonials.slice(offset), ...testimonials.slice(0, offset)];
        return rotated.length >= 3 ? rotated : [...rotated, ...rotated];
      });

  return (
    <section id="testimonials" className="section-pad py-24 lg:py-32 overflow-hidden">
      <SectionHeading eyebrow="Client Words" title="What clients say after we ship" />

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-14 max-w-5xl mx-auto">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-14 max-w-5xl mx-auto">
          {columns.map((items, i) => (
            <TestimonialColumn
              key={i}
              items={items}
              duration={COLUMN_DURATIONS[i % COLUMN_DURATIONS.length]}
            />
          ))}
        </div>
      )}
    </section>
  );
}
