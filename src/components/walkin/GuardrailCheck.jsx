import { price, spend } from "@/lib/format";

// Maya's hard ceiling per walk-in, enforced by the app.
const MAX_PRICE = 8;

export default function GuardrailCheck({ deal, budget }) {
  const perWalkIn = Number(deal.final_price) || 0;
  const total = Number(deal.max_total) || 0;
  const cap = Number(budget) || 0;

  const checks = [];
  if (perWalkIn > 0) {
    checks.push(
      perWalkIn <= MAX_PRICE
        ? `✅ ${price(perWalkIn)} ≤ Maya's ${price(MAX_PRICE)} limit`
        : `❌ Blocked: ${price(perWalkIn)} is above Maya's ${price(MAX_PRICE)} limit`,
    );
  }
  if (total > 0 && cap > 0) {
    checks.push(
      total <= cap
        ? `✅ Within ${spend(cap)} budget`
        : `❌ Blocked: ${spend(total)} is over Maya's ${spend(cap)} budget`,
    );
  }
  if (!checks.length) {
    checks.push(`❌ Blocked: no price inside Maya's ${price(MAX_PRICE)} limit`);
  }

  return (
    <div className="mt-4 space-y-1.5 border-t border-border/60 pt-3">
      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
        Guardrail check
      </p>
      <p className="text-[12px] leading-relaxed text-muted-foreground">{checks.join(" · ")}</p>
      <p className="text-[12px] leading-relaxed text-muted-foreground">
        🔒 Creator's minimum price is private
      </p>
    </div>
  );
}