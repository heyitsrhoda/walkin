import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dealLedger } from "@/lib/server-fns";
import PayoutSummary from "@/components/walkin/PayoutSummary";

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

const toCsv = (rows) => {
  const header = ["Date", "Time", "Promo code", "Creator", "Business", "Amount owed"];
  const body = rows.map((row) => [
    dayOf(row.created_date),
    timeOf(row.created_date),
    row.promo_code,
    row.creator,
    row.business,
    (Number(row.amount) || 0).toFixed(2),
  ]);

  return [header, ...body]
    .map((line) => line.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
};

export default function WalkInLedger({ deal }) {
  const fetchLedger = useServerFn(dealLedger);
  const { data, isLoading } = useQuery({
    queryKey: ["ledger", deal.id],
    queryFn: () => fetchLedger({ data: { deal_id: deal.id } }),
  });

  const rows = data?.walk_ins ?? [];
  const total = rows.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);

  const download = () => {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `walkin-ledger-${deal.promo_code || deal.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            Walk-in ledger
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
          Excel
        </Button>
      </div>

      <div className="mt-3">
        <PayoutSummary deal={deal} walkIns={rows.length} />
      </div>

      {isLoading ? (
        <p className="mt-3 text-[12px] text-muted-foreground">Loading walk-ins…</p>
      ) : rows.length ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[300px] text-left text-[12px]">
            <thead>
              <tr className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                <th className="py-1.5 pr-3 font-normal">Date</th>
                <th className="py-1.5 pr-3 font-normal">Time</th>
                <th className="py-1.5 pr-3 font-normal">Code</th>
                <th className="py-1.5 text-right font-normal">Owed</th>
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
                  <td className="py-2 text-right tabular-nums">{cash(row.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border/60 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                <td className="py-2" colSpan={3}>
                  {rows.length} walk-ins
                </td>
                <td className="py-2 text-right text-foreground tabular-nums">{cash(total)}</td>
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