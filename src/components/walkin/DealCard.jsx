import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import MessageThread from "@/components/walkin/MessageThread";
import LiveNegotiation from "@/components/walkin/LiveNegotiation";
import { compact, price, typeLabel } from "@/lib/format";

export default function DealCard({ deal, runId, budget, onLiveDeal }) {
  const [playing, setPlaying] = useState(false);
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

        <div className="flex flex-col items-start gap-2 sm:items-end">
          {outlet.asking_price ? (
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Asks {price(outlet.asking_price)} / walk-in
            </p>
          ) : null}
          {outlet.id ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPlaying(true)}
              className="rounded-full text-[12px]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Play this publisher
            </Button>
          ) : null}
        </div>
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

      {playing ? (
        <LiveNegotiation
          publisher={outlet}
          publisherName={deal.publisher}
          runId={runId}
          budget={budget}
          onDeal={onLiveDeal}
          onClose={() => setPlaying(false)}
        />
      ) : null}
    </article>
  );
}