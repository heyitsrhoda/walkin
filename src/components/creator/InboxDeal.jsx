import MessageThread from "@/components/walkin/MessageThread";
import DealTerms from "@/components/walkin/DealTerms";
import DealApproval from "@/components/walkin/DealApproval";
import PaymentRecord from "@/components/walkin/PaymentRecord";
import PromoCodeCard from "@/components/walkin/PromoCodeCard";
import WalkInLedger from "@/components/walkin/WalkInLedger";
import { STATUS_TONE, price, shortDate } from "@/lib/format";

export default function InboxDeal({ deal, publisherName }) {
  const agreed = Boolean(deal.final_price);
  const tone = STATUS_TONE[deal.status] || STATUS_TONE.Rejected;

  return (
    <article className="overflow-hidden rounded-3xl border border-border/80 bg-card">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 px-5 py-5 sm:px-6">
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            {deal.business_name || "A local business"} · {shortDate(deal.created_date)}
          </p>
          <h2 className="mt-2 font-display text-2xl leading-none tracking-tight text-foreground">
            {agreed ? `${price(deal.final_price)} per walk-in` : "No deal"}
          </h2>
        </div>
        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${tone}`}
        >
          {deal.status}
        </span>
      </header>

      {deal.status === "Active" ? (
        <div className="px-5 pt-5 sm:px-6 sm:pt-6">
          <PaymentRecord deal={deal} />
          <div className="mt-4">
            <PromoCodeCard deal={deal} />
          </div>
          <WalkInLedger deal={deal} viewer="creator" />
        </div>
      ) : null}

      <div className="px-5 py-6 sm:px-6">
        <MessageThread messages={deal.messages} publisherName={publisherName} />
      </div>

      <footer className="border-t border-border/60 bg-secondary/30 px-5 py-5 sm:px-6">
        {agreed ? <DealTerms deal={deal} /> : null}
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{deal.reason}</p>

        {deal.status === "Waiting for approval" ? (
          <DealApproval
            deal={deal}
            side="creator"
            className="mt-4 border-t border-border/60 pt-4"
          />
        ) : null}
      </footer>
    </article>
  );
}