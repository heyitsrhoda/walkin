import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import NotificationBell from "@/components/NotificationBell";
import BrandMark from "@/components/BrandMark";
import ResetDemoButton from "@/components/ResetDemoButton";
import { DEMO_SIDES, useDemoMode } from "@/lib/demo-mode";

export default function Layout({ children }) {
  const { view } = useDemoMode();
  const navigate = useNavigate();
  const isCreator = view === "creator";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-5">
            <Link to={isCreator ? "/creator" : "/"} className="flex items-center gap-2.5">
              <BrandMark className="h-8 w-8 shrink-0" />
              <span className="font-display text-[26px] leading-none tracking-tight text-foreground">
                WalkIn
              </span>
              <span className="hidden font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground sm:inline">
                {isCreator ? "Creator" : "AI media buyer"}
              </span>
            </Link>

            {isCreator ? (
              <nav className="flex items-center gap-4">
                <Link
                  to="/creator"
                  className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground"
                >
                  Profile
                </Link>
                <Link
                  to="/creator/inbox"
                  className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground"
                >
                  Inbox
                </Link>
              </nav>
            ) : null}
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationBell />
            <span className="hidden max-w-[180px] truncate text-xs text-muted-foreground sm:inline sm:text-[13px]">
              {DEMO_SIDES[view].label}
            </span>
            <Button
              variant="outline"
              size="sm"
              aria-label={`Switch to ${isCreator ? "Maya, the business" : "Rhoda Ann Roby, the creator"}`}
              onClick={() => navigate({ to: isCreator ? "/" : "/creator/inbox" })}
              className="h-7 gap-1.5 rounded-full px-2.5 font-mono text-[9px] uppercase tracking-[0.16em]"
            >
              <ArrowLeftRight className="h-3 w-3" />
              Switch
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
        {children}
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-display text-lg tracking-tight text-foreground">
            Stop buying views. Buy walk-ins.
          </p>
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-accent">
              Demo mode
            </span>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              WalkIn · Park Slope, Brooklyn
            </p>
            <ResetDemoButton />
          </div>
        </div>
      </footer>
    </div>
  );
}