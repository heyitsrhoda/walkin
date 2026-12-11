import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { decideDeal } from "@/lib/server-fns";

export default function DealApproval({ deal, side, className = "", onChange }) {
  const [current, setCurrent] = useState(deal);
  const [error, setError] = useState("");
  const router = useRouter();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (decision) => decideDeal({ data: { deal_id: current.id, decision, view: side } }),
    onSuccess: (updated) => {
      setCurrent(updated);
      onChange?.(updated);
      queryClient.invalidateQueries({ queryKey: ["plan"] });
      router.invalidate();
    },
    onError: () => setError("That didn't go through. Try again."),
  });

  if (current.status !== "Waiting for approval") return null;

  const mine = side === "creator" ? current.creator_approved : current.business_approved;
  const otherSide = side === "creator" ? "the business" : "the creator";
  const otherAuto = side === "business" && current.creator_auto_approved === true;

  if (mine === true) {
    return (
      <div className={className}>
        <p className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-accent">
          <Check className="h-3 w-3" />
          You approved · waiting on {otherSide}
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      {otherAuto ? (
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          <Check className="h-3 w-3" />
          Creator side: Auto-approved (demo publisher)
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate("approve")}
          className="rounded-full"
        >
          {mutation.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Check className="h-3.5 w-3.5" />
          )}
          Approve
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate("decline")}
          className="rounded-full"
        >
          <X className="h-3.5 w-3.5" />
          Decline
        </Button>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
        {otherAuto
          ? "This is a demo publisher, so your approval activates the deal."
          : "This deal goes Active only when both of you approve."}
      </p>
      {error ? <p className="mt-1 text-[11px] text-destructive">{error}</p> : null}
    </div>
  );
}