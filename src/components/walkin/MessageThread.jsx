import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const REVEAL_MS = 130;

export default function MessageThread({
  messages = [],
  publisherName,
  publisherLabel,
  animate = true,
  onDone,
}) {
  const total = messages.length;
  const [visible, setVisible] = useState(animate ? 0 : total);
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!animate) {
      setVisible(total);
      return;
    }
    setVisible(0);
    if (!total) return;
    let index = 0;
    const timer = setInterval(() => {
      index += 1;
      setVisible(index);
      if (index >= total) {
        clearInterval(timer);
        done.current?.();
      }
    }, REVEAL_MS);
    return () => clearInterval(timer);
  }, [total, animate]);

  const creatorLabel =
    publisherLabel || `${publisherName || "The creator"}'s Creator Agent`;
  const typing = visible < total;

  return (
    <ol className="space-y-4">
      {messages.slice(0, visible).map((message, index) => {
        const isBuyer = message.sender === "buyer";
        return (
          <li
            key={`${index}-${message.sender}`}
            className={cn("flex flex-col", isBuyer ? "items-end" : "items-start")}
          >
            <p className="mb-1 px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
              {isBuyer ? "Maya's Business Agent" : creatorLabel}
            </p>
            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed",
                isBuyer
                  ? "rounded-br-md bg-primary text-primary-foreground"
                  : "rounded-bl-md border border-border/80 bg-secondary/60 text-foreground",
              )}
            >
              {message.text}
            </div>
          </li>
        );
      })}

      {typing ? (
        <li className="flex flex-col items-start">
          <p className="mb-1 px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            typing…
          </p>
          <div className="rounded-2xl rounded-bl-md border border-border/80 bg-secondary/60 px-4 py-3.5">
            <span className="flex items-center gap-1">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-muted-foreground"
                  style={{ animationDelay: `${dot * 150}ms` }}
                />
              ))}
            </span>
          </div>
        </li>
      ) : null}
    </ol>
  );
}