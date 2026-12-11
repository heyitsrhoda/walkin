import DealTerms from "@/components/walkin/DealTerms";
import DealApproval from "@/components/walkin/DealApproval";
import PaymentRecord from "@/components/walkin/PaymentRecord";
import CreatorWalkIns from "@/components/walkin/CreatorWalkIns";
import ActiveCodeRow from "@/components/walkin/ActiveCodeRow";
import DealConversation from "@/components/walkin/DealConversation";
import DealIdentity from "@/components/walkin/DealIdentity";
import DealTermsStrip from "@/components/walkin/DealTermsStrip";
import { shortDate } from "@/lib/format";

export default function InboxDeal({ deal, publisher }) {
  const agreed = Boolean(deal.final_price);

  return (
    <article className="overflow-hidden rounded-3xl border border-border/80 bg-card">
      <DealIdentity
        name={publisher?.name || "Your profile"}
        handle={publisher?.handle}
        type={publisher?.type}
        followers={publisher?.audience_size}
        neighborhood={publisher?.neighborhood}
        status={deal.status}
        reason={deal.reason}
        context={`${deal.business_name || "A local business"} · ${shortDate(deal.created_date)}`}
      />

      <div className="space-y-3 px-5 py-4 sm:px-6">
        {agreed ? (
          <DealTermsStrip deal={deal} />
        ) : (
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            {deal.reason || "No deal."}
          </p>
        )}
        {deal.status === "Active" ? <ActiveCodeRow deal={deal} /> : null}
      </div>

      <DealConversation messages={deal.messages} publisherName={publisher?.name} />

      {deal.status === "Active" ? (
        <div className="border-t border-border/60 px-5 py-4 sm:px-6">
          <PaymentRecord deal={deal} />
          <CreatorWalkIns deal={deal} />
        </div>
      ) : null}

      <footer className="border-t border-border/60 bg-secondary/30 px-5 py-4 sm:px-6">
        {agreed ? (
          <>
            <DealTerms deal={deal} />
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{deal.reason}</p>
          </>
        ) : null}

        {deal.status === "Waiting for approval" ? (
          <DealApproval deal={deal} side="creator" className="mt-4 border-t border-border/60 pt-4" />
        ) : null}
      </footer>
    </article>
  );
}