import { useEffect, useState } from "react";
import { QrCode as QrIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import QrCode from "@/components/walkin/QrCode";

// A small QR button on the card that opens the full, scannable code.
export default function QrZoom({ code, businessName }) {
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const link = origin && code ? `${origin}/redeem/${code}` : "";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Enlarge the promo code QR"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary"
      >
        <QrIcon className="h-4 w-4" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[320px]">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl tracking-tight">Promo code QR</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-3">
            <div className="rounded-xl border border-border/70 bg-white p-3">
              <QrCode value={link} size={216} />
            </div>
            <p className="break-all text-center font-mono text-[14px] tracking-[0.08em] text-foreground">
              {code}
            </p>
            {businessName ? (
              <p className="text-center text-[12px] leading-relaxed text-muted-foreground">
                Customers scan this at {businessName}.
              </p>
            ) : null}
            {link ? (
              <a
                href={link}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent underline-offset-4 hover:underline"
              >
                Open redeem page
              </a>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}