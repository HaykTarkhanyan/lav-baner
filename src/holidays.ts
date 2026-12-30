// The days the footer notices (src/components/Footer.astro). All by the calendar in Yerevan, except
// Oktoberfest, which is Munich's. Try a day with ?day=2027-02-14 at the end of any address.
export type Holiday = "newyear" | "trndez" | "easter" | "april24" | "vardavar" | "flag" | "wiesn" | "tumanyan";

const day = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / 86_400_000;

// Western (Gregorian) Easter, which the Armenian Church keeps too. The "anonymous Gregorian" algorithm.
export function easter(y: number): number {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return day(y, Math.floor(n / 31), (n % 31) + 1);
}

// Oktoberfest: from the Saturday after 15 September to the first Sunday of October, or to 3 October
// (German Unity Day) when that Sunday falls on the 1st or 2nd.
function wiesn(y: number): [number, number] {
  const weekday = (n: number) => (n + 4) % 7; // 0 = Sunday; day 0 was a Thursday
  let start = day(y, 9, 16);
  while (weekday(start) !== 6) start++;
  let end = day(y, 10, 1);
  while (weekday(end) !== 0) end++;
  return [start, Math.max(end, day(y, 10, 3))];
}

// iso: "2027-02-14"
export function holidayOn(iso: string): Holiday | undefined {
  const [y, m, d] = iso.split("-").map(Number);
  const now = day(y, m, d);
  if (m === 4 && d === 24) return "april24"; // the remembrance day comes before anything else
  if ((m === 12 && d >= 20) || (m === 1 && d <= 13)) return "newyear"; // to the old New Year
  if (m === 2 && (d === 13 || d === 14)) return "trndez";
  // Hovhannes Tumanyan was born on 19 February 1869; in Armenia people give each other books that day.
  if (m === 2 && d === 19) return "tumanyan";
  const e = easter(y);
  if (now >= e - 1 && now <= e + 1) return "easter";
  if (now === e + 98) return "vardavar";
  if ((m === 5 && d === 28) || (m === 9 && d === 21)) return "flag"; // the First Republic, independence
  const [start, end] = wiesn(y);
  if (now >= start && now <= end) return "wiesn";
}
