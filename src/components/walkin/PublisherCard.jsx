import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { compact, price, typeLabel } from "@/lib/format";

export default function PublisherCard({ publisher, onNegotiate }) {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border/80 bg-card p-5 transition duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_24px_50px_-32px_rgba(40,26,12,0.55)]">
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
          {typeLabel(publisher.type)}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {publisher.neighborhood}
        </span>
      </div>

      <h3 className="mt-3 font-display text-[26px] leading-[1.1] tracking-tight text-foreground">
        {publisher.name}
      </h3>
      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
        {publisher.audience_description}
      </p>

      <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-border/80 pt-4">
        <div>
          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">Audience</dt>
          <dd className="mt-1 text-sm tabular-nums text-foreground">{compact(publisher.audience_size)}</dd>
        </div>
        <div>
          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">Ask</dt>
          <dd className="mt-1 text-sm tabular-nums text-foreground">{price(publisher.asking_price)}</dd>
        </div>
        <div>
          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">Floor</dt>
          <dd className="mt-1 text-sm tabular-nums text-foreground">{price(publisher.min_price)}</dd>
        </div>
      </dl>

      <div className="mt-5 flex items-center justify-between gap-3 pt-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          Cap {publisher.max_cap}
        </span>
        <Button
          size="sm"
          onClick={() => onNegotiate?.(publisher)}
          className="rounded-full bg-primary px-4 text-primary-foreground hover:bg-primary/90"
        >
          Negotiate
          <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
        </Button>
      </div>
    </article>
  );
}