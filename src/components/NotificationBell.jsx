import { useCallback, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import NotificationItem from "@/components/NotificationItem";

export default function NotificationBell() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const userId = user?.id;
  const creatorSide = user?.account_type === "creator";

  const load = useCallback(async () => {
    if (!userId) return;
    const page = await base44.entities.Notification.filter(
      { recipient_id: userId },
      { sort: "-created_date", limit: 12 },
    );
    setItems(page.items ?? page);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    load();
    return base44.entities.Notification.subscribe(() => load());
  }, [userId, load]);

  const unread = items.filter((item) => !item.read).length;

  const markRead = () => {
    const pending = items.filter((item) => !item.read);
    if (!pending.length) return;
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
    pending.forEach((item) => {
      base44.entities.Notification.update(item.id, { read: true }).catch(() => {});
    });
  };

  if (!userId) return null;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) markRead();
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={unread ? `${unread} new notifications` : "Notifications"}
          className="relative flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground"
        >
          <Bell className="h-4 w-4" />
          {unread ? (
            <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[9px] leading-none text-accent-foreground">
              {unread}
            </span>
          ) : null}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border-border/80 p-0"
      >
        <div className="border-b border-border/60 px-4 py-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            Notifications
          </p>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {items.length ? (
            items.map((item) => (
              <NotificationItem
                key={item.id}
                notification={item}
                creatorSide={creatorSide}
                onDecided={load}
              />
            ))
          ) : (
            <p className="px-4 py-6 text-[12px] leading-relaxed text-muted-foreground">
              Nothing yet. Deals that pass negotiation land here for both sides to approve.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}