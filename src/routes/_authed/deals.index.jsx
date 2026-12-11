import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import DealRow from "@/components/walkin/DealRow";

export const Route = createFileRoute("/_authed/deals/")({
  head: () => ({ meta: [{ title: "Deals — WalkIn" }] }),
  component: DealsPage,
});

function DealsPage() {
  const { data: deals = [], isLoading } = useQuery({
    queryKey: ["deals"],
    queryFn: async () => {
      const page = await base44.entities.Deal.list({ sort: "-created_date", limit: 50 });
      return page.items ?? page;
    },
  });

  const approved = deals.filter((deal) => deal.status === "Approved").length;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Negotiations
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1] tracking-[-0.02em] text-foreground">
            Your deals
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            {deals.length
              ? `${deals.length} negotiated · ${approved} approved`
              : "Nothing booked yet."}
          </p>
        </div>
        <Link
          to="/publishers"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          Negotiate a new deal
        </Link>
      </header>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-[68px] animate-pulse rounded-xl border border-border/60 bg-card/60" />
          ))}
        </div>
      ) : deals.length ? (
        <div className="divide-y divide-border/60 rounded-2xl border border-border/80 bg-background/60 p-1.5">
          {deals.map((deal) => (
            <DealRow key={deal.id} deal={deal} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-20 text-center">
          <p className="font-display text-2xl tracking-tight text-foreground">No deals yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Pick an outlet from the publisher desk and your media buyer will come back with a price per
            walk-in.
          </p>
          <Link
            to="/publishers"
            className="mt-6 inline-flex rounded-full border border-border px-5 py-2.5 text-sm text-foreground transition hover:border-foreground/25"
          >
            Open the publisher desk
          </Link>
        </div>
      )}
    </div>
  );
}