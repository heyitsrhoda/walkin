import { createContext, useContext, useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

const STORAGE_KEY = "walkin:view";

const DemoModeContext = createContext({ view: "business" });

export const DEMO_SIDES = {
  business: { who: "Maya", label: "Maya · Golden Hour Coffee", path: "/" },
  creator: { who: "Rhoda Ann Roby", label: "Rhoda Ann Roby", path: "/creator/inbox" },
};

// The URL decides which side of the table is on screen, so every link stays shareable.
// The choice is also kept on the device, so the app remembers where the demo left off.
export function DemoModeProvider({ children }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const view = pathname.startsWith("/creator") ? "creator" : "business";

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, view);
    } catch {
      // Private browsing: the switch still works, it just isn't remembered.
    }
  }, [view]);

  return <DemoModeContext.Provider value={{ view }}>{children}</DemoModeContext.Provider>;
}

export function useDemoMode() {
  return useContext(DemoModeContext);
}