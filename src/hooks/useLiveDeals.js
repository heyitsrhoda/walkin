import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

// Both sides of a deal see approvals and walk-ins land without touching reload.
// The public demo has no login, so the live stream can't be relied on alone: a
// light poll keeps the screen current either way.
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
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        router.invalidate();
      }, 400);
    };

    // A slow fallback, not the main channel: every tick re-reads the page's data, and the
    // demo's server calls share one rate budget across every visitor.
    const poll = setInterval(refresh, 15000);
    let offDeals;
    let offWalkIns;
    try {
      offDeals = base44.entities.Deal.subscribe(refresh);
      offWalkIns = base44.entities.WalkIn.subscribe(refresh);
    } catch {
      // Anonymous visitors may not be able to subscribe; the poll covers it.
    }

    return () => {
      clearInterval(poll);
      clearTimeout(timer);
      if (typeof offDeals === "function") offDeals();
      if (typeof offWalkIns === "function") offWalkIns();
    };
  }, [router, queryClient]);
}