import { Copy } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/walkin/StatusBadge";
import { Button } from "@/components/ui/button";
import { price, spend } from "@/lib/format";

export default function DealVerdict({ deal, publisher }) {
  const approved = deal.status === "Approved";

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(deal.promo_code);
      toast.success("Promo code copied");
    } catch {
      toast.error("Couldn't copy that code");
    }
  };

  return (
    <aside className="space-y-4 lg:sticky lg:top-24">
      <div className="rounded-2xl border border-border/80 bg-card p-5">
        <StatusBadge status={deal.status} />
        <p className="mt-4 text-[13.5px] leading-relaxed text-foreground/90">{deal.reason}</p>
      </div>

      {approved && deal.promo_code ? (
        <div className="rounded-2xl border border-border/80 bg-card p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Redemption code
          </p>
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-dashed border-border bg-secondary/60 px-4 py-3">
            <span className="font-mono text-sm tracking-[0.08em] text-foreground">{deal.promo_code}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={copyCode}
              aria-label="Copy promo code"
              className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground"
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Hand this to the door team. You're only charged when a neighbor redeems it.
          </p>
        </div>
      ) : null}

      {approved && publisher ? (
        <div className="rounded-2xl border border-border/80 bg-card p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Deal math
          </p>
          <dl className="mt-4 space-y-2.5 text-[13px]">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Per walk-in</dt>
              <dd className="tabular-nums text-foreground">{price(deal.final_price)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Walk-ins</dt>
              <dd className="tabular-nums text-foreground">{deal.cap}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-border/70 pt-2.5">
              <dt className="text-muted-foreground">Max spend</dt>
              <dd className="font-medium tabular-nums text-foreground">
                {spend(deal.final_price * deal.cap)}
              </dd>
            </div>
            {publisher.asking_price ? (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Below their ask</dt>
                <dd className="tabular-nums text-[#335c39]">
                  {spend((publisher.asking_price - deal.final_price) * deal.cap)}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      ) : null}
    </aside>
  );
}