import MessageThread from "@/components/walkin/MessageThread";
import { compact, price, typeLabel } from "@/lib/format";

export default function DealCard({ deal }) {
  const outlet = deal.outlet ?? {};
  const approved = deal.status === "Approved";

  const meta = [
    typeLabel(outlet.type),
    outlet.neighborhood,
    outlet.audience_size ? `${compact(outlet.audience_size)} reach` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="overflow-hidden rounded-3xl border border-border/80 bg-card">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 px-6 py-5">
        <div>
          <h3 className="font-display text-2xl leading-none tracking-tight text-foreground">
            {deal.publisher}
          </h3>
          {meta ? (
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {meta}
            </p>
          ) : null}
        </div>
        {outlet.asking_price ? (
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Asks {price(outlet.asking_price)} / walk-in
          </p>
        ) : null}
      </header>

      <div className="px-6 py-6">
        <MessageThread messages={deal.messages} publisherName={deal.publisher} />
      </div>

      <footer className="border-t border-border/60 bg-secondary/30 px-6 py-5">
        {approved ? (
          <>
            <p className="text-sm font-medium text-foreground">
              ✅ Deal: {price(deal.final_price)} per walk-in · up to {deal.cap} walk-ins
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{deal.reason}</p>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-foreground/90">❌ {deal.reason}</p>
        )}
      </footer>
    </article>
  );
}