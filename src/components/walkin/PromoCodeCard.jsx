import { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import QrCode from "@/components/walkin/QrCode";

export default function PromoCodeCard({ deal, label = "Your promo code", note }) {
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const link = origin && deal.promo_code ? `${origin}/redeem/${deal.promo_code}` : "";
  const caption = note || `Add this to your post. Customers show it at ${deal.business_name}.`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(deal.promo_code);
      toast.success("Promo code copied");
    } catch {
      toast.error("Couldn't copy that code");
    }
  };

  return (
    <div className="rounded-2xl border border-dashed border-accent/40 bg-accent/5 p-4">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div className="shrink-0 rounded-xl border border-border/70 bg-white p-2.5">
          <QrCode value={link} size={168} />
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            {label}
          </p>
          <p className="mt-1 break-all font-mono text-[15px] tracking-[0.08em] text-foreground">
            {deal.promo_code || "No code yet"}
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{caption}</p>

          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            <Button variant="outline" size="sm" onClick={copy} className="rounded-full text-[12px]">
              <Copy className="h-3.5 w-3.5" />
              Copy code
            </Button>
            {link ? (
              <Button variant="ghost" size="sm" asChild className="rounded-full text-[12px]">
                <a href={link} target="_blank" rel="noreferrer">
                  Open redeem page
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}