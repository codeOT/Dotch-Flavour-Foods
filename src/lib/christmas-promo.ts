export const christmasPromo = {
  title: "Christmas Gift",
  eyebrow: "Five tubs, free delivery",
  dates: "1–15 December",
  intro:
    "A Ready Soups gift for someone you love. Individual tubs stay £25.99. The 5-soup bundle includes free delivery.",
  line: "The perfect Boxing Day gift.",
  path: "/ready-to-eat-soups#bundles",
  poster: "/assets/images/promo/christmas-gift.jpg",
  posterAlt:
    "Dotch Flavour Foods Christmas gift — five Ready Soup tubs with free delivery from 1 to 15 December",
  start: "2026-12-01T00:00:00+00:00",
  end: "2026-12-15T23:59:59.999+00:00",
} as const;

export function isChristmasPromoActive(now = new Date()) {
  const start = new Date(christmasPromo.start);
  const end = new Date(christmasPromo.end);
  return now >= start && now <= end;
}
