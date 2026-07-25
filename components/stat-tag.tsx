export function StatTag({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="stat-tag">
      <p className="text-[11px] uppercase tracking-widest text-muted">{label}</p>
      <p className="font-display text-3xl text-ink mt-1">{value}</p>
      {hint && <p className="text-xs text-muted mt-1">{hint}</p>}
    </div>
  );
}
