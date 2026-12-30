// A tune as beads: 32 steps from left to right, 12 notes from low (bottom) to high. The notes are a minor
// pentatonic scale, in which nothing clashes, so whatever somebody stitches sounds fine.
export const STEPS = 32;
export const NOTES = 12;
export type Tune = number[]; // one number per step; bit n = note n, 0 the lowest

const SEMITONES = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27];
export const pitch = (note: number) => 220 * 2 ** (SEMITONES[note] / 12);

// 12 bits per step = two characters that survive in an address.
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
export const pack = (tune: Tune) => tune.map((s) => LETTERS[s >> 6] + LETTERS[s & 63]).join("");
export function unpack(text: string): Tune | undefined {
  if (text.length !== STEPS * 2 || [...text].some((c) => !LETTERS.includes(c))) return;
  return Array.from({ length: STEPS }, (_, i) => LETTERS.indexOf(text[2 * i]) * 64 + LETTERS.indexOf(text[2 * i + 1]));
}

// The outline of a bead picture as a melody: each step takes the highest bead of its part of the picture.
export function outline(cells: { x: number; y: number }[], steps = STEPS): Tune {
  const xs = cells.map((c) => c.x);
  const ys = cells.map((c) => c.y);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs) + 1, Math.min(...ys), Math.max(...ys)];
  return Array.from({ length: STEPS }, (_, i) => {
    if (i >= steps) return 0;
    const from = left + (i * (right - left)) / steps;
    const to = left + ((i + 1) * (right - left)) / steps;
    const here = cells.filter((c) => c.x + 0.5 >= from && c.x + 0.5 < to).map((c) => c.y);
    if (here.length === 0) return 0;
    return 1 << Math.round(((bottom - Math.min(...here)) / (bottom - top)) * (NOTES - 1));
  });
}
// Rows of characters, the top row is the highest note.
export const stitched = (rows: string[]): Tune =>
  Array.from({ length: STEPS }, (_, x) => rows.reduce((s, row, y) => (row[x] && row[x] !== "." ? s | (1 << (rows.length - 1 - y)) : s), 0));
