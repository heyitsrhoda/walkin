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
  const [errors, setErrors] = useState({});

  const handleSubmit = (event) => {
    event.preventDefault();
    const spend = Number(budget);
    const perWalkIn = Number(maxPrice);
    const next = {};
    if (!brief.trim()) next.brief = "Tell us what's slow so your agent has something to work with.";
    if (!spend || spend <= 0) next.budget = "Add a budget above $0.";
    if (!perWalkIn || perWalkIn <= 0) next.maxPrice = "Set the most you'll pay per walk-in, above $0.";
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});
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
        {errors.brief ? (
          <p className="text-[12.5px] leading-relaxed text-destructive">{errors.brief}</p>
        ) : null}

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
                inputMode="numeric"
                min="0"
                step="1"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                className="h-11 rounded-xl pl-7 tabular-nums"
              />
            </div>
            {errors.budget ? (
              <p className="mt-1.5 text-[12px] leading-relaxed text-destructive">{errors.budget}</p>
            ) : null}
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
                min="0"
                step="1"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                className="h-11 rounded-xl pl-7 tabular-nums"
              />
            </div>
            {errors.maxPrice ? (
              <p className="mt-1.5 text-[12px] leading-relaxed text-destructive">
                {errors.maxPrice}
              </p>
            ) : null}
          </label>
        </div>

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