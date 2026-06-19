export default function Spinner({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-400">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-slate-200 border-t-primary" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export const EmptyState = ({ icon: Icon, title, hint }) => (
  <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
    {Icon && (
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon size={26} />
      </div>
    )}
    <p className="mt-1 font-semibold text-ink">{title}</p>
    {hint && <p className="max-w-xs text-sm text-slate-400">{hint}</p>}
  </div>
);
