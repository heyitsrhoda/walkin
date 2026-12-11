import { cn } from "@/lib/utils";

const initialsOf = (name) =>
  String(name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.replace(/[^A-Za-z0-9]/g, "").charAt(0))
    .join("")
    .toUpperCase() || "?";

export default function MessageThread({ messages = [], publisherName }) {
  return (
    <ol className="space-y-4">
      {messages.map((message, index) => {
        const isBuyer = message.sender === "buyer";
        return (
          <li
            key={`${index}-${message.sender}`}
            className={cn("flex items-end gap-2.5", isBuyer ? "flex-row-reverse" : "flex-row")}
          >
            <span
              aria-hidden="true"
              className={cn(
                "mb-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[9px] uppercase tracking-wide",
                isBuyer
                  ? "bg-accent text-accent-foreground"
                  : "border border-border bg-card text-muted-foreground",
              )}
            >
              {isBuyer ? "AI" : initialsOf(publisherName)}
            </span>
            <div
              className={cn(
                "max-w-[80%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed",
                isBuyer
                  ? "rounded-br-md bg-primary text-primary-foreground"
                  : "rounded-bl-md border border-border/80 bg-card text-foreground",
              )}
            >
              {message.text}
            </div>
          </li>
        );
      })}
    </ol>
  );
}