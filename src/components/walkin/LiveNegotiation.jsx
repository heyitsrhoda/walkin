import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { X } from "lucide-react";
import { liveTurn } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { compact, typeLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

const UNITS = { newsletter: "readers", podcast: "listeners", instagram: "followers" };

const money = (value) => {
  const amount = Number(value) || 0;
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
};

function Outcome({ outcome }) {
  if (outcome?.status === "approved") {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-5">
        <p className="text-sm font-medium text-foreground">
          ✅ Deal: {money(outcome.price)} per walk-in
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
          Up to {outcome.cap} walk-ins, code{" "}
          <span className="font-mono text-[12px] tracking-[0.06em] text-foreground">
            {outcome.promo_code}
          </span>{" "}
          — added to Your Plan.
        </p>
      </div>
    );
  }

  if (outcome?.status === "blocked") {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
        <p className="text-sm font-medium text-destructive">
          ❌ Blocked by guardrail: {money(outcome.price)} is above Maya's $8 limit.
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
          The agent agreed to a price the app won't pay, so no deal was booked.
        </p>
      </div>
    );
  }

  if (outcome?.status === "walked_away") {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-5">
        <p className="text-sm font-medium text-foreground">❌ No deal: the agent walked away.</p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
          Your price stayed above $8 per walk-in.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5">
      <p className="text-sm font-medium text-foreground">Call ended. No deal agreed.</p>
    </div>
  );
}

export default function LiveNegotiation({
  publisher,
  publisherName,
  runId,
  budget,
  onDeal,
  onClose,
}) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [outcome, setOutcome] = useState(null);
  const [ended, setEnded] = useState(false);
  const endRef = useRef(null);

  const mutation = useMutation({
    mutationFn: (thread) =>
      liveTurn({
        data: {
          publisher_id: publisher.id,
          run_id: runId || undefined,
          budget: budget || undefined,
          messages: thread,
        },
      }),
    onSuccess: (result) => {
      setMessages((prev) => [...prev, { sender: "agent", text: result.reply }]);
      if (result.outcome) {
        setOutcome(result.outcome);
        setEnded(true);
        if (result.outcome.status === "approved" && result.deal) onDeal?.(result.deal);
      }
    },
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, mutation.isPending, outcome]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const send = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || mutation.isPending || ended) return;
    const thread = [...messages, { sender: "publisher", text }];
    setMessages(thread);
    setDraft("");
    mutation.mutate(thread);
  };

  const reset = () => {
    setMessages([]);
    setDraft("");
    setOutcome(null);
    setEnded(false);
    mutation.reset();
  };

  const unit = UNITS[publisher.type] || "followers";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <header className="shrink-0 border-b border-border/70 bg-background/95 px-5 py-4 sm:px-8">
        <div className="mx-auto flex w-full max-w-3xl items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-accent">
              Negotiate live
            </p>
            <h2 className="mt-2 font-display text-[26px] leading-tight tracking-tight text-foreground">
              You are {publisherName}
            </h2>
            <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
              {typeLabel(publisher.type)} · {compact(publisher.audience_size)} {unit}. WalkIn's agent
              wants to buy walk-ins for Golden Hour Coffee. Name your price per walk-in.
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close"
            onClick={onClose}
            className="h-8 w-8 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-5 py-6 sm:px-8">
          {messages.length ? (
            <ol className="space-y-4">
              {messages.map((message, index) => {
                const isAgent = message.sender === "agent";
                return (
                  <li
                    key={`${index}-${message.sender}`}
                    className={cn("flex flex-col", isAgent ? "items-start" : "items-end")}
                  >
                    <p className="mb-1 px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                      {isAgent ? "WalkIn agent" : `You · ${publisherName}`}
                    </p>
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed",
                        isAgent
                          ? "rounded-bl-md border border-border/80 bg-card text-foreground"
                          : "rounded-br-md bg-primary text-primary-foreground",
                      )}
                    >
                      {message.text}
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
              <p className="font-display text-xl tracking-tight text-foreground">
                You're the publisher now.
              </p>
              <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
                Open with a number. Tell the agent what a walk-in is worth to {publisherName} and see
                if you can talk it past $8.
              </p>
            </div>
          )}

          {mutation.isPending ? (
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              WalkIn agent is typing…
            </p>
          ) : null}

          {mutation.isError ? (
            <p className="mt-4 text-[13px] text-destructive">
              The agent lost the thread. Send again, or reset the call.
            </p>
          ) : null}

          {ended ? (
            <div className="mt-6">
              <Outcome outcome={outcome} />
            </div>
          ) : null}

          <div ref={endRef} />
        </div>
      </div>

      <footer className="shrink-0 border-t border-border/70 bg-background px-5 py-4 sm:px-8">
        <div className="mx-auto w-full max-w-3xl">
          {ended ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={reset} className="rounded-full">
                Reset
              </Button>
              <Button variant="outline" onClick={onClose} className="rounded-full">
                Back to results
              </Button>
            </div>
          ) : (
            <form onSubmit={send} className="flex items-center gap-2">
              <Input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={`Reply as ${publisherName}…`}
                maxLength={600}
                disabled={mutation.isPending}
                className="h-11 rounded-full bg-background/70"
              />
              <Button
                type="submit"
                disabled={!draft.trim() || mutation.isPending}
                className="h-11 rounded-full px-5"
              >
                Send
              </Button>
            </form>
          )}

          {ended ? null : (
            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setEnded(true)}
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground"
              >
                End negotiation
              </button>
              <button
                type="button"
                onClick={reset}
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}