import { useEffect } from "react";
import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { creatorInbox } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import InboxDeal from "@/components/creator/InboxDeal";
import useLiveDeals from "@/hooks/useLiveDeals";

export const Route = createFileRoute("/_authed/creator/inbox")({
  beforeLoad: ({ context }) => {
    const type = context.user?.account_type;
    if (!type) throw redirect({ to: "/welcome" });
    if (type !== "creator") throw redirect({ to: "/" });
  },
  loader: () => creatorInbox(),
  validateSearch: (search) => ({
    deal: typeof search.deal === "string" ? search.deal : undefined,
  }),
  head: () => ({ meta: [{ title: "WalkIn — Deals inbox" }] }),
  component: InboxPage,
});

function InboxPage() {
  const { publisher, deals } = Route.useLoaderData();
  const { deal: focusDeal } = Route.useSearch();

  // A business approving a deal or confirming a walk-in shows up here without a reload.
  useLiveDeals();

  useEffect(() => {
    if (!focusDeal) return;
    document
      .getElementById(`deal-${focusDeal}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusDeal]);

  return (
    <div className="space-y-9">
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
          Creator
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.25rem,5.5vw,3.5rem)] leading-[0.95] tracking-[-0.02em] text-foreground">
          Deals inbox
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          {publisher
            ? `Every agent that negotiated with ${publisher.name}, thread included.`
            : "Finish your profile and business agents can start negotiating with you."}
        </p>
      </header>

      {!publisher ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
          <p className="font-display text-xl tracking-tight text-foreground">No profile yet.</p>
          <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
            Agents can only reach you once your profile is live.
          </p>
          <Button asChild className="mt-5 rounded-full">
            <Link to="/creator">Set up my profile</Link>
          </Button>
        </div>
      ) : deals.length ? (
        <div className="space-y-5">
          {deals.map((deal) => (
            <div key={deal.id} id={`deal-${deal.id}`}>
              <InboxDeal deal={deal} publisherName={publisher.name} />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
          <p className="font-display text-xl tracking-tight text-foreground">No offers yet.</p>
          <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
            When a business agent negotiates with {publisher.name}, the thread lands here.
          </p>
        </div>
      )}
    </div>
  );
}