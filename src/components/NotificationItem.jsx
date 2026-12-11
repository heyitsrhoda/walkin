import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { decideDeal } from "@/lib/server-fns";

export default function NotificationItem({ notification, view, onDecided }) {
  const [result, setResult] = useState("");

  const mutation = useMutation({
    mutationFn: (decision) =>
      decideDeal({ data: { deal_id: notification.deal_id, decision, view } }),
    onSuccess: (deal, decision) => {
      if (decision === "decline") setResult("Declined");
      else setResult(deal.status === "Active" ? "Both approved · active" : "Approved · waiting on the other side");
      onDecided?.();
    },
    onError: () => setResult("Couldn't save that"),
  });

  const canDecide = notification.kind === "deal_offer" && !result && notification.deal_id;

  return (
    <div className="border-b border-border/60 px-4 py-3.5 last:border-b-0">
      <p className="text-[12.5px] font-medium leading-snug text-foreground">
        {notification.title}
      </p>
      <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
        {notification.body}
      </p>

      {canDecide ? (
        <div className="mt-2.5 flex items-center gap-2">
          <Button
            size="sm"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate("approve")}
            className="h-7 rounded-full px-3 text-[11px]"
          >
            Approve
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate("decline")}
            className="h-7 rounded-full px-3 text-[11px]"
          >
            Decline
          </Button>
        </div>
      ) : null}

      {result ? (
        <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-accent">
          {result}
        </p>
      ) : null}

      {notification.deal_id ? (
        <Link
          to={view === "creator" ? "/creator/inbox" : "/"}
          className="mt-2 inline-block text-[11px] text-muted-foreground underline underline-offset-2 transition hover:text-foreground"
        >
          Open the deal
        </Link>
      ) : null}
    </div>
  );
}