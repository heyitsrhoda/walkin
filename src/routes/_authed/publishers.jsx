import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PublisherCard from "@/components/walkin/PublisherCard";
import NegotiateDialog from "@/components/walkin/NegotiateDialog";
import { cn } from "@/lib/utils";

const FILTERS = [
  { key: "all", label: "All outlets" },
  { key: "newsletter", label: "Newsletters" },
  { key: "podcast", label: "Podcasts" },
  { key: "instagram", label: "Instagram" },
];

export const Route = createFileRoute("/_authed/publishers")({
  head: () => ({ meta: [{ title: "Publisher desk — WalkIn" }] }),
  component: PublishersPage,
});

function PublishersPage() {
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState(null);

  const { data: publishers = [], isLoading } = useQuery({
    queryKey: ["publishers", filter],
    queryFn: async () => {
      const page = await base44.entities.Publisher.filter(
        filter === "all" ? {} : { type: filter },
        { sort: "-audience_size", limit: 50 },
      );
      return page.items ?? page;
    },
  });

  return (
    <div className="space-y-8">
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          The publisher desk
        </p>
        <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1] tracking-[-0.02em] text-foreground">
          The people your neighbors <span className="italic text-accent">already trust.</span>
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          Every outlet here sells walk-ins, not impressions. Set the most you'll pay and let your media
          buyer handle the rest.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => setFilter(option.key)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-[13px] transition",
              filter === option.key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-foreground/25 hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-[268px] animate-pulse rounded-2xl border border-border/60 bg-card/60" />
          ))}
        </div>
      ) : publishers.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {publishers.map((publisher) => (
            <PublisherCard key={publisher.id} publisher={publisher} onNegotiate={setActive} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
          <p className="font-display text-2xl tracking-tight text-foreground">No outlets here yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Try another type of outlet. Your media buyer is still finding new ones in the neighborhood.
          </p>
        </div>
      )}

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