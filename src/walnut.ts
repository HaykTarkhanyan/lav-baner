// The visitor's walnut tree (browser only). «Պոպոկ տնկողը պոպոկ չի ուտում»: whoever plants a walnut tree
// doesn't eat its walnuts. It is planted on that saying's page, grows by real days, stands in the footer,
// and its walnuts can only be eaten by somebody else: the one who gets the link, which carries the day it
// was planted (?from=2026-12-30) and nothing more. Nothing is sent anywhere.
import { addDays, daysBetween, isDay, today } from "./today";

const KEY = "walnut";
const AGES = [0, 1, 3, 7, 21]; // days until it looks like walnut-0 ... walnut-4 (src/beads/acts.txt)
export const RIPE = AGES[AGES.length - 1];

export function planted(): string | undefined {
  try {
    const day = localStorage.getItem(KEY);
    return day && isDay(day) ? day : undefined;
  } catch (err) {
    console.warn("The browser blocks storage, so there is no place to plant a tree.", err);
  }
}
export function plant(): string {
  localStorage.setItem(KEY, today); // the caller shows the error when storage is blocked
  return today;
}
export const stageOf = (day: string) => AGES.filter((a) => daysBetween(day, today) >= a).length - 1;
export const isRipe = (day: string) => daysBetween(day, today) >= RIPE;
export const ripeOn = (day: string) => addDays(day, RIPE);

// The day in the address, when somebody was given a tree. A tree from the future is a typo.
export function given(): string | undefined {
  const day = new URLSearchParams(location.search).get("from");
  return day && isDay(day) && daysBetween(day, today) >= 0 ? day : undefined;
}
