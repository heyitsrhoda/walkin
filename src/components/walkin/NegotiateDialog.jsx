import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { negotiateDeal } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { price, typeLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

const KINDS = ["Café", "Restaurant", "Bakery", "Bar"];

export default function NegotiateDialog({ publisher, open, onOpenChange }) {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [businessName, setBusinessName] = useState("");
  const [kind, setKind] = useState("Café");
  const [offer, setOffer] = useState("");
  const [neighborhood, setNeighborhood] = useState("Park Slope");
  const [targetPrice, setTargetPrice] = useState("");
  const [cap, setCap] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !publisher) return;
    const midpoint = (Number(publisher.min_price) + Number(publisher.asking_price)) / 2;
    setTargetPrice((Math.round(midpoint * 4) / 4).toFixed(2));
    setCap(String(Math.min(40, Number(publisher.max_cap) || 1)));
    setBusinessName(user?.business_name || "");
    setKind(user?.business_type || "Café");
    setOffer(user?.business_offer || "");
    setNeighborhood(user?.business_neighborhood || publisher.neighborhood || "Park Slope");
    setError("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, publisher?.id, user?.id]);

  const mutation = useMutation({
    mutationFn: async (payload) => {
      await base44.auth
        .updateMe({
          business_name: payload.business_name,
          business_type: payload.business_type,
          business_offer: payload.offer,
          business_neighborhood: payload.neighborhood,
        })
        .catch(() => {});
      return negotiateDeal({ data: payload });
    },
    onSuccess: (deal) => {
      queryClient.invalidateQueries({ queryKey: ["deals"] });
      refresh();
      onOpenChange(false);
      toast.success("Your media buyer closed the call");
      navigate({ to: "/deals/$dealId", params: { dealId: deal.id } });
    },
    onError: () => setError("The negotiation stalled. Give it another go in a moment."),
  });

  if (!publisher) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    const target = Number(targetPrice);
    const wanted = Number(cap);
    if (!businessName.trim() || !offer.trim()) {
      setError("Add your business name and what you're promoting.");
      return;
    }
    if (!target || target <= 0) {
      setError("Set the most you'll pay per walk-in.");
      return;
    }
    if (!wanted || wanted < 1) {
      setError("Set how many walk-ins you want.");
      return;
    }
    mutation.mutate({
      publisher_id: publisher.id,
      target_price: target,
      cap: Math.round(wanted),
      business_name: businessName.trim(),
      business_type: kind,
      offer: offer.trim(),
      neighborhood: neighborhood.trim() || publisher.neighborhood,
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!mutation.isPending) onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal tracking-tight">
            Negotiate with {publisher.name}
          </DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed">
            {typeLabel(publisher.type)} · {publisher.neighborhood} · ask {price(publisher.asking_price)},
            floor {price(publisher.min_price)} per walk-in
          </DialogDescription>
        </DialogHeader>

        {mutation.isPending ? (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <span className="relative flex h-12 w-12 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent/25" />
              <span className="relative h-3 w-3 rounded-full bg-accent" />
            </span>
            <p className="font-display text-xl tracking-tight text-foreground">
              Your media buyer is on the call
            </p>
            <p className="max-w-xs text-[13px] leading-relaxed text-muted-foreground">
              Arguing over price per walk-in with {publisher.name}. This takes about fifteen seconds.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="business-name" className="text-xs text-muted-foreground">
                  Your business
                </Label>
                <Input
                  id="business-name"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="Provisions on 7th"
                  maxLength={120}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="business-neighborhood" className="text-xs text-muted-foreground">
                  Neighborhood
                </Label>
                <Input
                  id="business-neighborhood"
                  value={neighborhood}
                  onChange={(event) => setNeighborhood(event.target.value)}
                  placeholder="Park Slope"
                  maxLength={120}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Kind of place</Label>
              <div className="flex flex-wrap gap-2">
                {KINDS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setKind(option)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-[13px] transition",
                      kind === option
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:border-foreground/25 hover:text-foreground",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="business-offer" className="text-xs text-muted-foreground">
                What you're promoting
              </Label>
              <Textarea
                id="business-offer"
                value={offer}
                onChange={(event) => setOffer(event.target.value)}
                placeholder="Free espresso with any pastry, weekdays before 11am"
                rows={2}
                maxLength={400}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="target-price" className="text-xs text-muted-foreground">
                  Max per walk-in ($)
                </Label>
                <Input
                  id="target-price"
                  type="number"
                  inputMode="decimal"
                  min="0.25"
                  step="0.25"
                  value={targetPrice}
                  onChange={(event) => setTargetPrice(event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="target-cap" className="text-xs text-muted-foreground">
                  Walk-ins wanted
                </Label>
                <Input
                  id="target-cap"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max={publisher.max_cap}
                  value={cap}
                  onChange={(event) => setCap(event.target.value)}
                />
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                  They cap at {publisher.max_cap}
                </p>
              </div>
            </div>

            {error ? <p className="text-[13px] text-destructive">{error}</p> : null}

            <div className="flex items-center justify-between gap-3 pt-2">
              <p className="max-w-[190px] text-[11px] leading-relaxed text-muted-foreground">
                You're only charged when a code is redeemed at the door.
              </p>
              <Button
                type="submit"
                className="rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90"
              >
                Send your buyer
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}