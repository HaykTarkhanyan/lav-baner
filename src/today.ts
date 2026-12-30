// Runs in the browser: looks up whether today is one of the footer's days and marks the page with it.
// Everything that depends on the day imports this, so whoever comes first does the marking.
import { holidayOn } from "./holidays";
import { MONTHS, WEEKDAYS } from "./months";

const asked = new URLSearchParams(location.search).get("day");
const inYerevan = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Yerevan", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export const today = asked && /^\d{4}-\d\d-\d\d$/.test(asked) ? asked : inYerevan; // "2027-02-14"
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
