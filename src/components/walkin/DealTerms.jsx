import { cash, netOf, takeOf } from "@/lib/fees";
import { price } from "@/lib/format";

function Row({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <span className="text-[12px] text-muted-foreground">{label}</span>
      <span className="text-right text-[12.5px] font-medium tabular-nums text-foreground">
        {value}
      </span>
    </div>
  );
}

export default function DealTerms({ deal }) {
  const maxTotal = Number(deal.max_total) || 0;

  return (
    <div className="mt-3 divide-y divide-border/50 border-y border-border/50">
      <Row label="Content fee (paid regardless)" value={cash(deal.content_fee)} />
      <Row label="Price per walk-in" value={price(deal.final_price)} />
      <Row label="Walk-in cap" value={`${deal.cap ?? 0} walk-ins`} />
      <Row label="Perk at the door" value={deal.perk || "A perk at the door"} />
      <Row label="Max total cost" value={cash(maxTotal)} />
      <Row label="WalkIn fee (10%)" value={`−${cash(takeOf(maxTotal))}`} />
      <Row label="Creator receives" value={cash(netOf(maxTotal))} />
    </div>
  );
}