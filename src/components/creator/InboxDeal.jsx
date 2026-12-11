import MessageThread from "@/components/walkin/MessageThread";
import { price, shortDate } from "@/lib/format";

export default function InboxDeal({ deal, publisherName }) {
  const approved = deal.status === "Approved";

  return (
    <article className="overflow-hidden rounded-3xl border border-border/80 bg-card">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 px-6 py-5">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            {deal.business_name || "A local business"} · {shortDate(deal.created_date)}
          </p>
          <h2 className="mt-2 font-display text-2xl leading-none tracking-tight text-foreground">
            {approved ? `${price(deal.final_price)} per walk-in` : "No deal"}
          </h2>
        </div>
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
          {approved ? `${deal.cap} walk-ins max` : "Passed"}
        </p>
      </header>

      <div className="px-6 py-6">
        <MessageThread
          messages={deal.messages}
          publisherName={publisherName}
          publisherLabel={publisherName}
        />
      </div>

      <footer className="border-t border-border/60 bg-secondary/30 px-6 py-5">
        <p className="text-[13px] leading-relaxed text-muted-foreground">{deal.reason}</p>
        {approved && deal.promo_code ? (
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground">
            {deal.promo_code}
          </p>
        ) : null}
      </footer>
    </article>
  );
}