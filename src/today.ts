// Runs in the browser: looks up whether today is one of the footer's days and marks the page with it.
// Everything that depends on the day imports this, so whoever comes first does the marking.
import { holidayOn } from "./holidays";

const asked = new URLSearchParams(location.search).get("day");
const inYerevan = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Yerevan", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export const today = asked && /^\d{4}-\d\d-\d\d$/.test(asked) ? asked : inYerevan; // "2027-02-14"
export const holiday = holidayOn(today);
if (holiday) document.documentElement.dataset.holiday = holiday;
