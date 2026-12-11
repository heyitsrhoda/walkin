import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { redeemWalkIn } from "@/lib/server-fns";
import PaymentRecord from "@/components/walkin/PaymentRecord";
import PromoCodeCard from "@/components/walkin/PromoCodeCard";
import RedeemCodeBox from "@/components/walkin/RedeemCodeBox";
import WalkInLedger from "@/components/walkin/WalkInLedger";

const REASONS = {
  forbidden: "Only Golden Hour Coffee staff can confirm walk-ins.",
  not_found: "That code doesn't exist.",
  inactive: "Only active deals can be redeemed.",
  cap_reached: "Cap reached. This walk-in isn't charged.",
  cooldown: "Just confirmed. Wait a few seconds before the next walk-in.",
};

export default function ActiveDealTools({ deal }) {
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
    <div className="mt-4">
      <PaymentRecord deal={deal} />

      <PromoCodeCard
        deal={deal}
        label="This deal's promo code"
        note="Customers show this at the counter. Confirm the walk-in here when they do."
      />

      <WalkInLedger deal={deal} />

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending || !deal.promo_code}
          className="h-11 shrink-0 rounded-xl px-5"
        >
          <Check className="h-4 w-4" />
          {mutation.isPending ? "Confirming…" : "Confirm walk-in"}
        </Button>
        {message ? (
          <p className="text-[12.5px] leading-relaxed text-muted-foreground">{message}</p>
        ) : null}
      </div>

      <div className="mt-4">
        <RedeemCodeBox />
      </div>
    </div>
  );
}