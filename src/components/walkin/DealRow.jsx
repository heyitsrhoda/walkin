import { Link } from "@tanstack/react-router";
import StatusBadge from "@/components/walkin/StatusBadge";
import { price, shortDate, spend } from "@/lib/format";

export default function DealRow({ deal }) {
  return (
    <Link
      to="/deals/$dealId"
      params={{ dealId: deal.id }}
      className="group flex items-center gap-4 rounded-xl border border-transparent px-3 py-3.5 transition hover:border-border/80 hover:bg-card"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-lg leading-tight text-foreground">{deal.publisher}</p>
        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {shortDate(deal.created_date)} · cap {deal.cap}
        </p>
      </div>
      <div className="hidden text-right sm:block">
        <p className="text-sm tabular-nums text-foreground">{price(deal.final_price)}</p>
        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">per walk-in</p>
      </div>
      <div className="hidden w-24 text-right md:block">
        <p className="text-sm tabular-nums text-foreground">
          {spend((deal.final_price || 0) * (deal.cap || 0))}
        </p>
        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">max spend</p>
      </div>
      <StatusBadge status={deal.status} />
    </Link>
  );
}