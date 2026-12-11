import { useState } from "react";

// Two providers so a blocked or slow one never leaves an Active deal without a QR.
const sourcesFor = (value, size) => [
  `https://quickchart.io/qr?text=${encodeURIComponent(value)}&size=${size * 3}&margin=1&ecLevel=M`,
  `https://api.qrserver.com/v1/create-qr-code/?size=${size * 3}x${size * 3}&margin=8&data=${encodeURIComponent(value)}`,
];

export default function QrCode({ value, size = 132 }) {
  const [attempt, setAttempt] = useState(0);

  if (!value) return null;

  const sources = sourcesFor(value, size);
  const failed = attempt >= sources.length;

  if (failed) {
    return (
      <div
        className="flex items-center justify-center rounded-md border border-dashed border-border bg-background p-2 text-center font-mono text-[9px] uppercase leading-tight tracking-[0.1em] text-muted-foreground"
        style={{ width: size, height: size }}
      >
        QR unavailable
      </div>
    );
  }

  return (
    <img
      src={sources[attempt]}
      onError={() => setAttempt((count) => count + 1)}
      alt="Promo code QR"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="block rounded-md bg-white"
    />
  );
}