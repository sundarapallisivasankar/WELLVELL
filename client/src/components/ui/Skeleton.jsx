// Shimmer loading primitives. bg-white/10 is already remapped to a
// theme-appropriate tint in light mode by index.css's light-mode
// adaptation layer, so these need no dark:/light: variants of their own.

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-white/10 ${className}`} />;
}

// Matches the shape of a Services/Team/Testimonials/Project card
// (icon block + title + two text lines + a couple of pills) so the
// grid doesn't visibly reflow when real content replaces it.
export function CardSkeleton() {
  return (
    <div className="glass-card overflow-hidden h-[31rem]">
      <Skeleton className="aspect-[16/8] rounded-none" />
      <div className="p-6"><Skeleton className="h-3 w-24 mb-5" />
      <Skeleton className="h-5 w-2/3 mb-3" />
      <Skeleton className="h-3 w-full mb-2" />
      <Skeleton className="h-3 w-5/6 mb-5" />
      <div className="flex gap-1.5">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      </div>
    </div>
  );
}

// Matches ProjectCard.jsx's shape (image block + padded text below).
export function ProjectCardSkeleton() {
  return (
    <div className="glass-card p-0 overflow-hidden h-full">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="p-6">
        <Skeleton className="h-5 w-2/3 mb-3" />
        <Skeleton className="h-3 w-full mb-2" />
        <Skeleton className="h-3 w-4/5 mb-5" />
        <div className="flex gap-1.5">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-14 rounded-full" />
        </div>
      </div>
    </div>
  );
}

// One placeholder row for an admin data table.
export function RowSkeleton({ columns = 4 }) {
  return (
    <div className="flex items-center gap-4 py-3.5 px-2 border-b border-white/5">
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton key={i} className={`h-4 ${i === 0 ? 'w-1/4' : 'flex-1'}`} />
      ))}
    </div>
  );
}
