// The donkey's walk from Yerevan to Munich and back (browser only). It set out on the day the footer went
// live and does 25 km a day, between eight in the morning and six in the evening where it is. The way goes
// through Georgia, along the Black Sea, over Istanbul and the Balkans; the kilometres are straight from
// place to place (haversine), so they are honest to about a tenth. In each city it rests for a week.
import { now } from "./today";

const START = Date.UTC(2026, 11, 29) / 86_400_000;
const PER_DAY = 25;
const REST = 7; // days

// English, Armenian, km from Yerevan, time zone
const PLACES: [string, string, number, string][] = [
  ["Yerevan", "Երևան", 0, "Asia/Yerevan"], ["Ashtarak", "Աշտարակ", 19, "Asia/Yerevan"], ["Aparan", "Ապարան", 51, "Asia/Yerevan"],
  ["Spitak", "Սպիտակ", 79, "Asia/Yerevan"], ["Vanadzor", "Վանաձոր", 98, "Asia/Yerevan"], ["Alaverdi", "Ալավերդի", 133, "Asia/Yerevan"],
  ["Marneuli", "Մառնեուլի", 177, "Asia/Tbilisi"], ["Tbilisi", "Թբիլիսի", 203, "Asia/Tbilisi"], ["Gori", "Գորի", 267, "Asia/Tbilisi"],
  ["Khashuri", "Խաշուրի", 309, "Asia/Tbilisi"], ["Kutaisi", "Քութայիսի", 389, "Asia/Tbilisi"], ["Batumi", "Բաթումի", 503, "Asia/Tbilisi"],
  ["Rize", "Ռիզե", 617, "Europe/Istanbul"], ["Trabzon", "Տրապիզոն", 685, "Europe/Istanbul"], ["Giresun", "Գիրեսուն", 797, "Europe/Istanbul"],
  ["Ordu", "Օրդու", 841, "Europe/Istanbul"], ["Samsun", "Սամսուն", 974, "Europe/Istanbul"], ["Merzifon", "Մերզիֆոն", 1061, "Europe/Istanbul"],
  ["Tosya", "Տոսյա", 1181, "Europe/Istanbul"], ["Bolu", "Բոլու", 1388, "Europe/Istanbul"], ["Izmit", "Իզմիթ", 1528, "Europe/Istanbul"],
  ["Istanbul", "Ստամբուլ", 1614, "Europe/Istanbul"], ["Corlu", "Չորլու", 1714, "Europe/Istanbul"], ["Edirne", "Էդիրնե", 1832, "Europe/Istanbul"],
  ["Plovdiv", "Պլովդիվ", 1991, "Europe/Sofia"], ["Sofia", "Սոֆիա", 2123, "Europe/Sofia"], ["Nis", "Նիշ", 2258, "Europe/Belgrade"],
  ["Jagodina", "Յագոդինա", 2347, "Europe/Belgrade"], ["Belgrade", "Բելգրադ", 2458, "Europe/Belgrade"], ["Novi Sad", "Նովի Սադ", 2530, "Europe/Belgrade"],
  ["Szeged", "Սեգեդ", 2642, "Europe/Budapest"], ["Kecskemet", "Կեչկեմետ", 2722, "Europe/Budapest"], ["Budapest", "Բուդապեշտ", 2805, "Europe/Budapest"],
  ["Gyor", "Դյոր", 2912, "Europe/Budapest"], ["Vienna", "Վիեննա", 3023, "Europe/Vienna"], ["Melk", "Մելք", 3100, "Europe/Vienna"],
  ["Linz", "Լինց", 3178, "Europe/Vienna"], ["Salzburg", "Զալցբուրգ", 3285, "Europe/Vienna"], ["Rosenheim", "Ռոզենհայմ", 3354, "Europe/Berlin"],
  ["Munich", "Մյունխեն", 3406, "Europe/Berlin"],
];
export const WAY = PLACES[PLACES.length - 1][2];

export interface Whereabouts {
  km: number; // from Yerevan
  part: number; // 0 = Yerevan, 1 = Munich
  heading: "munich" | "yerevan";
  resting: boolean;
  from: [string, string]; // the places it is between, in walking order, English and Armenian
  to: [string, string];
  hour: number; // where it is
  asleep: boolean;
}

export const hourIn = (zone: string) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hourCycle: "h23" }).format(now()));

export function whereabouts(): Whereabouts {
  // One round: there, a week in Munich, back, a week in Yerevan.
  const oneWay = WAY / PER_DAY;
  const round = 2 * (oneWay + REST);
  const local = now().getTime() / 86_400_000 + 4 / 24; // days, by the clock in Yerevan
  const days = Math.floor(local);
  const walked = Math.min(1, Math.max(0, ((local - days) * 24 - 8) / 10)); // the share of today's way behind it
  const t = Math.max(0, days - START + walked) % round;
  let km: number;
  let heading: Whereabouts["heading"] = "munich";
  let resting = false;
  if (t < oneWay) km = t * PER_DAY;
  else if (t < oneWay + REST) [km, resting] = [WAY, true];
  else if (t < 2 * oneWay + REST) [km, heading] = [WAY - (t - oneWay - REST) * PER_DAY, "yerevan"];
  else [km, heading, resting] = [0, "yerevan", true];

  const next = Math.min(PLACES.length - 1, Math.max(1, PLACES.findIndex((p) => p[2] > km)));
  const after = km >= WAY ? PLACES.length - 1 : next;
  const [a, b] = [PLACES[after - 1], PLACES[after]];
  const near = km - a[2] < b[2] - km ? a : b;
  const hour = hourIn(near[3]);
  const [from, to] = heading === "munich" ? [a, b] : [b, a];
  return {
    km: Math.round(km),
    part: km / WAY,
    heading,
    resting,
    from: [from[0], from[1]],
    to: [to[0], to[1]],
    hour,
    asleep: hour >= 21 || hour < 6,
  };
}
