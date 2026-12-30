// Runs in the browser: looks up whether today is one of the footer's days and marks the page with it.
// Everything that depends on the day imports this, so whoever comes first does the marking.
import { holidayOn } from "./holidays";
import { MONTHS, WEEKDAYS } from "./months";

// ?day=2027-02-14 shows that day (at noon), ?day=2027-01-01T00:05 that minute. Yerevan time.
const asked = new URLSearchParams(location.search).get("day") ?? "";
const wanted = /^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(asked) ? Date.parse(`${asked.length === 10 ? `${asked}T12:00` : asked}:00+04:00`) : NaN;
const shift = Number.isNaN(wanted) ? 0 : wanted - Date.now();
export const now = () => new Date(Date.now() + shift);

export const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Yerevan", year: "numeric", month: "2-digit", day: "2-digit" }).format(now()); // "2027-02-14"
export const holiday = holidayOn(today);
if (holiday) document.documentElement.dataset.holiday = holiday;

const DAY = 86_400_000;
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);
export const isDay = (iso: string) => /^\d{4}-\d\d-\d\d$/.test(iso) && !Number.isNaN(Date.parse(iso)) && addDays(iso, 0) === iso;

// "30 December 2026" / "2026 թ. դեկտեմբերի 30". With `on`, the Armenian says "on that day": ... 30-ին.
export function longDate(lang: string, iso: string, on = false): string {
  const [y, m, d] = iso.split("-").map(Number);
  return lang === "hy" ? `${y} թ. ${MONTHS.hy[m - 1]} ${d}${on ? "-ին" : ""}` : `${d} ${MONTHS.en[m - 1]} ${y}`;
}
export const weekday = (lang: string, iso: string) => WEEKDAYS[lang === "hy" ? "hy" : "en"][new Date(`${iso}T00:00:00Z`).getUTCDay()];

// A number from 0 to n - 1 that is the same for everyone all day and looks like chance. `which` gives
// another one for the same day.
export function luckOfTheDay(n: number, which = 0): number {
  let x = Date.parse(today) / DAY + which * 100_003; // the number of the day, well shaken
  x = Math.imul(x ^ (x >>> 7), 2_654_435_761);
  return (Math.imul(x ^ (x >>> 15), 2_246_822_519) >>> 0) % n;
}
