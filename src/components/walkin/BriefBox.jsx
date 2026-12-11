import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const DEFAULT_BRIEF = "Weekday mornings are dead. I want more people coming in before work.";

export default function BriefBox({ onSubmit, pending }) {
  const [brief, setBrief] = useState(DEFAULT_BRIEF);
  const [budget, setBudget] = useState("3000");
  const [maxPrice, setMaxPrice] = useState("8");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const spend = Number(budget);
    const perWalkIn = Number(maxPrice);
    if (!brief.trim()) {
      setError("Tell your media buyer what's slow.");
      return;
    }
    if (!spend || spend <= 0) {
      setError("Set a budget.");
      return;
    }
    if (!perWalkIn || perWalkIn <= 0) {
      setError("Set the most you'll pay per walk-in.");
      return;
    }
    setError("");
    onSubmit({
      brief: brief.trim(),
      budget: spend,
      max_price: perWalkIn,
      business_name: "Golden Hour Coffee",
      neighborhood: "Park Slope",
    });
  };

  return (
    <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-8">
      <p className="font-display text-2xl leading-tight tracking-tight text-foreground">
        Hi Maya 👋{" "}
        <span className="text-muted-foreground">Golden Hour Coffee, Park Slope.</span>
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <Textarea
          value={brief}
          onChange={(event) => setBrief(event.target.value)}
          rows={3}
          maxLength={400}
          aria-label="What's slow and what you want"
          className="resize-none rounded-2xl border-border bg-background/60 text-[15px] leading-relaxed"
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
              Budget
            </span>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                $
              </span>
              <Input
                type="number"
                inputMode="decimal"
                min="1"
                step="50"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                className="h-11 rounded-xl pl-7 tabular-nums"
              />
            </div>
          </label>

          <label className="block">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
              Max price per walk-in
            </span>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                $
              </span>
              <Input
                type="number"
                inputMode="decimal"
                min="0.25"
                step="0.25"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                className="h-11 rounded-xl pl-7 tabular-nums"
              />
            </div>
          </label>
        </div>

        {error ? <p className="text-[13px] text-destructive">{error}</p> : null}

        <Button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-full bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {pending ? "Finding your walk-ins…" : "Find my walk-ins"}
          {pending ? null : <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>
    </div>
  );
}