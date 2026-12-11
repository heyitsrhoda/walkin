import { Copy } from "lucide-react";
import { toast } from "sonner";
import QrZoom from "@/components/walkin/QrZoom";
import ConfirmWalkInButton from "@/components/walkin/ConfirmWalkInButton";
import useDealWalkIns from "@/hooks/useDealWalkIns";

// An Active deal's compact control strip: code, QR, walk-ins so far, confirm.
export default function ActiveCodeRow({ deal, canConfirm = false }) {
  const { data } = useDealWalkIns(deal.id);
  const cap = Number(deal.cap) || 0;
  const used = Math.min((data?.walk_ins ?? []).length, cap || Number.MAX_SAFE_INTEGER);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(deal.promo_code);
      toast.success("Promo code copied");
    } catch {
      toast.error("Couldn't copy that code");
    }
  };

  return (
    <div className="rounded-xl border border-dashed border-accent/40 bg-accent/5 px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="break-all font-mono text-[13px] tracking-[0.08em] text-foreground">
          {deal.promo_code || "No code yet"}
        </span>

        <QrZoom code={deal.promo_code} businessName={deal.business_name} />

        <button
          type="button"
          onClick={copy}
          aria-label="Copy promo code"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>

        <span className="ml-auto shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground tabular-nums">
          {used} / {cap || "—"} walk-ins
        </span>
      </div>

      {canConfirm ? (
        <ConfirmWalkInButton deal={deal} className="mt-2.5" />
      ) : null}
    </div>
  );
}