import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Megaphone, Store } from "lucide-react";
import { base44 } from "@/api/base44Client";

export const Route = createFileRoute("/_authed/welcome")({
  head: () => ({ meta: [{ title: "WalkIn — Business or Creator?" }] }),
  component: WelcomePage,
});

const OPTIONS = [
  {
    type: "business",
    icon: Store,
    title: "I'm a Business",
    body: "Tell your AI media buyer what's slow. It finds the local outlets your neighbors follow, negotiates the price, and pays only for walk-ins.",
  },
  {
    type: "creator",
    icon: Megaphone,
    title: "I'm a Creator",
    body: "Set your price per walk-in and your content fee. Business agents negotiate with you, and every offer lands in your inbox.",
  },
];

function WelcomePage() {
  const [pending, setPending] = useState(null);
  const [error, setError] = useState("");

  const choose = async (type) => {
    setPending(type);
    setError("");
    try {
      await base44.auth.updateMe({ account_type: type });
      window.location.assign(type === "creator" ? "/creator" : "/");
    } catch {
      setError("That didn't save. Try again.");
      setPending(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
        One account, two sides of the table
      </p>
      <h1 className="mt-5 font-display text-[clamp(2.5rem,6vw,3.75rem)] leading-[0.95] tracking-[-0.02em] text-foreground">
        First, who are you?
      </h1>
      <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
        Businesses buy walk-ins. Creators sell them. Pick the side you're on.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          const busy = pending === option.type;
          return (
            <button
              key={option.type}
              type="button"
              onClick={() => choose(option.type)}
              disabled={!!pending}
              className="group rounded-3xl border border-border/80 bg-card p-6 text-left transition hover:border-accent/50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border/70 bg-secondary/60 text-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <span className="mt-5 block font-display text-2xl leading-tight tracking-tight text-foreground">
                {option.title}
              </span>
              <span className="mt-2 block text-[13px] leading-relaxed text-muted-foreground">
                {option.body}
              </span>
              <span className="mt-5 block font-mono text-[9px] uppercase tracking-[0.18em] text-accent">
                {busy ? "Setting you up…" : "Continue"}
              </span>
            </button>
          );
        })}
      </div>

      {error ? <p className="mt-4 text-[13px] text-destructive">{error}</p> : null}
    </div>
  );
}