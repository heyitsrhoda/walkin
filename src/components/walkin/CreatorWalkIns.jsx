import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dealLedger } from "@/lib/server-fns";
import { TAKE_RATE, cash, netOf, round2 } from "@/lib/fees";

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

// What this creator actually receives for one confirmed visit, after the platform fee.
const payoutOf = (amount) => netOf(Number(amount) || 0);

const toCsv = (rows, payout) => {
  const header = ["Date", "Time", "Your payout"];
  const body = rows.map((row) => [dayOf(row.created_date), timeOf(row.created_date), payoutOf(row.amount).toFixed(2)]);
  const footer = [
    ["", "", "Walk-in payouts"],
    ["", "", TAKE_LABEL + " already deducted"],
    ["", "", payout.toFixed(2)],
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
      <p className="mt-1.5 font-display text-[22px] leading-none tracking-tight text-foreground tabular-nums">
        {value}
      </p>
    </div>
  );
}

// The creator's own view of their code: how many people used it, and what each use pays them.
export default function CreatorWalkIns({ deal }) {
  const fetchLedger = useServerFn(dealLedger);
  const { data, isLoading } = useQuery({
    queryKey: ["ledger", deal.id],
    queryFn: () => fetchLedger({ data: { deal_id: deal.id } }),
  });

  const cap = Number(deal.cap) || 0;
  const price = Number(deal.final_price) || 0;
  const business = deal.business_name || "Golden Hour Coffee";

  // Oldest first, so walk-in #1 sits at the top of the list.
  const rows = [...(data?.walk_ins ?? [])].reverse();
  const counted = cap ? Math.min(rows.length, cap) : rows.length;
  const earned = round2(rows.reduce((sum, row) => sum + payoutOf(row.amount), 0));
  const possible = netOf(cap * price);
  const share = cap ? Math.min(100, (counted / cap) * 100) : 0;

  const download = () => {
    const blob = new Blob([toCsv(rows, earned)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `my-walkins-${deal.promo_code || deal.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            My walk-ins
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

      <p className="mt-3 font-display text-[30px] leading-none tracking-tight text-foreground tabular-nums">
        {counted}
        <span className="text-muted-foreground"> of {cap || "—"}</span>{" "}
        <span className="text-[18px] tracking-normal">walk-ins</span>
      </p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Stat label="Your payout so far" value={cash(earned)} />
        <Stat label="Max walk-in payout" value={cash(possible)} />
      </div>

      {isLoading ? (
        <p className="mt-3 text-[12px] text-muted-foreground">Loading your walk-ins…</p>
      ) : rows.length ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-[11.5px]">
            <thead>
              <tr className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                <th className="py-1.5 pr-2 font-normal">Date</th>
                <th className="py-1.5 pr-2 font-normal">Time</th>
                <th className="py-1.5 text-right font-normal">Your payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rows.map((row) => (
                <tr key={row.id} className="text-foreground">
                  <td className="py-2 pr-2 tabular-nums">{dayOf(row.created_date)}</td>
                  <td className="py-2 pr-2 tabular-nums">{timeOf(row.created_date)}</td>
                  <td className="py-2 text-right tabular-nums">{cash(payoutOf(row.amount))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
          No walk-ins yet. Every visit {business} confirms with your code lands here.
        </p>
      )}

      <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
        Payouts shown after WalkIn's {Math.round(TAKE_RATE * 100)}% fee. 🔒 Walk-ins are confirmed
        only by the business, and you and {business} see the same record.
      </p>
    </div>
  );
}