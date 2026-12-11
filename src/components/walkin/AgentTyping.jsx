export default function AgentTyping({ label = "WalkIn agent" }) {
  return (
    <div className="mt-4 flex flex-col items-start">
      <p className="mb-1 px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
        {label} is typing…
      </p>
      <div className="rounded-2xl rounded-bl-md border border-border/80 bg-card px-4 py-3.5">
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
    </div>
  );
}