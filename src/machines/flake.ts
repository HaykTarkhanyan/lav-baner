// A paper snowflake: a round sheet folded into twelve, seen as one wedge with its tip at (0, 0) and its axis
// going up to 1. Whatever is cut out of the wedge is cut out of all twelve layers.
export type Pt = [number, number];
export type Cut = Pt[]; // a closed outline
export const LAYERS = 12;
const HALF = Math.PI / LAYERS; // half of the wedge's angle
export const MOST = 14; // cuts; more would not fit in a link

// The wedge before anybody touches it: a straight rim, like a folded sheet has.
export const WEDGE: Cut = [[0, 0], [-Math.tan(HALF), 1], [Math.tan(HALF), 1]];

// ---- in a link: every cut is a word of point pairs, 64 steps each way
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const [X0, X1, Y0, Y1] = [-0.4, 0.4, -0.05, 1.1];
const step = (v: number, from: number, to: number) => LETTERS[Math.round(Math.min(1, Math.max(0, (v - from) / (to - from))) * 63)];
const back = (c: string, from: number, to: number) => from + (LETTERS.indexOf(c) / 63) * (to - from);
export const pack = (cuts: Cut[]) => cuts.map((c) => c.map(([x, y]) => step(x, X0, X1) + step(y, Y0, Y1)).join("")).join(".");
export function unpack(text: string): Cut[] | undefined {
  if (!/^[\w-]+(\.[\w-]+)*$/.test(text)) return;
  const cuts = text.split(".").map((w) => Array.from({ length: w.length / 2 }, (_, i): Pt => [back(w[2 * i], X0, X1), back(w[2 * i + 1], Y0, Y1)]));
  if (cuts.length > MOST || text.split(".").some((w) => w.length % 2 || w.length < 6)) return;
  return cuts;
}

// A hand draws hundreds of points; a dozen say the same (Douglas-Peucker).
export function fewer(line: Pt[], tolerance = 0.011): Pt[] {
  if (line.length < 3) return line;
  const [a, b] = [line[0], line[line.length - 1]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let [worst, at] = [0, 0];
  for (let i = 1; i < line.length - 1; i++) {
    const [x, y] = [line[i][0] - a[0], line[i][1] - a[1]];
    const d = len ? Math.abs(x * (b[1] - a[1]) - y * (b[0] - a[0])) / len : Math.hypot(x, y);
    if (d > worst) [worst, at] = [d, i];
  }
  return worst <= tolerance ? [a, b] : [...fewer(line.slice(0, at + 1), tolerance).slice(0, -1), ...fewer(line.slice(at), tolerance)];
}

// Cuts nobody planned: notches in both edges, a few holes, a trimmed rim. Always leaves the paper in one piece.
export function chance(random: () => number = Math.random): Cut[] {
  const r = (a: number, b: number) => a + random() * (b - a);
  const cuts: Cut[] = [];
  for (const side of [-1, 1]) {
    let y = r(0.16, 0.3);
    while (y < 0.86) {
      const edge = (h: number) => side * h * Math.tan(HALF);
      const [tall, deep] = [r(0.05, 0.13), r(0.3, 0.62)];
      const inner = y + tall * r(0.2, 0.8);
      cuts.push([[edge(y) + side * 0.03, y], [edge(inner) * (1 - deep), inner], [edge(y + tall) + side * 0.03, y + tall]]);
      y += tall + r(0.05, 0.16);
    }
  }
  const tip = r(0.72, 0.9);
  cuts.push([[-0.36, 1.06], [-0.36, tip], [-0.17 * tip, tip + r(-0.02, 0.06)], [0, r(0.94, 1)], [0.17 * tip, tip + r(-0.02, 0.06)], [0.36, tip], [0.36, 1.06]]);
  cuts.push([[-0.05, -0.04], [-0.05, r(0.05, 0.08)], [0.05, r(0.05, 0.08)], [0.05, -0.04]]);
  return cuts.slice(0, MOST);
}
