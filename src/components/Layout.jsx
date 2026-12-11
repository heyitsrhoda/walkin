import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import NotificationBell from "@/components/NotificationBell";
import BrandMark from "@/components/BrandMark";
import ResetDemoButton from "@/components/ResetDemoButton";

export default function Layout({ children }) {
  const { logout, user } = useAuth();
  const isCreator = user?.account_type === "creator";
  const identity = isCreator
    ? user?.full_name || user?.email || "Creator"
    : "Maya · Golden Hour Coffee";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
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
              {identity}
            </span>
            <Link
              to="/welcome"
              className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground"
            >
              Switch
            </Link>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sign out"
              onClick={() => logout()}
              className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
        {children}
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-display text-lg tracking-tight text-foreground">
            Stop buying views. Buy walk-ins.
          </p>
          <div className="flex items-center gap-2 sm:gap-4">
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