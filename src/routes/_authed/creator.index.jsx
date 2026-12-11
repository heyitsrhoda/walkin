import { Link, createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { myPublisher, saveCreatorProfile } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import CreatorProfileForm from "@/components/creator/CreatorProfileForm";
import { compact, price, typeLabel } from "@/lib/format";

export const Route = createFileRoute("/_authed/creator/")({
  beforeLoad: ({ context }) => {
    const type = context.user?.account_type;
    if (!type) throw redirect({ to: "/welcome" });
    if (type !== "creator") throw redirect({ to: "/" });
  },
  loader: () => myPublisher(),
  head: () => ({ meta: [{ title: "WalkIn — Your creator profile" }] }),
  component: CreatorProfilePage,
});

function CreatorProfilePage() {
  const publisher = Route.useLoaderData();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (values) => saveCreatorProfile({ data: values }),
    onSuccess: () => router.invalidate(),
  });

  return (
    <div className="space-y-9">
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
          Creator
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.25rem,5.5vw,3.5rem)] leading-[0.95] tracking-[-0.02em] text-foreground">
          {publisher ? "Your profile" : "Set up your profile"}
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          This is what business agents see when they negotiate with you. Your minimum price stays
          private.
        </p>
      </header>

      {publisher ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-border/80 bg-secondary/40 px-5 py-4">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
            Live in the pool
          </span>
          <span className="text-[13px] text-foreground">{publisher.handle || publisher.name}</span>
          <span className="text-[13px] text-muted-foreground">
            {typeLabel(publisher.type)} · {compact(publisher.audience_size)} reach
          </span>
          <span className="text-[13px] text-muted-foreground">
            Asks {price(publisher.asking_price)} / walk-in
          </span>
          <span className="text-[13px] text-muted-foreground">
            Max {publisher.max_cap} walk-ins
          </span>
        </div>
      ) : null}

      <CreatorProfileForm
        initial={publisher}
        onSubmit={(values) => mutation.mutate(values)}
        pending={mutation.isPending}
        saved={mutation.isSuccess}
      />

      {mutation.isError ? (
        <p className="text-[13px] text-destructive">Couldn't save your profile. Try again.</p>
      ) : null}

      {mutation.isSuccess ? (
        <div className="rounded-3xl border border-accent/30 bg-accent/10 px-6 py-6">
          <p className="font-display text-[26px] leading-tight tracking-tight text-foreground">
            ✅ You're live. Local businesses can now find you.
          </p>
          <Button asChild className="mt-4 rounded-full">
            <Link to="/creator/inbox">Go to Inbox</Link>
          </Button>
        </div>
      ) : null}
    </div>
  );
}