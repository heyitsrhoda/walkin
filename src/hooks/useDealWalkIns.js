import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { dealLedger } from "@/lib/server-fns";

// Shares the ["ledger", dealId] cache with the walk-in sheets on the same card.
export default function useDealWalkIns(dealId) {
  const fetchLedger = useServerFn(dealLedger);
  return useQuery({
    queryKey: ["ledger", dealId],
    queryFn: () => fetchLedger({ data: { deal_id: dealId } }),
  });
}