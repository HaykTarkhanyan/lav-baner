// The donkey's walk from Yerevan to Tatev and back (browser only). It set out on 29 December 2026 and does
// 25 km a day, between eight in the morning and six in the evening. The way goes round by Aparan, Vanadzor,
// Sevan and over the Selim pass; the kilometres are straight from place to place (haversine), so they are
// honest to about a tenth. At each end it rests for three days.
import { now } from "./today";

const START = Date.UTC(2026, 11, 29) / 86_400_000;
const PER_DAY = 25;
const REST = 3; // days

// English, Armenian, km from Yerevan
const PLACES: [string, string, number][] = [
  ["Yerevan", "Երևան", 0], ["Ashtarak", "Աշտարակ", 19], ["Aparan", "Ապարան", 51], ["Spitak", "Սպիտակ", 79], ["Vanadzor", "Վանաձոր", 98],
  ["Dilijan", "Դիլիջան", 130], ["Sevan", "Սևան", 152], ["Gavar", "Գավառ", 179], ["Martuni", "Մարտունի", 207], ["Yeghegnadzor", "Եղեգնաձոր", 252],
  ["Vayk", "Վայք", 266], ["Sisian", "Սիսիան", 318], ["Goris", "Գորիս", 344], ["Tatev", "Տաթև", 361],
];
export const WAY = PLACES[PLACES.length - 1][2];

export interface Whereabouts {
  km: number; // from Yerevan
  part: number; // 0 = Yerevan, 1 = Tatev
  heading: "tatev" | "yerevan";
  resting: boolean;
  from: [string, string]; // the places it is between, in walking order, English and Armenian
  to: [string, string];
  asleep: boolean;
}

export const hourInYerevan = () => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Yerevan", hour: "2-digit", hourCycle: "h23" }).format(now()));

export function whereabouts(): Whereabouts {
  // One round: there, three days in Tatev, back, three days in Yerevan.
  const oneWay = WAY / PER_DAY;
  const round = 2 * (oneWay + REST);
  const local = now().getTime() / 86_400_000 + 4 / 24; // days, by the clock in Yerevan
  const days = Math.floor(local);
  const walked = Math.min(1, Math.max(0, ((local - days) * 24 - 8) / 10)); // the share of today's way behind it
  const t = Math.max(0, days - START + walked) % round;
  let km: number;
  let heading: Whereabouts["heading"] = "tatev";
  let resting = false;
  if (t < oneWay) km = t * PER_DAY;
  else if (t < oneWay + REST) [km, resting] = [WAY, true];
  else if (t < 2 * oneWay + REST) [km, heading] = [WAY - (t - oneWay - REST) * PER_DAY, "yerevan"];
  else [km, heading, resting] = [0, "yerevan", true];

  const next = Math.min(PLACES.length - 1, Math.max(1, PLACES.findIndex((p) => p[2] > km)));
  const after = km >= WAY ? PLACES.length - 1 : next;
  const [a, b] = [PLACES[after - 1], PLACES[after]];
  const [from, to] = heading === "tatev" ? [a, b] : [b, a];
  const hour = hourInYerevan();
  return { km: Math.round(km), part: km / WAY, heading, resting, from: [from[0], from[1]], to: [to[0], to[1]], asleep: hour >= 21 || hour < 6 };
}
