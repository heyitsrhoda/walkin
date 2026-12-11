import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { X } from "lucide-react";
import { judgeCreator } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import LiveNegotiation from "@/components/walkin/LiveNegotiation";

function Shell({ onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <header className="flex items-center justify-between border-b border-border/70 px-5 py-4 sm:px-8">
        <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-accent">Live demo</p>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Close"
          onClick={onClose}
          className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </Button>
      </header>
      <div className="flex flex-1 items-center justify-center px-6 text-center">
        <p className="text-[14px] leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

export default function JudgeMode({ onClose }) {
  const fetchCreator = useServerFn(judgeCreator);
  const { data: creator, isLoading } = useQuery({
    queryKey: ["judge-creator"],
    queryFn: () => fetchCreator(),
    staleTime: Infinity,
  });

  if (isLoading) return <Shell onClose={onClose}>Getting a creator ready…</Shell>;
  if (!creator) return <Shell onClose={onClose}>No creators in the pool yet.</Shell>;

  return (
    <LiveNegotiation
      publisher={creator}
      publisherName={creator.handle || creator.name}
      judge
      onClose={onClose}
    />
  );
}