import { price } from "@/lib/format";

export default function DealResultBadge({ deal }) {
  const agreed = deal.status === "Waiting for approval" || deal.status === "Active";

  if (agreed) {
    return (
      <div className="rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3">
        <p className="text-[13px] font-medium leading-relaxed text-foreground">
          ✅ Deal: {price(deal.content_fee)} content fee + {price(deal.final_price)} per walk-in, cap{" "}
          {deal.cap}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card px-4 py-3">
      <p className="text-[13px] font-medium leading-relaxed text-foreground">❌ No deal</p>
      {deal.reason ? (
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{deal.reason}</p>
      ) : null}
    </div>
  );
}