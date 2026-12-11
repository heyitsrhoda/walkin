import { cash } from "@/lib/fees";

export default function PaymentRecord({ deal }) {
  const fee = Number(deal.content_fee) || 0;
  const business = deal.business_name || "Golden Hour Coffee";

  return (
    <div className="mt-3 rounded-xl border border-border/70 bg-card px-3.5 py-3">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
        <p className="text-[12.5px] leading-relaxed text-foreground">
          {business} paid the {cash(fee)} content fee.
        </p>
        <span className="rounded-full border border-border bg-secondary px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted-foreground">
          demo · simulated
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
        No card was charged. WalkIn keeps 10% of every payment; the rest goes to the creator.
      </p>
    </div>
  );
}