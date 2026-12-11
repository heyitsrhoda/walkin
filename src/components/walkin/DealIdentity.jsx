import { STATUS_TONE, compact } from "@/lib/format";

const KIND = {
  instagram: "Instagram",
  tiktok: "TikTok",
  newsletter: "Newsletter",
  podcast: "Podcast",
};

const badgeOf = (status, reason) => {
  if (status === "Active") return "🟢 Active";
  if (status === "Waiting for approval") return "⏳ Waiting for approval";
  return /block/i.test(reason || "") ? "❌ Blocked" : "❌ No deal";
};

export default function DealIdentity({
  name,
  handle,
  type,
  followers,
  neighborhood,
  status,
  reason,
  context,
  actions,
}) {
  const tone = STATUS_TONE[status] || STATUS_TONE.Rejected;
  const meta = [
    KIND[type] || type,
    followers ? `${compact(followers)} followers` : null,
    neighborhood,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 px-5 py-4 sm:px-6">
      <div className="min-w-0">
        <h3 className="font-display text-xl leading-none tracking-tight text-foreground">
          {name}
        </h3>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          {handle ? (
            <span className="font-mono text-[10px] tracking-[0.06em] text-muted-foreground">
              {handle}
            </span>
          ) : null}
          {meta ? (
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              {meta}
            </span>
          ) : null}
        </div>
        {context ? (
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            {context}
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${tone}`}
        >
          {badgeOf(status, reason)}
        </span>
        {actions}
      </div>
    </header>
  );
}