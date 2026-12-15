export const holidayBreak = {
  dates: "16 December 2026 to 7 January 2027",
  start: "2026-12-15T23:00:00+00:00",
  end: "2027-01-07T23:59:59.999+00:00",
  shopName: "Aryana Fish & Meat Market",
  address: "122 Burnt Oak Broadway, Edgware, HA8 0BB",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=Aryana%20Fish%20%26%20Meat%20Market%20122%20Burnt%20Oak%20Broadway%20Edgware%20HA8%200BB",
} as const;

export function isHolidayBreakActive(now = new Date()) {
  const start = new Date(holidayBreak.start);
  const end = new Date(holidayBreak.end);
  return now >= start && now <= end;
}
