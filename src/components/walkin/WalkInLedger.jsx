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

const toCsv = (rows, fee, price) => {
  const header = ["Walk-in #", "Date", "Time", "Code", "Creator", "Business", "Amount owed"];
  const body = rows.map((row, index) => [
    index + 1,
    dayOf(row.created_date),
    timeOf(row.created_date),
    row.promo_code,
    row.creator,
    row.business,
    (Number(row.amount) || 0).toFixed(2),
  ]);
  const total = [
    "",
    "",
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

export default function WalkInLedger({ deal }) {
  const fetchLedger = useServerFn(dealLedger);
  const { data, isLoading } = useQuery({
    queryKey: ["ledger", deal.id],
    queryFn: () => fetchLedger({ data: { deal_id: deal.id } }),
  });

  const cap = Number(deal.cap) || 0;
  const price = Number(deal.final_price) || 0;
  const fee = Number(deal.content_fee) || 0;

  // Oldest first, so walk-in #1 sits at the top of the sheet like a real log.
  const rows = [...(data?.walk_ins ?? [])].reverse();
  const counted = Math.min(rows.length, cap || rows.length);
  const owed = fee + counted * price;

  const download = () => {
    const blob = new Blob([toCsv(rows, fee, price)], { type: "text/csv;charset=utf-8;" });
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
            Walk-in Sheet
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {deal.publisher} · {deal.business_name}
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

      {isLoading ? (
        <p className="mt-3 text-[12px] text-muted-foreground">Loading walk-ins…</p>
      ) : rows.length ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-[12px]">
            <thead>
              <tr className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                <th className="py-1.5 pr-3 font-normal">Date</th>
                <th className="py-1.5 pr-3 font-normal">Time</th>
                <th className="py-1.5 pr-3 font-normal">Code</th>
                <th className="py-1.5 pr-3 text-right font-normal">#</th>
                <th className="py-1.5 text-right font-normal">Amount owed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rows.map((row, index) => (
                <tr key={row.id} className="text-foreground">
                  <td className="py-2 pr-3 tabular-nums">{dayOf(row.created_date)}</td>
                  <td className="py-2 pr-3 tabular-nums">{timeOf(row.created_date)}</td>
                  <td className="py-2 pr-3 font-mono text-[10px] text-muted-foreground">
                    {row.promo_code}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums text-muted-foreground">
                    {index + 1}
                  </td>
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
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                    {counted} of {cap || "—"} walk-ins used
                  </p>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
          No walk-ins yet. Every confirmed code lands here.
        </p>
      )}
    </div>
  );
}