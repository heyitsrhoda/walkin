import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dealLedger } from "@/lib/server-fns";
import PayoutSummary from "@/components/walkin/PayoutSummary";
import { TAKE_RATE, cash, netOf, spendOf, takeOf } from "@/lib/fees";

const TZ = "America/New_York";
const TAKE_LABEL = `WalkIn fee (${Math.round(TAKE_RATE * 100)}%)`;

const dayOf = (value) =>
  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: TZ });

const timeOf = (value) =>
  new Date(value).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  });

const toCsv = (rows, deal, counted, total, business) => {
  const header = ["Date", "Time", "Code", "Confirmed by", "Amount owed"];
  const body = rows.map((row) => [
    dayOf(row.created_date),
    timeOf(row.created_date),
    row.promo_code,
    business,
    (Number(row.amount) || 0).toFixed(2),
  ]);
  const footer = [
    ["", "", "", `${cash(deal.content_fee)} content fee + ${counted} walk-ins`, total.toFixed(2)],
    ["", "", "", TAKE_LABEL, (-takeOf(total)).toFixed(2)],
    ["", "", "", "Creator receives", netOf(total).toFixed(2)],
  ];

  return [header, ...body, ...footer]
    .map((line) => line.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
};

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card px-2.5 py-2.5">
      <p className="font-mono text-[8px] uppercase leading-tight tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 font-display text-xl leading-none tracking-tight text-foreground tabular-nums">
        {value}
      </p>
    </div>
  );
}

export default function WalkInLedger({ deal, viewer = "business" }) {
  const fetchLedger = useServerFn(dealLedger);
  const { data, isLoading } = useQuery({
    queryKey: ["ledger", deal.id],
    queryFn: () => fetchLedger({ data: { deal_id: deal.id } }),
  });

  const cap = Number(deal.cap) || 0;
  const price = Number(deal.final_price) || 0;
  const business = deal.business_name || "Golden Hour Coffee";
  const creator = viewer === "creator";

  // Oldest first, so walk-in #1 sits at the top of the sheet like a real log.
  const rows = [...(data?.walk_ins ?? [])].reverse();
  const counted = Math.min(rows.length, cap || rows.length);
  const total = spendOf(deal, counted);
  const max = spendOf(deal, cap);
  const perCustomer = counted ? total / counted : 0;

  const download = () => {
    const blob = new Blob([toCsv(rows, deal, counted, total, business)], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `walkin-sheet-${deal.promo_code || deal.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            {creator ? "My walk-ins" : "Walk-in Sheet"}
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {deal.publisher} · {business}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={download}
          disabled={!rows.length}
          className="w-full shrink-0 rounded-full text-[11px] sm:w-auto"
        >
          <Download className="h-3.5 w-3.5" />
          Download as Excel
        </Button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Walk-ins" value={`${counted} / ${cap || "—"}`} />
        <Stat
          label={creator ? "You receive" : "You've paid"}
          value={cash(creator ? netOf(total) : total)}
        />
        <Stat label={creator ? "Max you can earn" : "Max possible"} value={cash(creator ? netOf(max) : max)} />
      </div>

      {creator ? (
        <PayoutSummary deal={deal} walkIns={counted} />
      ) : (
        <p className="mt-3 text-[12.5px] leading-relaxed text-foreground">
          You've paid <span className="font-medium tabular-nums">{cash(total)}</span> for {counted}{" "}
          real customer{counted === 1 ? "" : "s"} ·{" "}
          <span className="font-medium tabular-nums">{cash(perCustomer)}</span> per customer.
        </p>
      )}

      {isLoading ? (
        <p className="mt-3 text-[12px] text-muted-foreground">Loading walk-ins…</p>
      ) : rows.length ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-[11.5px]">
            <thead>
              <tr className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                <th className="py-1.5 pr-2 font-normal">Date</th>
                <th className="py-1.5 pr-2 font-normal">Time</th>
                <th className="py-1.5 pr-2 font-normal">Code</th>
                <th className="py-1.5 pr-2 font-normal">Confirmed by</th>
                <th className="py-1.5 text-right font-normal">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rows.map((row) => (
                <tr key={row.id} className="text-foreground">
                  <td className="py-2 pr-2 tabular-nums">{dayOf(row.created_date)}</td>
                  <td className="py-2 pr-2 tabular-nums">{timeOf(row.created_date)}</td>
                  <td className="py-2 pr-2 font-mono text-[9.5px] text-muted-foreground">
                    {row.promo_code}
                  </td>
                  <td className="py-2 pr-2 text-[11px] text-muted-foreground">{business}</td>
                  <td className="py-2 text-right tabular-nums">{cash(row.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
          No walk-ins yet. Every visit the business confirms lands here.
        </p>
      )}

      {creator ? (
        <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
          🔒 Walk-ins are confirmed only by the business. You and {business} see the same record.
        </p>
      ) : null}
    </div>
  );
}