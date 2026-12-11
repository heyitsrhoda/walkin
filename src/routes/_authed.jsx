import { Outlet, createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import { DemoModeProvider } from "@/lib/demo-mode";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  component: DemoLayout,
});

// Public demo: no sign-in gate. The URL decides which side of the table is on screen.
function DemoLayout() {
  return (
    <DemoModeProvider>
      <Layout>
        <Outlet />
      </Layout>
    </DemoModeProvider>
  );
}