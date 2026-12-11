import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PublisherCard from "@/components/walkin/PublisherCard";
import StatCard from "@/components/walkin/StatCard";
import DealRow from "@/components/walkin/DealRow";
import NegotiateDialog from "@/components/walkin/NegotiateDialog";
import { compact, price, spend } from "@/lib/format";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Overview — WalkIn" }] }),
  component: OverviewPage,
});

function OverviewPage() {
  const [active, setActive] = useState(null);

  const { data: publishers = [], isLoading: loadingPublishers } = useQuery({
    queryKey: ["publishers", "desk"],
    queryFn: async () => {
      const page = await base44.entities.Publisher.list({ sort: "-audience_size", limit: 100 });
      return page.items ?? page;
    },
  });

  const { data: deals = [], isLoading: loadingDeals } = useQuery({
    queryKey: ["deals"],
    queryFn: async () => {
      const page = await base44.entities.Deal.list({ sort: "-created_date", limit: 100 });
      return page.items ?? page;
    },
  });

  const approved = deals.filter((deal) => deal.status === "Approved");
  const avgPrice = approved.length
    ? approved.reduce((sum, deal) => sum + (Number(deal.final_price) || 0), 0) / approved.length
    : 0;
  const committed = approved.reduce(
    (sum, deal) => sum + (Number(deal.final_price) || 0) * (Number(deal.cap) || 0),
    0,
  );
  const reach = publishers.reduce((sum, publisher) => sum + (Number(publisher.audience_size) || 0), 0);
  const desk = publishers.slice(0, 6);
  const recentDeals = deals.slice(0, 5);

  return (
    <div className="space-y-16">
      <section>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
          Park Slope · Brooklyn · Restaurants &amp; cafés
        </p>
        <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[0.95] tracking-[-0.02em] text-foreground">
          Stop buying views. <span className="italic text-accent">Buy walk-ins.</span>
        </h1>
        <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          WalkIn is the AI media buyer for neighborhood restaurants and cafés. It sits down with the
          newsletters, podcasts and creators your neighbors already follow, argues the price down, and
          pays only for the customers who walk through your door.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/publishers"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
          >
            Open the publisher desk
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/deals"
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm text-foreground transition hover:border-foreground/25"
          >
            See your deals
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Deals in flight"
          value={String(deals.length)}
          note={`${approved.length} approved · ${deals.length - approved.length} declined`}
        />
        <StatCard label="Avg price / walk-in" value={price(avgPrice)} note="What you pay per redeemed code" />
        <StatCard label="Committed spend" value={spend(committed)} note="Only charged per redeemed code" />
        <StatCard
          label="Reach on the desk"
          value={compact(reach)}
          note={`Neighbors across ${publishers.length} outlets`}
        />
      </section>

      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              01 — Publisher desk
            </p>
            <h2 className="mt-2 font-display text-3xl tracking-tight text-foreground">
              Who your neighbors listen to
            </h2>
          </div>
          <Link
            to="/publishers"
            className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground"
          >
            View all →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loadingPublishers
            ? Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[268px] animate-pulse rounded-2xl border border-border/60 bg-card/60"
                />
              ))
            : desk.map((publisher) => (
                <PublisherCard key={publisher.id} publisher={publisher} onNegotiate={setActive} />
              ))}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              02 — Deals
            </p>
            <h2 className="mt-2 font-display text-3xl tracking-tight text-foreground">Recent deals</h2>
          </div>
          <Link
            to="/deals"
            className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground"
          >
            All deals →
          </Link>
        </div>

        {loadingDeals ? (
          <div className="mt-5 space-y-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="h-[68px] animate-pulse rounded-xl border border-border/60 bg-card/60" />
            ))}
          </div>
        ) : recentDeals.length ? (
          <div className="mt-5 divide-y divide-border/60 rounded-2xl border border-border/80 bg-background/60 p-1.5">
            {recentDeals.map((deal) => (
              <DealRow key={deal.id} deal={deal} />
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
            <p className="font-display text-2xl tracking-tight text-foreground">No deals yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Pick an outlet above and your media buyer will come back with a price per walk-in.
            </p>
          </div>
        )}
      </section>

      <NegotiateDialog
        publisher={active}
        open={!!active}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
      />
    </div>
  );
}