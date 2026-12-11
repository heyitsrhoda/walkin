import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { findWalkins, latestPlan } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import BriefBox from "@/components/walkin/BriefBox";
import DealCard from "@/components/walkin/DealCard";
import HowItWorks from "@/components/walkin/HowItWorks";
import JudgeMode from "@/components/walkin/JudgeMode";
import useLiveDeals from "@/hooks/useLiveDeals";

export const Route = createFileRoute("/_authed/")({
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
  const [slow, setSlow] = useState(false);
  const queryClient = useQueryClient();
  const { deal: focusDeal } = Route.useSearch();

  // Approvals and walk-ins from the creator's screen land here on their own.
  useLiveDeals();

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

  // The agent can stall: after 40 seconds, say so instead of leaving the page hanging.
  useEffect(() => {
    if (!mutation.isPending) {
      setSlow(false);
      return;
    }
    const timer = setTimeout(() => setSlow(true), 40000);
    return () => clearTimeout(timer);
  }, [mutation.isPending]);

  // Once an approval lands, the saved run carries newer statuses than the run we just negotiated.
  const plan = fresh && saved?.run_id !== fresh.run_id ? fresh : (saved ?? fresh);
  const runDeals = plan?.deals ?? [];
  const deals = [...runDeals, ...liveDeals];
  const step = mutation.isPending
    ? 2
    : deals.some((deal) => deal.status === "Active")
      ? 4
      : deals.length
        ? 3
        : 1;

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

        <HowItWorks active={step} className="mt-8" />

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
        <p className="rounded-2xl border border-border bg-secondary/40 px-5 py-4 text-[13px] text-muted-foreground">
          The calls didn't come back. Tap “Find my walk-ins” to run them again.
        </p>
      ) : slow ? (
        <p className="rounded-2xl border border-border bg-secondary/40 px-5 py-4 text-[13px] text-muted-foreground">
          Still on the phone with the outlets — a few more seconds.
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
                  {runDeals.length === 3 ? "Three outlets, three answers" : "What came back"}
                </h2>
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