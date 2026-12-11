// The published app. A QR scanned by a phone has to open a page that phone can reach,
// whatever host the demo is being shown on (preview or published).
export const APP_URL = "https://walk-in-growth.base44.app";

export const redeemLink = (code) =>
  code ? `${APP_URL}/redeem/${encodeURIComponent(code)}` : "";