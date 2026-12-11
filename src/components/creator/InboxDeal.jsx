import { useState } from "react";
import MessageThread from "@/components/walkin/MessageThread";
import DealTerms from "@/components/walkin/DealTerms";
import DealApproval from "@/components/walkin/DealApproval";
import PromoCodeCard from "@/components/walkin/PromoCodeCard";
import WalkInLedger from "@/components/walkin/WalkInLedger";
import { STATUS_TONE, price, shortDate } from "@/lib/format";

export default function InboxDeal({ deal, publisherName }) {
  const [decided, setDecided] = useState(null);
  const current = decided ?? deal;
  const agreed = Boolean(current.final_price);
  const tone = STATUS_TONE[current.status] || STATUS_TONE.Rejected;

  return (
    <article className="overflow-hidden rounded-3xl border border-border/80 bg-card">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 px-6 py-5">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            {current.business_name || "A local business"} · {shortDate(current.created_date)}
          </p>
          <h2 className="mt-2 font-display text-2xl leading-none tracking-tight text-foreground">
            {agreed ? `${price(current.final_price)} per walk-in` : "No deal"}
          </h2>
        </div>
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${tone}`}
        >
          {current.status}
        </span>
      </header>

      {current.status === "Active" ? (
        <div className="px-6 pt-6">
          <PromoCodeCard deal={current} />
        </div>
      ) : null}

      <div className="px-6 py-6">
        <MessageThread
          messages={current.messages}
          publisherName={publisherName}
          publisherLabel={publisherName}
        />
      </div>

      <footer className="border-t border-border/60 bg-secondary/30 px-6 py-5">
        {agreed ? <DealTerms deal={current} /> : null}
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{current.reason}</p>
        {current.status === "Active" ? <WalkInLedger deal={current} /> : null}

        {current.status === "Waiting for approval" ? (
          <DealApproval
            deal={current}
            side="creator"
            onChange={setDecided}
            className="mt-4 border-t border-border/60 pt-4"
          />
        ) : null}
      </footer>
    </article>
  );
}