import { ErrorComponent, Link, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function DefaultCatchBoundary({ error }) {
  const router = useRouter();

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-5 py-24 text-center">
      <ErrorComponent error={error} />
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline" onClick={() => router.invalidate()}>
          Try again
        </Button>
        <Button onClick={() => window.location.reload()}>Reload the demo</Button>
        <Button variant="ghost" asChild>
          <Link to="/">Home</Link>
        </Button>
      </div>
    </div>
  );
}