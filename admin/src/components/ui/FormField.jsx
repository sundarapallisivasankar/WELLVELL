export const inputClass = 'input-field';

export default function FormField({ label, required, error, children, hint }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-slate-300">
        {label} {required && <span className="text-signal-400">*</span>}
      </span>
      {children}
      {hint && !error && <span className="text-xs text-slate-500">{hint}</span>}
      {error && <span className="text-xs text-red-400">{error}</span>}
    </label>
  );
}
