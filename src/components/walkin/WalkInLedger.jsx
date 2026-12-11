import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dealLedger } from "@/lib/server-fns";

const TZ = "America/New_York";

const dayOf = (value) =>
  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: TZ });

const timeOf = (value) =>
  new Date(value).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  });

const cash = (value) =>
  `$${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

const toCsv = (rows, fee, price, business) => {
  const header = ["Date", "Time", "Code", "Confirmed by", "Amount owed"];
  const body = rows.map((row) => [
    dayOf(row.created_date),
    timeOf(row.created_date),
    row.promo_code,
    business,
    (Number(row.amount) || 0).toFixed(2),
  ]);
  const total = [
    "",
    "",
    "",
    `${cash(fee)} content fee + ${rows.length} walk-ins x ${cash(price)}`,
    (fee + rows.length * price).toFixed(2),
  ];

  return [header, ...body, total]
    .map((line) => line.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
};

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card px-3 py-3">
      <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 font-display text-2xl leading-none tracking-tight text-foreground tabular-nums">
        {value}
      </p>
      {hint ? <p className="mt-1 text-[10.5px] text-muted-foreground">{hint}</p> : null}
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
  const fee = Number(deal.content_fee) || 0;
  const business = deal.business_name || "Golden Hour Coffee";

  // Oldest first, so walk-in #1 sits at the top of the sheet like a real log.
  const rows = [...(data?.walk_ins ?? [])].reverse();
  const counted = Math.min(rows.length, cap || rows.length);
  const owed = fee + counted * price;
  const max = fee + cap * price;
  const creator = viewer === "creator";

  const download = () => {
    const blob = new Blob([toCsv(rows, fee, price, business)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `walkin-sheet-${deal.promo_code || deal.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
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
          className="shrink-0 rounded-full text-[11px]"
        >
          <Download className="h-3.5 w-3.5" />
          Download as Excel
        </Button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat
          label="Walk-ins so far"
          value={`${counted} / ${cap || "—"}`}
          hint={cap ? `${Math.max(0, cap - counted)} left` : null}
        />
        <Stat label={creator ? "Earned so far" : "Owed so far"} value={cash(owed)} />
        <Stat label="Max possible" value={cash(max)} />
      </div>

      {isLoading ? (
        <p className="mt-3 text-[12px] text-muted-foreground">Loading walk-ins…</p>
      ) : rows.length ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-[12px]">
            <thead>
              <tr className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                <th className="py-1.5 pr-3 font-normal">Date</th>
                <th className="py-1.5 pr-3 font-normal">Time</th>
                <th className="py-1.5 pr-3 font-normal">Code</th>
                <th className="py-1.5 pr-3 font-normal">Confirmed by</th>
                <th className="py-1.5 text-right font-normal">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rows.map((row) => (
                <tr key={row.id} className="text-foreground">
                  <td className="py-2 pr-3 tabular-nums">{dayOf(row.created_date)}</td>
                  <td className="py-2 pr-3 tabular-nums">{timeOf(row.created_date)}</td>
                  <td className="py-2 pr-3 font-mono text-[10px] text-muted-foreground">
                    {row.promo_code}
                  </td>
                  <td className="py-2 pr-3 text-[11.5px] text-muted-foreground">{business}</td>
                  <td className="py-2 text-right tabular-nums">{cash(row.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border/60">
                <td colSpan={5} className="py-3">
                  <p className="text-[12px] leading-relaxed text-foreground">
                    {cash(fee)} content fee + {counted} walk-ins × {cash(price)} ={" "}
                    <span className="font-medium">{cash(owed)} owed</span>
                  </p>
                </td>
              </tr>
            </tfoot>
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