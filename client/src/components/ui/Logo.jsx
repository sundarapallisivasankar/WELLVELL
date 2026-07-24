// The Wellvell mark - a W merging into a flowing checkmark, in the
// brand's deep-green-to-teal gradient. Rendered from the supplied
// brand asset (public/logo-mark.png) rather than redrawn as SVG, so
// it stays pixel-true to the actual logo at every size.
export default function Logo({ className = 'h-9 w-auto', showWordmark = true, wordmarkClassName = '' }) {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src="/logo-mark.png"
        alt="Wellvell"
        className={`${className} object-contain drop-shadow-[0_0_10px_rgba(45,212,192,0.25)]`}
      />
      {showWordmark && (
        <span className={`font-display font-semibold text-lg tracking-tight text-slate-50 ${wordmarkClassName}`}>
          Wellvell
        </span>
      )}
    </div>
  );
}
