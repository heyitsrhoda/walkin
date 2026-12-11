// The WalkIn mark: a rounded square, the two outer strokes of a W, and a walking
// man whose legs form the inner strokes. One source for the header, the favicon
// and the emails.
export const BRAND = {
  brown: "#1F1B18",
  cream: "#F7F3EE",
  orange: "#C8673A",
};

const VARIANTS = {
  dark: { bg: BRAND.brown, w: BRAND.cream, man: BRAND.orange },
  light: { bg: BRAND.cream, w: BRAND.brown, man: BRAND.orange },
};

export const logoSvg = (variant = "dark") => {
  const c = VARIANTS[variant] ?? VARIANTS.dark;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">',
    `<rect width="64" height="64" rx="14" fill="${c.bg}"/>`,
    `<g fill="none" stroke="${c.w}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">`,
    '<path d="M16 19 24 45"/>',
    '<path d="M48 19 40 45"/>',
    "</g>",
    `<g fill="none" stroke="${c.man}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">`,
    '<path d="M24 45 31 33"/>',
    '<path d="M40 45 33 33"/>',
    '<path d="M32 33 30.5 25.5"/>',
    '<path d="M30.5 26 25 29.5"/>',
    '<path d="M30.5 26 36.5 29.5"/>',
    "</g>",
    `<circle cx="29.5" cy="21.5" r="3.6" fill="${c.man}"/>`,
    "</svg>",
  ].join("");
};

export const logoDataUri = (variant = "dark") =>
  `data:image/svg+xml,${encodeURIComponent(logoSvg(variant))}`;