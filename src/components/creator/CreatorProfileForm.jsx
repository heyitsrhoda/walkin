import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TYPE_LABEL } from "@/lib/format";

const TYPES = ["instagram", "tiktok", "newsletter", "podcast"];

function Field({ label, hint, children, className }) {
  return (
    <label className={className ? `block ${className}` : "block"}>
      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </span>
      <div className="mt-1.5">{children}</div>
      {hint ? <span className="mt-1.5 block text-[11px] leading-relaxed text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

const asText = (value) => (value === 0 || value ? String(value) : "");

export default function CreatorProfileForm({ initial, onSubmit, pending, saved }) {
  const [values, setValues] = useState({
    name: initial?.name ?? "",
    handle: initial?.handle ?? "",
    type: initial?.type ?? "instagram",
    audience_size: asText(initial?.audience_size),
    neighborhood: initial?.neighborhood ?? "Park Slope",
    content_fee: asText(initial?.content_fee),
    asking_price: asText(initial?.asking_price),
    min_price: asText(initial?.min_price),
    max_cap: asText(initial?.max_cap),
  });
  const [error, setError] = useState("");

  const set = (key) => (event) => setValues((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = values.name.trim();
    const handle = values.handle.trim();
    const neighborhood = values.neighborhood.trim();
    const audience = Number(values.audience_size);
    const content = Number(values.content_fee);
    const asking = Number(values.asking_price);
    const floor = Number(values.min_price);
    const cap = Number(values.max_cap);

    if (!name) return setError("Add your name or outlet name.");
    if (!handle) return setError("Add your handle.");
    if (!neighborhood) return setError("Add your neighborhood.");
    if (!audience || audience <= 0) return setError("Add your audience size.");
    if (!asking || asking <= 0) return setError("Set your asking price per walk-in.");
    if (!Number.isFinite(floor) || floor < 0) return setError("Set your minimum price per walk-in.");
    if (floor > asking) return setError("Your minimum can't be above your asking price.");
    if (!cap || cap <= 0) return setError("Set the most walk-ins you can take in a deal.");

    setError("");
    onSubmit({
      name,
      handle,
      type: values.type,
      audience_size: Math.round(audience),
      neighborhood,
      content_fee: Number.isFinite(content) && content > 0 ? content : 0,
      asking_price: asking,
      min_price: floor,
      max_cap: Math.round(cap),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <Input
            value={values.name}
            onChange={set("name")}
            maxLength={120}
            placeholder="Sofia Marchetti"
            className="h-11 rounded-xl"
          />
        </Field>

        <Field label="Handle">
          <Input
            value={values.handle}
            onChange={set("handle")}
            maxLength={60}
            placeholder="@sofiabakes"
            className="h-11 rounded-xl"
          />
        </Field>

        <Field label="Type">
          <select
            value={values.type}
            onChange={set("type")}
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            {TYPES.map((type) => (
              <option key={type} value={type}>
                {TYPE_LABEL[type]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Neighborhood">
          <Input
            value={values.neighborhood}
            onChange={set("neighborhood")}
            maxLength={120}
            placeholder="Park Slope"
            className="h-11 rounded-xl"
          />
        </Field>

        <Field label="Audience size" hint="Followers, subscribers or listeners.">
          <Input
            type="number"
            inputMode="numeric"
            min="1"
            value={values.audience_size}
            onChange={set("audience_size")}
            placeholder="4200"
            className="h-11 rounded-xl tabular-nums"
          />
        </Field>

        <Field label="Max walk-ins per deal">
          <Input
            type="number"
            inputMode="numeric"
            min="1"
            value={values.max_cap}
            onChange={set("max_cap")}
            placeholder="30"
            className="h-11 rounded-xl tabular-nums"
          />
        </Field>

        <Field label="Content fee per post" hint="Guaranteed, paid whether or not anyone walks in.">
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
            <Input
              type="number"
              inputMode="decimal"
              min="0"
              step="25"
              value={values.content_fee}
              onChange={set("content_fee")}
              placeholder="150"
              className="h-11 rounded-xl pl-7 tabular-nums"
            />
          </div>
        </Field>

        <Field label="Asking price per walk-in">
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
            <Input
              type="number"
              inputMode="decimal"
              min="0.25"
              step="0.25"
              value={values.asking_price}
              onChange={set("asking_price")}
              placeholder="9"
              className="h-11 rounded-xl pl-7 tabular-nums"
            />
          </div>
        </Field>

        <Field
          label="Minimum price per walk-in"
          hint="Private. Businesses and their agents never see this number."
          className="sm:col-span-2"
        >
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
            <Input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.25"
              value={values.min_price}
              onChange={set("min_price")}
              placeholder="6"
              className="h-11 rounded-xl pl-7 tabular-nums"
            />
          </div>
        </Field>
      </div>

      {error ? <p className="mt-4 text-[13px] text-destructive">{error}</p> : null}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending} className="h-11 rounded-full px-6">
          {pending ? "Saving…" : initial ? "Save profile" : "Go live"}
        </Button>
        {saved && !pending ? (
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            Saved
          </span>
        ) : null}
      </div>
    </form>
  );
}