import { Link, createFileRoute } from "@tanstack/react-router";
import { Megaphone, Store } from "lucide-react";

export const Route = createFileRoute("/_authed/welcome")({
  head: () => ({ meta: [{ title: "WalkIn — Switch sides" }] }),
  component: SwitchPage,
});

const SIDES = [
  {
    to: "/",
    icon: Store,
    title: "Maya · Golden Hour Coffee",
    body: "The business. Brief the AI buyer, watch it negotiate, approve the deals and confirm the walk-ins that come through the door.",
    label: "Open the business side",
  },
  {
    to: "/creator/inbox",
    icon: Megaphone,
    title: "Rhoda Ann Roby · Creator",
    body: "The creator. Read every agent that negotiated with Rhoda, approve the deal, and watch the walk-ins and payout build up.",
    label: "Open the creator side",
  },
];

function SwitchPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
        One demo, two sides of the table
      </p>
      <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,3.75rem)] leading-[0.95] tracking-[-0.02em] text-foreground">
        Who's at the table?
      </h1>
      <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
        Switch between the café buying walk-ins and the creator selling them. No login either way.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {SIDES.map((side) => {
          const Icon = side.icon;
          return (
            <Link
              key={side.to}
              to={side.to}
              className="group rounded-3xl border border-border/80 bg-card p-6 transition hover:border-accent/50 hover:shadow-sm"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border/70 bg-secondary/60 text-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <span className="mt-5 block font-display text-2xl leading-tight tracking-tight text-foreground">
                {side.title}
              </span>
              <span className="mt-2 block text-[13px] leading-relaxed text-muted-foreground">
                {side.body}
              </span>
              <span className="mt-5 block font-mono text-[9px] uppercase tracking-[0.18em] text-accent">
                {side.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}