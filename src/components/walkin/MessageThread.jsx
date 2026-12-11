import { cn } from "@/lib/utils";

export default function MessageThread({ messages = [], publisherName, publisherLabel }) {
  return (
    <ol className="space-y-4">
      {messages.map((message, index) => {
        const isBuyer = message.sender === "buyer";
        return (
          <li
            key={`${index}-${message.sender}`}
            className={cn("flex flex-col", isBuyer ? "items-end" : "items-start")}
          >
            <p className="mb-1 px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
              {isBuyer ? "WalkIn agent" : publisherLabel || `${publisherName} agent`}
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
    </ol>
  );
}