import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import LiveNegotiation from "@/components/walkin/LiveNegotiation";
import DealTerms from "@/components/walkin/DealTerms";
import DealApproval from "@/components/walkin/DealApproval";
import GuardrailCheck from "@/components/walkin/GuardrailCheck";
import ActiveDealTools from "@/components/walkin/ActiveDealTools";
import ActiveCodeRow from "@/components/walkin/ActiveCodeRow";
import DealConversation from "@/components/walkin/DealConversation";
import DealIdentity from "@/components/walkin/DealIdentity";
import DealTermsStrip from "@/components/walkin/DealTermsStrip";

export default function DealCard({ deal, runId, budget, onLiveDeal }) {
  const [playing, setPlaying] = useState(false);
  const current = deal;
  const outlet = current.outlet ?? {};
  const agreed = Boolean(current.final_price);

  return (
    <article className="overflow-hidden rounded-3xl border border-border/80 bg-card">
      <DealIdentity
        name={current.publisher}
        handle={outlet.handle}
        type={outlet.type}
        followers={outlet.audience_size}
        neighborhood={outlet.neighborhood}
        status={current.status}
        reason={current.reason}
        actions={
          outlet.id ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPlaying(true)}
              className="rounded-full text-[11px]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Play this publisher
            </Button>
          ) : null
        }
      />

      <div className="space-y-3 px-5 py-4 sm:px-6">
        {agreed ? (
          <DealTermsStrip deal={current} />
        ) : (
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            {current.reason || "No deal."}
          </p>
        )}
        {current.status === "Active" ? <ActiveCodeRow deal={current} canConfirm /> : null}
      </div>

      <DealConversation messages={current.messages} publisherName={current.publisher} />

      <footer className="border-t border-border/60 bg-secondary/30 px-5 py-4 sm:px-6">
        {agreed ? <DealTerms deal={current} /> : null}
        <GuardrailCheck deal={current} budget={budget} />

        {current.status === "Waiting for approval" ? (
          <DealApproval
            deal={current}
            side="business"
            className="mt-4 border-t border-border/60 pt-4"
          />
        ) : null}

        {current.status === "Active" ? <ActiveDealTools deal={current} /> : null}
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