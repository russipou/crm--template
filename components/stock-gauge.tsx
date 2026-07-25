export function StockGauge({
  qty,
  reorderLevel,
  unit,
}: {
  qty: number;
  reorderLevel: number;
  unit: string;
}) {
  const ratio = reorderLevel > 0 ? qty / (reorderLevel * 2) : qty > 0 ? 1 : 0;
  const pct = Math.max(4, Math.min(100, ratio * 100));

  let tone: 'low' | 'ok' | 'good' = 'good';
  if (qty <= reorderLevel) tone = 'low';
  else if (qty <= reorderLevel * 1.5) tone = 'ok';

  const barColor =
    tone === 'low' ? 'bg-rust-500' : tone === 'ok' ? 'bg-amber-500' : 'bg-forest-500';
  const textColor =
    tone === 'low' ? 'text-rust-500' : tone === 'ok' ? 'text-amber-500' : 'text-forest-500';

  return (
    <div className="flex items-center gap-2 min-w-[130px]">
      <div className="w-16 h-1.5 rounded-full bg-line overflow-hidden">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`font-mono text-xs ${textColor}`}>
        {qty} {unit}
      </span>
    </div>
  );
}
