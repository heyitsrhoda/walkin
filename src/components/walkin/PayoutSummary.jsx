const cash = (value) =>
  `$${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export default function PayoutSummary({ deal, walkIns = 0 }) {
  const cap = Number(deal.cap) || 0;
  const price = Number(deal.final_price) || 0;
  const fee = Number(deal.content_fee) || 0;
  const counted = Math.min(walkIns, cap);
  const owed = fee + counted * price;
  const share = cap > 0 ? Math.min(100, (counted / cap) * 100) : 0;

  return (
    <div className="rounded-2xl border border-border/70 bg-background/60 px-4 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
          Owed to {deal.publisher}
        </p>
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground tabular-nums">
          {counted} / {cap} walk-ins
        </p>
      </div>

      <p className="mt-2 font-display text-3xl leading-none tracking-tight text-foreground tabular-nums">
        {cash(owed)}
      </p>
      <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
        {cash(fee)} content fee + {counted} walk-ins × {cash(price)} = {cash(owed)} owed to{" "}
        {deal.publisher}.
      </p>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
      </div>
    </div>
  );
}