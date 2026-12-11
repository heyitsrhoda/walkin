import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { redeemWalkIn } from "@/lib/server-fns";

const MESSAGE = {
  forbidden: "Only Golden Hour Coffee staff can confirm walk-ins.",
  not_found: "Code not found.",
  inactive: "That code isn't active yet. Only active deals can be redeemed.",
  cap_reached: "Cap reached: this walk-in won't be charged.",
  cooldown: "Just confirmed. Wait a few seconds before the next walk-in.",
};

export default function RedeemCodeBox() {
  const redeem = useServerFn(redeemWalkIn);
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);

  const mutation = useMutation({
    mutationFn: (value) => redeem({ data: { code: value, view: "business" } }),
    onSuccess: (res) => {
      setResult(res);
      if (res.status === "ok") {
        setCode("");
        queryClient.invalidateQueries({ queryKey: ["ledger"] });
        queryClient.invalidateQueries({ queryKey: ["plan"] });
      }
    },
  });

  const submit = (event) => {
    event.preventDefault();
    const value = code.trim();
    if (!value) return;
    mutation.mutate(value);
  };

  const message = mutation.isPending
    ? "Checking the code…"
    : result?.status === "ok"
      ? `Walk-in confirmed · ${result.walk_ins} / ${result.cap} walk-ins`
      : result
        ? result.message || MESSAGE[result.status]
        : "";

  return (
    <section className="rounded-3xl border border-border/80 bg-card p-6">
      <div className="flex items-center gap-2">
        <Ticket className="h-4 w-4 text-accent" />
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Redeem a code
        </p>
      </div>
      <h2 className="mt-2 font-display text-2xl tracking-tight text-foreground">
        A customer at the counter?
      </h2>

      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Input
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setResult(null);
          }}
          placeholder="WALKIN-SOF-8K2Q"
          aria-label="Promo code"
          className="h-11 rounded-xl font-mono text-[13px] tracking-[0.06em] uppercase"
        />
        <Button type="submit" disabled={mutation.isPending || !code.trim()} className="h-11 rounded-xl px-5">
          Redeem code
        </Button>
      </form>

      {message ? (
        <p
          className={`mt-3 text-[12.5px] leading-relaxed ${
            result?.status === "ok" ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          {message}
        </p>
      ) : null}
    </section>
  );
}