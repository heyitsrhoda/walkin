import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import MessageThread from "@/components/walkin/MessageThread";
import LiveNegotiation from "@/components/walkin/LiveNegotiation";
import DealTerms from "@/components/walkin/DealTerms";
import DealApproval from "@/components/walkin/DealApproval";
import DealResultBadge from "@/components/walkin/DealResultBadge";
import GuardrailCheck from "@/components/walkin/GuardrailCheck";
import WalkInLedger from "@/components/walkin/WalkInLedger";
import ActiveDealTools from "@/components/walkin/ActiveDealTools";
import { STATUS_TONE, compact, price, typeLabel } from "@/lib/format";

export default function DealCard({ deal, runId, budget, onLiveDeal }) {
  const [playing, setPlaying] = useState(false);
  const [decided, setDecided] = useState(null);
  const current = decided ?? deal;
  const outlet = current.outlet ?? {};
  const tone = STATUS_TONE[current.status] || STATUS_TONE.Rejected;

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
            {current.publisher}
          </h3>
          {meta ? (
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {meta}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${tone}`}
          >
            {current.status}
          </span>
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
        <MessageThread messages={current.messages} publisherName={current.publisher} />
      </div>

      <footer className="border-t border-border/60 bg-secondary/30 px-6 py-5">
        <DealResultBadge deal={current} />
        {current.final_price ? (
          <div className="mt-4">
            <DealTerms deal={current} />
          </div>
        ) : null}
        <GuardrailCheck deal={current} budget={budget} />

        {current.status === "Waiting for approval" ? (
          <DealApproval
            deal={current}
            side="business"
            onChange={setDecided}
            className="mt-4 border-t border-border/60 pt-4"
          />
        ) : null}

        {current.status === "Active" ? (
          <>
            <ActiveDealTools deal={current} />
            <WalkInLedger deal={current} />
          </>
        ) : null}
      </footer>

      {playing ? (
        <LiveNegotiation
          publisher={outlet}
          publisherName={current.publisher}
          runId={runId}
          budget={budget}
          onDeal={onLiveDeal}
          onClose={() => setPlaying(false)}
        />
      ) : null}
    </article>
  );
}