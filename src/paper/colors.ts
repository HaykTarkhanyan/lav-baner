// Which paper a picture is cut from. Every picture always gets the same colors, on every page, picked by its
// name; colors that the picture already uses for its own things are left out.
import type { Picture } from "../beads/parse";

const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16_777_619) >>> 0, 2_166_136_261) >>> 7;
const pick = <T extends { not: string[] }>(list: T[], id: string, used: Set<string>) => {
  const free = list.filter((x) => !x.not.some((c) => used.has(c)));
  return (free.length ? free : list)[hash(id) % (free.length || list.length)];
};
const usedBy = (p: Picture) => new Set(p.layers.flatMap((l) => l.beads.map((b) => b.color)));

// On a colored sheet: the sheet and the paper of the figures on it.
const SHEETS = [
  { sheet: "#f5bd3c", ink: "#2f4f9f", not: ["apricot"] },
  { sheet: "#f5bd3c", ink: "#7d2c56", not: ["apricot", "red"] },
  { sheet: "#8ecbc6", ink: "#27305f", not: ["blue"] },
  { sheet: "#bfe0e2", ink: "#c2432e", not: ["red", "blue", "snow", "pink"] },
  { sheet: "#ee9a6b", ink: "#27305f", not: ["red", "pink", "brown"] },
  { sheet: "#c5cc6a", ink: "#3a4a8f", not: ["green", "apricot"] },
  { sheet: "#f3b9a9", ink: "#2f4f9f", not: ["pink", "red"] },
  { sheet: "#c9c1ea", ink: "#4a3f96", not: ["stone", "pink"] },
];
// Straight on the page, by day and by night.
const INKS = [
  { ink: "#3f63b5", not: ["blue"] },
  { ink: "#cf4a35", not: ["red", "pink", "brown"] },
  { ink: "#3d8a63", not: ["green"] },
  { ink: "#7a62c4", not: ["stone", "blue"] },
  { ink: "#2f9296", not: ["blue", "green"] },
  { ink: "#d9702f", not: ["apricot", "red", "brown"] },
];
const DONKEY = "#3f63b5"; // the donkey is the donkey everywhere
// Things with a color of their own.
const OWN: Record<string, string> = {
  tatev: "#b0452f", "way-aragats": "#8f93cf", "way-sevan": "#a8573c", "way-selim": "#9a6a48", "way-karahunj": "#7f7a9c",
  haze: "#8f93cf", sun: "#f29a2e", "section-sayings": DONKEY, "load-donkey": "#cf4a35", dove: "#8f9cc9",
};

// Pictures where chance picked something silly: pink snow, a red walnut tree.
const PAIRS: Record<string, [string, string]> = {
  "mi-caghkov-garun": ["#7cc0bf", "#3f63b5"],
  "popok-tnkoghy": ["#f5d58a", "#2f6b4a"],
  "shnic-maz-pokel": ["#bfe0e2", "#8a5530"],
};

export function colorsOf(p: Picture) {
  const used = usedBy(p);
  const own = PAIRS[p.id];
  if (own) return { sheet: own[0], onSheet: own[1], onPage: own[1] };
  const sheet = pick(SHEETS, p.id, used);
  const page = pick(INKS, p.id, used).ink;
  const isDonkey = /donkey|^esh|^mer-eshn|^shy/.test(p.id);
  if (isDonkey) {
    const s = pick(SHEETS.filter((x) => x.ink === "#2f4f9f" || x.ink === "#3a4a8f"), p.id, used);
    return { sheet: s.sheet, onSheet: DONKEY, onPage: DONKEY };
  }
  return { sheet: sheet.sheet, onSheet: sheet.ink, onPage: OWN[p.id] ?? page };
}
