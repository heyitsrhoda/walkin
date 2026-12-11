import { createFileRoute } from "@tanstack/react-router";
import { redeemInfo } from "@/lib/server-fns";

export const Route = createFileRoute("/redeem/$code")({
  loader: ({ params }) => redeemInfo({ data: { code: params.code } }),
  head: () => ({ meta: [{ title: "Welcome in" }] }),
  component: RedeemPage,
});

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
  const state = Route.useLoaderData();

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

  return (
    <Shell>
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
        {deal.business_name}
      </p>
      <h1 className="mt-4 font-display text-4xl leading-[0.95] tracking-tight text-foreground">
        Welcome in.
      </h1>
      <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
        Show this screen to staff.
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
        </dl>
      </div>

      {state.status === "inactive" ? (
        <p className="mt-5 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-[13px] leading-relaxed text-muted-foreground">
          This deal isn't active yet.
        </p>
      ) : null}
    </Shell>
  );
}