// Hexagonal "circuit node" mark - three traces meeting at a center
// via, echoing the PCB motif used throughout the site. Doubles as
// the favicon shape (see public/favicon.svg / public/logo.svg).
export default function Logo({ className = 'h-8 w-8', showWordmark = true, wordmarkClassName = '' }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2F5DFF" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <path
          d="M20 2 L35.3 11 V29 L20 38 L4.6 29 V11 Z"
          stroke="url(#logoGrad)"
          strokeWidth="2"
          fill="none"
        />
        <circle cx="20" cy="20" r="3.5" fill="url(#logoGrad)" />
        <path d="M20 6.5V16.5" stroke="url(#logoGrad)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M31 27L22.5 22" stroke="url(#logoGrad)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M9 27L17.5 22" stroke="url(#logoGrad)" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="20" cy="6.5" r="1.6" fill="#67e8f9" />
        <circle cx="31" cy="27" r="1.6" fill="#a78bfa" />
        <circle cx="9" cy="27" r="1.6" fill="#6b8bff" />
      </svg>
      {showWordmark && (
        <span className={`font-display font-semibold text-lg tracking-tight text-slate-50 dark:text-slate-50 ${wordmarkClassName}`}>
          Nexbuild<span className="text-trace-400">.</span>
        </span>
      )}
    </div>
  );
}
