import { cash } from "@/lib/fees";
import { price } from "@/lib/format";

// The three numbers a finished deal is judged on.
export default function DealTermsStrip({ deal }) {
  if (!deal.final_price) return null;

  const cells = [
    { label: "Content fee", value: cash(deal.content_fee) },
    { label: "Per walk-in", value: price(deal.final_price) },
    { label: "Cap", value: `${deal.cap ?? 0}` },
  ];

  return (
    <div className="grid grid-cols-3 gap-2">
      {cells.map((cell) => (
        <div
          key={cell.label}
          className="rounded-xl border border-border/60 bg-secondary/30 px-2.5 py-2"
        >
          <p className="font-mono text-[8px] uppercase leading-tight tracking-[0.12em] text-muted-foreground">
            {cell.label}
          </p>
          <p className="mt-1 font-display text-[17px] leading-none tracking-tight text-foreground tabular-nums">
            {cell.value}
          </p>
        </div>
      ))}
    </div>
  );
}