export const price = (value) => `$${(Number(value) || 0).toFixed(2)}`;

export const spend = (value) =>
  `$${Math.round(Number(value) || 0).toLocaleString("en-US")}`;

export const compact = (value) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(
    Number(value) || 0,
  );

export const count = (value) => (Number(value) || 0).toLocaleString("en-US");

export const TYPE_LABEL = {
  newsletter: "Newsletter",
  podcast: "Podcast",
  instagram: "Instagram creator",
  tiktok: "TikTok creator",
};

export const typeLabel = (type) => TYPE_LABEL[type] || type;

export const dealTotal = (deal) =>
  (Number(deal.content_fee) || 0) + (Number(deal.final_price) || 0) * (Number(deal.cap) || 0);

export const STATUS_TONE = {
  "Waiting for approval": "border-accent/40 bg-accent/10 text-accent",
  Active: "border-primary bg-primary text-primary-foreground",
  Declined: "border-border bg-secondary text-muted-foreground",
  Rejected: "border-border bg-secondary text-muted-foreground",
};

export const shortDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "America/New_York",
  });
};