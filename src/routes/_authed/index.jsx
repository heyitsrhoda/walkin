import { useEffect, useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { findWalkins, latestPlan } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import BriefBox from "@/components/walkin/BriefBox";
import DealCard from "@/components/walkin/DealCard";
import PlanSummary from "@/components/walkin/PlanSummary";
import RedeemCodeBox from "@/components/walkin/RedeemCodeBox";
import JudgeMode from "@/components/walkin/JudgeMode";

export const Route = createFileRoute("/_authed/")({
  beforeLoad: ({ context }) => {
    const type = context.user?.account_type;
    if (!type) throw redirect({ to: "/welcome" });
    if (type === "creator") throw redirect({ to: "/creator" });
  },
  validateSearch: (search) => ({
    deal: typeof search.deal === "string" ? search.deal : undefined,
  }),
  head: () => ({ meta: [{ title: "WalkIn — Stop buying views. Buy walk-ins." }] }),
  component: HomePage,
});

function HomePage() {
  const { data: saved } = useQuery({ queryKey: ["plan", "latest"], queryFn: () => latestPlan() });
  const [fresh, setFresh] = useState(null);
  const [liveDeals, setLiveDeals] = useState([]);
  const [judgeOpen, setJudgeOpen] = useState(false);
  const queryClient = useQueryClient();
  const { deal: focusDeal } = Route.useSearch();

  useEffect(() => {
    if (!focusDeal) return;
    document
      .getElementById(`deal-${focusDeal}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusDeal]);

  const mutation = useMutation({
    mutationFn: (payload) => findWalkins({ data: payload }),
    onSuccess: (result) => {
      setLiveDeals([]);
      setFresh(result);
    },
  });

  // Once an approval lands, the saved run carries newer statuses than the run we just negotiated.
  const plan = fresh && saved?.run_id !== fresh.run_id ? fresh : (saved ?? fresh);
  const runDeals = plan?.deals ?? [];
  const deals = [...runDeals, ...liveDeals];
  const pending = runDeals.filter(
    (deal) => deal.status === "Waiting for approval" && !deal.business_approved,
  ).length;

  const addLiveDeal = (deal) =>
    setLiveDeals((prev) => (prev.some((item) => item.id === deal.id) ? prev : [...prev, deal]));

  return (
    <div className="space-y-14">
      <section>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
          Park Slope · Brooklyn · Restaurants &amp; cafés
        </p>
        <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[0.95] tracking-[-0.02em] text-foreground">
          Stop buying views. <span className="italic text-accent">Buy walk-ins.</span>
        </h1>
        <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          Tell your AI media buyer what's slow. It finds the newsletters, podcasts and creators your
          neighbors already follow, negotiates the price down, and you pay only for the customers who
          walk through your door.
        </p>
        <Button
          variant="outline"
          onClick={() => setJudgeOpen(true)}
          className="mt-7 rounded-full"
        >
          <MessageCircle className="h-4 w-4" />
          Let a judge play the creator
        </Button>
      </section>

      <BriefBox onSubmit={(payload) => mutation.mutate(payload)} pending={mutation.isPending} />

      {mutation.isError ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-4 text-[13px] text-destructive">
          The calls dropped. Give it another go in a moment.
        </p>
      ) : null}

      {mutation.isPending ? (
        <section className="space-y-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Your buyer is on three calls — about fifteen seconds
          </p>
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-3xl border border-border/60 bg-card/60"
            />
          ))}
        </section>
      ) : deals.length ? (
        <>
          <section className="space-y-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Today's calls
                </p>
                <h2 className="mt-2 font-display text-3xl tracking-tight text-foreground">
                  Three outlets, three answers
                </h2>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  {runDeals.filter((deal) => deal.status === "Active").length} of {runDeals.length}{" "}
                  active
                </p>
                {pending ? (
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                    {pending} need your approval
                  </p>
                ) : null}
              </div>
            </div>

            {runDeals.map((deal) => (
              <div key={deal.id} id={`deal-${deal.id}`}>
                <DealCard
                  deal={deal}
                  runId={plan?.run_id}
                  budget={plan?.budget ?? 0}
                  onLiveDeal={addLiveDeal}
                />
              </div>
            ))}
          </section>

          {liveDeals.length ? (
            <section className="space-y-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Live calls
              </p>
              {liveDeals.map((deal) => (
                <div key={deal.id} id={`deal-${deal.id}`}>
                  <DealCard
                    deal={deal}
                    runId={plan?.run_id}
                    budget={plan?.budget ?? 0}
                    onLiveDeal={addLiveDeal}
                  />
                </div>
              ))}
            </section>
          ) : null}

          {deals.some((deal) => deal.status === "Active") ? <RedeemCodeBox /> : null}

          <PlanSummary deals={deals} budget={plan?.budget ?? 0} />
        </>
      ) : null}

      {judgeOpen ? (
        <JudgeMode
          onClose={() => {
            setJudgeOpen(false);
            queryClient.invalidateQueries({ queryKey: ["plan"] });
          }}
        />
      ) : null}
    </div>
  );
}