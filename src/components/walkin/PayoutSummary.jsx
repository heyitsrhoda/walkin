import { cash, netOf, spendOf, takeOf } from "@/lib/fees";

export default function PayoutSummary({ deal, walkIns = 0 }) {
  const price = Number(deal.final_price) || 0;
  const fee = Number(deal.content_fee) || 0;
  const cap = Number(deal.cap) || 0;
  const counted = Math.min(Math.max(0, Number(walkIns) || 0), cap);
  const total = spendOf(deal, counted);
  const share = cap > 0 ? Math.min(100, (counted / cap) * 100) : 0;

  return (
    <div className="mt-3 rounded-xl border border-border/70 bg-card px-3.5 py-3">
      <p className="text-[11.5px] leading-relaxed text-muted-foreground">
        {cash(fee)} content fee + {counted} walk-in{counted === 1 ? "" : "s"} × {cash(price)} ={" "}
        {cash(total)}
      </p>

      <div className="mt-2 flex items-baseline justify-between gap-3 text-[11.5px] text-muted-foreground">
        <span>WalkIn fee (10%)</span>
        <span className="tabular-nums">−{cash(takeOf(total))}</span>
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-border/60 pt-2">
        <span className="text-[12px] font-medium text-foreground">You receive</span>
        <span className="font-display text-xl leading-none tracking-tight text-foreground tabular-nums">
          {cash(netOf(total))}
        </span>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
      </div>
    </div>
  );
}