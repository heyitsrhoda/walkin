import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { price, spend } from "@/lib/format";

function Metric({ label, value, note }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/60 px-4 py-3.5">
      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="mt-1.5 font-display text-2xl leading-none tracking-tight text-foreground tabular-nums">
        {value}
      </p>
      {note ? <p className="mt-1 text-[11px] text-muted-foreground">{note}</p> : null}
    </div>
  );
}

export default function PlanSummary({ deals = [], budget = 0 }) {
  const approved = deals.filter((deal) => deal.status === "Approved");
  const maxSpend = approved.reduce(
    (sum, deal) => sum + (Number(deal.final_price) || 0) * (Number(deal.cap) || 0),
    0,
  );
  const savings = approved.reduce(
    (sum, deal) =>
      sum +
      Math.max(
        0,
        ((Number(deal.outlet?.asking_price) || 0) - (Number(deal.final_price) || 0)) *
          (Number(deal.cap) || 0),
      ),
    0,
  );
  const share = budget > 0 ? Math.min(100, (maxSpend / budget) * 100) : 0;

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Promo code copied");
    } catch {
      toast.error("Couldn't copy that code");
    }
  };

  return (
    <section className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        Your plan
      </p>
      <h2 className="mt-2 font-display text-3xl tracking-tight text-foreground">
        Where your money goes
      </h2>

      {approved.length ? (
        <ul className="mt-6 divide-y divide-border/60 border-y border-border/60">
          {approved.map((deal) => (
            <li
              key={deal.id}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <div>
                <p className="text-sm font-medium text-foreground">{deal.publisher}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {price(deal.final_price)} × up to {deal.cap} walk-ins · {spend(deal.final_price * deal.cap)}
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-border bg-secondary/60 px-3.5 py-2">
                <span className="font-mono text-[12px] tracking-[0.06em] text-foreground">
                  {deal.promo_code}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Copy ${deal.promo_code}`}
                  onClick={() => copyCode(deal.promo_code)}
                  className="h-6 w-6 rounded-full text-muted-foreground hover:text-foreground"
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-[13.5px] leading-relaxed text-muted-foreground">
          Nobody said yes at your price this round. Raise the max per walk-in and your buyer will try
          again.
        </p>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Metric
          label="Max spend"
          value={spend(maxSpend)}
          note={`${approved.length} deal${approved.length === 1 ? "" : "s"} closed`}
        />
        <Metric label="Budget" value={spend(budget)} note={`${spend(Math.max(0, budget - maxSpend))} uncommitted`} />
        <Metric label="Below their asks" value={spend(savings)} note="What your buyer talked off" />
      </div>

      <div className="mt-5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          You're only charged when a neighbor redeems a code at the door.
        </p>
      </div>
    </section>
  );
}