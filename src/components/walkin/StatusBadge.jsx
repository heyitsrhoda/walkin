import { cn } from "@/lib/utils";

const STYLES = {
  Approved: "border-[#cfe0c8] bg-[#eaf2e5] text-[#335c39]",
  Rejected: "border-[#ebd3cc] bg-[#f8eae5] text-[#8c3b2b]",
  Pending: "border-border bg-secondary text-muted-foreground",
};

export default function StatusBadge({ status, className }) {
  const label = status || "Pending";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em]",
        STYLES[label] || STYLES.Pending,
        className,
      )}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}