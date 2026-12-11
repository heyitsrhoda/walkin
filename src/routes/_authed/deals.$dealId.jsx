import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import MessageThread from "@/components/walkin/MessageThread";
import DealVerdict from "@/components/walkin/DealVerdict";
import StatusBadge from "@/components/walkin/StatusBadge";
import { price, shortDate, spend, typeLabel } from "@/lib/format";

export const Route = createFileRoute("/_authed/deals/$dealId")({
  head: () => ({ meta: [{ title: "Deal — WalkIn" }] }),
  component: DealDetailPage,
});

function DealDetailPage() {
  const { dealId } = Route.useParams();

  const { data: deal, isLoading, isError } = useQuery({
    queryKey: ["deal", dealId],
    queryFn: () => base44.entities.Deal.get(dealId),
    retry: false,
  });

  const { data: publisher } = useQuery({
    queryKey: ["publisher", deal?.publisher_id],
    enabled: !!deal?.publisher_id,
    queryFn: () => base44.entities.Publisher.get(deal.publisher_id),
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-card/70" />
        <div className="h-24 animate-pulse rounded-2xl bg-card/70" />
        <div className="h-64 animate-pulse rounded-2xl bg-card/70" />
      </div>
    );
  }

  if (isError || !deal) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-20 text-center">
        <p className="font-display text-2xl tracking-tight text-foreground">This deal isn't here</p>
        <p className="mt-2 text-sm text-muted-foreground">It may have been removed.</p>
        <Link
          to="/deals"
          className="mt-6 inline-flex rounded-full border border-border px-5 py-2.5 text-sm text-foreground transition hover:border-foreground/25"
        >
          Back to deals
        </Link>
      </div>
    );
  }

  const approved = deal.status === "Approved";

  return (
    <div className="space-y-8">
      <Link
        to="/deals"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-3 w-3" />
        All deals
      </Link>

      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-[clamp(2rem,4.5vw,3rem)] leading-[1] tracking-[-0.02em] text-foreground">
            {deal.publisher}
          </h1>
          <StatusBadge status={deal.status} />
        </div>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Negotiated {shortDate(deal.created_date)}
          {publisher ? ` · ${typeLabel(publisher.type)} · ${publisher.neighborhood}` : ""}
        </p>
      </header>

      <dl className="grid grid-cols-2 gap-5 border-y border-border/70 py-5 sm:grid-cols-4">
        <div>
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            Per walk-in
          </dt>
          <dd className="mt-1.5 font-display text-2xl tabular-nums text-foreground">
            {approved ? price(deal.final_price) : "—"}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            Walk-ins
          </dt>
          <dd className="mt-1.5 font-display text-2xl tabular-nums text-foreground">
            {approved ? deal.cap : "—"}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            Max spend
          </dt>
          <dd className="mt-1.5 font-display text-2xl tabular-nums text-foreground">
            {approved ? spend(deal.final_price * deal.cap) : "—"}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            Their ask
          </dt>
          <dd className="mt-1.5 font-display text-2xl tabular-nums text-foreground">
            {publisher ? price(publisher.asking_price) : "—"}
          </dd>
        </div>
      </dl>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl tracking-tight text-foreground">The negotiation</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {deal.messages?.length || 0} messages
            </span>
          </div>
          <div className="mt-5 rounded-2xl border border-border/70 bg-background/60 p-4 sm:p-6">
            {deal.messages?.length ? (
              <MessageThread messages={deal.messages} publisherName={deal.publisher} />
            ) : (
              <p className="text-sm text-muted-foreground">No messages were recorded for this deal.</p>
            )}
          </div>
        </section>

        <DealVerdict deal={deal} publisher={publisher} />
      </div>
    </div>
  );
}