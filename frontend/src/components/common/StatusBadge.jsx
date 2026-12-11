export function StatusBadge({ tone = "slate", children, className = "" }) {
  const toneClasses = {
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
    rose: "bg-rose-50 text-rose-700 ring-rose-600/20",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
    slate: "bg-slate-100 text-slate-700 ring-slate-600/15",
    dark: "bg-slate-900/85 text-white ring-white/15 backdrop-blur-sm",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        toneClasses[tone] || toneClasses.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}
