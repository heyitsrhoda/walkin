import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell } from "lucide-react";
import { demoNotifications, markNotificationsRead } from "@/lib/server-fns";
import { useDemoMode } from "@/lib/demo-mode";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import NotificationItem from "@/components/NotificationItem";

export default function NotificationBell() {
  const { view } = useDemoMode();
  const fetchNotifications = useServerFn(demoNotifications);
  const markRead = useServerFn(markNotificationsRead);
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  // No login: the server hands back the current side's notifications.
  const { data: items = [] } = useQuery({
    queryKey: ["notifications", view],
    queryFn: () => fetchNotifications({ data: { view } }),
    refetchInterval: 10000,
  });

  const markMutation = useMutation({
    mutationFn: (ids) => markRead({ data: { ids } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const reload = () => queryClient.invalidateQueries({ queryKey: ["notifications"] });
  const unread = items.filter((item) => !item.read).length;

  const toggle = (next) => {
    setOpen(next);
    if (!next) return;
    const ids = items.filter((item) => !item.read).map((item) => item.id);
    if (ids.length) markMutation.mutate(ids);
  };

  return (
    <Popover open={open} onOpenChange={toggle}>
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
                view={view}
                onDecided={reload}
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