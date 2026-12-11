import { cn } from "@/lib/utils";

const STEPS = [
  { n: 1, label: "Tell us what's slow" },
  { n: 2, label: "Agents negotiate" },
  { n: 3, label: "Both sides approve" },
  { n: 4, label: "Pay only per walk-in" },
];

export default function HowItWorks({ active = 1, className = "" }) {
  return (
    <ol className={cn("grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3", className)}>
      {STEPS.map((step) => {
        const done = step.n < active;
        const current = step.n === active;
        return (
          <li
            key={step.n}
            className={cn(
              "rounded-2xl border px-3 py-3 transition-colors",
              current
                ? "border-accent/50 bg-accent/10"
                : done
                  ? "border-border/70 bg-secondary/40"
                  : "border-border/60 bg-card/60",
            )}
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px]",
                  current
                    ? "bg-accent text-accent-foreground"
                    : "bg-secondary text-muted-foreground",
                )}
              >
                {step.n}
              </span>
              <span
                className={cn(
                  "font-mono text-[8.5px] uppercase tracking-[0.14em]",
                  current ? "text-accent" : "text-muted-foreground",
                )}
              >
                {current ? "Now" : done ? "Done" : "Next"}
              </span>
            </div>
            <p
              className={cn(
                "mt-2 text-[12.5px] leading-snug",
                current ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {step.label}
            </p>
          </li>
        );
      })}
    </ol>
  );
}