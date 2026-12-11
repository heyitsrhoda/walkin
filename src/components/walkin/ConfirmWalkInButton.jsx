import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { redeemWalkIn } from "@/lib/server-fns";

const REASONS = {
  forbidden: "Only Golden Hour Coffee staff can confirm walk-ins.",
  not_found: "That code doesn't exist.",
  inactive: "Only active deals can be redeemed.",
  cap_reached: "Cap reached. This walk-in isn't charged.",
  cooldown: "Just confirmed. Wait a few seconds before the next walk-in.",
};

export default function ConfirmWalkInButton({ deal, className = "" }) {
  const confirm = useServerFn(redeemWalkIn);
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");

  const mutation = useMutation({
    mutationFn: () => confirm({ data: { code: deal.promo_code, view: "business" } }),
    onSuccess: (res) => {
      if (res.status === "ok") {
        setMessage(`Walk-in confirmed · ${res.walk_ins} of ${res.cap} used`);
        queryClient.invalidateQueries({ queryKey: ["ledger"] });
        queryClient.invalidateQueries({ queryKey: ["plan"] });
      } else {
        setMessage(res.message || REASONS[res.status] || "That code can't be redeemed right now.");
      }
    },
  });

  return (
    <div className={className}>
      <Button
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending || !deal.promo_code}
        className="h-10 w-full rounded-xl px-5 sm:w-auto"
      >
        <Check className="h-4 w-4" />
        {mutation.isPending ? "Confirming…" : "Confirm walk-in"}
      </Button>
      {message ? (
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">{message}</p>
      ) : null}
    </div>
  );
}