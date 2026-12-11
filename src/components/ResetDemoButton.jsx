import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { resetDemo } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";

export default function ResetDemoButton() {
  const reset = useServerFn(resetDemo);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => reset(),
    onSuccess: (counts) => {
      queryClient.invalidateQueries();
      toast.success(
        `Demo reset. ${counts.deals} deals, ${counts.notifications} notifications and ${counts.walk_ins} walk-ins cleared.`,
      );
    },
    onError: () => toast.error("Couldn't reset the demo."),
  });

  const handleClick = () => {
    const ok = window.confirm(
      "Delete every deal, notification and walk-in row? Users, creator profiles and publishers stay.",
    );
    if (ok) mutation.mutate();
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleClick}
      disabled={mutation.isPending}
      className="h-7 px-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground hover:text-destructive"
    >
      {mutation.isPending ? "Resetting…" : "Reset demo"}
    </Button>
  );
}