import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

// Both sides of a deal see approvals and walk-ins land without touching reload.
export default function useLiveDeals() {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    let timer = null;

    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["plan"] });
        queryClient.invalidateQueries({ queryKey: ["ledger"] });
        router.invalidate();
      }, 400);
    };

    const offDeals = base44.entities.Deal.subscribe(refresh);
    const offWalkIns = base44.entities.WalkIn.subscribe(refresh);

    return () => {
      clearTimeout(timer);
      if (typeof offDeals === "function") offDeals();
      if (typeof offWalkIns === "function") offWalkIns();
    };
  }, [router, queryClient]);
}