import { useState } from "react";
import { ChevronDown } from "lucide-react";
import MessageThread from "@/components/walkin/MessageThread";

// The chat stays open while the negotiation lands, then folds into the card.
export default function DealConversation({ messages = [], publisherName, publisherLabel }) {
  const [open, setOpen] = useState(true);
  const [manual, setManual] = useState(false);

  if (!messages.length) return null;

  return (
    <div className="border-t border-border/60 px-5 py-4 sm:px-6">
      <button
        type="button"
        onClick={() => {
          setManual(true);
          setOpen((value) => !value);
        }}
        className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
      >
        {open ? "Hide conversation" : "Show conversation"}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div className="mt-4">
          <MessageThread
            messages={messages}
            publisherName={publisherName}
            publisherLabel={publisherLabel}
            animate={!manual}
            onDone={() => {
              if (!manual) setOpen(false);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}