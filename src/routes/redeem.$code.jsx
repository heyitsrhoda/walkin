import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { redeemInfo, redeemWalkIn } from "@/lib/server-fns";

export const Route = createFileRoute("/redeem/$code")({
  loader: ({ params }) => redeemInfo({ data: { code: params.code } }),
  head: () => ({ meta: [{ title: "Confirm your walk-in" }] }),
  component: RedeemPage,
});

const cash = (value) =>
  `$${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

function Row({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/50 pb-2 last:border-0 last:pb-0">
      <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </dt>
      <dd className="text-right text-[12.5px] text-foreground">{value}</dd>
    </div>
  );
}

function Shell({ children }) {
  return (
    <main className="flex min-h-screen items-start justify-center bg-background px-5 py-10">
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}

function RedeemPage() {
  const initial = Route.useLoaderData();
  const { code } = Route.useParams();
  const redeem = useServerFn(redeemWalkIn);
  const [state, setState] = useState(initial);
  const [done, setDone] = useState(false);

  const mutation = useMutation({
    mutationFn: () => redeem({ data: { code } }),
    onSuccess: (res) => {
      setState(res);
      setDone(res.status === "ok");
    },
  });

  if (state.status === "not_found") {
    return (
      <Shell>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
          WalkIn
        </p>
        <h1 className="mt-4 font-display text-4xl leading-none tracking-tight text-foreground">
          Code not found.
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Check the code with staff and try the link again.
        </p>
      </Shell>
    );
  }

  const deal = state.deal;
  const capped = state.status === "cap_reached";
  const inactive = state.status === "inactive";

  return (
    <Shell>
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
        {deal.business_name}
      </p>
      <h1 className="mt-4 font-display text-4xl leading-[0.95] tracking-tight text-foreground">
        {done ? "Walk-in confirmed." : "Welcome in."}
      </h1>
      <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
        {done
          ? `Thanks for coming by. This visit is counted at ${cash(deal.final_price)}.`
          : "Show this screen to staff, then confirm your visit."}
      </p>

      <div className="mt-6 rounded-3xl border border-border/80 bg-card p-5">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
          Your perk
        </p>
        <p className="mt-2 font-display text-2xl leading-tight text-foreground">
          {deal.perk || "A perk at the door"}
        </p>

        <dl className="mt-5 space-y-2">
          <Row label="Creator" value={deal.publisher} />
          <Row label="Code" value={<span className="font-mono text-[11px]">{deal.promo_code}</span>} />
          <Row label="Walk-ins" value={`${state.walk_ins} / ${state.cap}`} />
        </dl>
      </div>

      {inactive ? (
        <p className="mt-5 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-[13px] leading-relaxed text-muted-foreground">
          This deal isn't active yet. Only active deals can be redeemed.
        </p>
      ) : capped ? (
        <p className="mt-5 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-[13px] leading-relaxed text-muted-foreground">
          Cap reached: this walk-in won't be charged.
        </p>
      ) : done ? (
        <div className="mt-5 space-y-3">
          <p className="rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-[13px] leading-relaxed text-foreground">
            Added to the ledger · {state.walk_ins} / {state.cap} walk-ins.
          </p>
          <Button
            variant="ghost"
            onClick={() => setDone(false)}
            className="w-full rounded-full text-[12px]"
          >
            Confirm another walk-in
          </Button>
        </div>
      ) : (
        <Button
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
          className="mt-5 h-14 w-full rounded-full text-[15px]"
        >
          {mutation.isPending ? "Confirming…" : "Confirm walk-in"}
        </Button>
      )}

      {mutation.isError ? (
        <p className="mt-3 text-[12.5px] text-destructive">
          That didn't go through. Try again in a moment.
        </p>
      ) : null}
    </Shell>
  );
}