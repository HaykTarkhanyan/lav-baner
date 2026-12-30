// Bead pictures: text charts in src/beads/*.txt, turned into small SVG paths at build time.
// No imports from Astro, so scripts/beads.mjs can use this file too (Node strips the types).
//
//   = donkey            starts a picture; its rows follow, one character per bead
//   ~ bob 12,3          starts a moving part, its top left bead at column 12, row 3
//   + donkey 4,2 flip   stamps another picture's still rows here ("flip" mirrors it,
//                       a motion name makes the stamp move)
//   ; a comment
import { readFileSync, statSync } from "node:fs";

export const CHART_FILES = ["src/beads/sayings.txt", "src/beads/scenes.txt", "src/beads/acts.txt", "src/beads/footer.txt"];

// One character per bead. "." and space are empty.
export const COLORS: Record<string, string> = {
  "#": "ink",
  o: "soft", // ink, lighter
  "-": "faint", // ink, much lighter
  w: "paper", // the page's background, to cut a shape out of what is behind it
  r: "red",
  a: "apricot",
  b: "blue",
  g: "green",
  p: "pink",
  n: "brown",
  m: "stone", // a mountain far away
  s: "snow",
  k: "black", // black in both themes; give it an "o" outline so it shows at night
};

// Motions are CSS classes (src/styles/beads.css). All of them move by whole beads.
export const MOTIONS = [
  "f1", "f2", // two frames taking turns
  "g1", "g2", "g3", // three frames taking turns
  "bob", "hop", "nod", "sway", "shake", "slide",
  "rise", "fall", "drip", "blink", "wink", "beat", "cross", "grow",
] as const;
export type Motion = (typeof MOTIONS)[number];

export interface Layer {
  motion?: Motion;
  late?: boolean; // starts half a cycle later, so twins don't move in step
  stamp?: { source: string; x: number; y: number; flip: boolean }; // a donkey: drawn by hand instead (src/paper)
  beads: { x: number; y: number; color: string }[];
}
export interface Picture {
  id: string;
  left: number; // where the picture starts; moving parts may reach above or left of 0
  top: number;
  width: number;
  height: number;
  layers: Layer[];
}

interface RawPart {
  kind: "rows" | "stamp";
  line: number;
  x: number;
  y: number;
  motion?: Motion;
  late: boolean;
  flip: boolean;
  source?: string;
  rows: string[];
}

export function parseCharts(files: { path: string; text: string }[]): Map<string, Picture> {
  const raw = new Map<string, { where: string; parts: RawPart[] }>();
  for (const { path, text } of files) {
    let parts: RawPart[] | undefined;
    text.split(/\r?\n/).forEach((full, i) => {
      const line = full.trimEnd();
      const where = `${path} line ${i + 1}`;
      if (!line || line.startsWith(";")) return;
      const fail = (msg: string): never => {
        throw new Error(`${where}: ${msg}`);
      };
      if (line.startsWith("= ")) {
        const id = line.slice(2).trim();
        if (!/^[a-z0-9-]+$/.test(id)) fail(`"${id}" is not a valid picture id (a-z, 0-9 and -)`);
        if (raw.has(id)) fail(`picture "${id}" exists already (${raw.get(id)!.where})`);
        parts = [{ kind: "rows", line: i + 1, x: 0, y: 0, late: false, flip: false, rows: [] }];
        raw.set(id, { where, parts });
        return;
      }
      if (!parts) return void fail("rows before the first '= id' line");
      if (line.startsWith("~ ") || line.startsWith("+ ")) {
        const [mark, first, ...rest] = line.split(/\s+/);
        const part: RawPart = { kind: mark === "~" ? "rows" : "stamp", line: i + 1, x: 0, y: 0, late: false, flip: false, rows: [] };
        const words = mark === "~" ? [first, ...rest] : rest;
        if (mark === "+") part.source = first;
        for (const word of words) {
          if (/^-?\d+,-?\d+$/.test(word)) [part.x, part.y] = word.split(",").map(Number);
          else if (word === "flip" && mark === "+") part.flip = true;
          else if (word === "late") part.late = true;
          else if ((MOTIONS as readonly string[]).includes(word)) part.motion = word as Motion;
          else fail(`"${word}" is not a motion (${MOTIONS.join(", ")}) or a position like 12,3`);
        }
        if (mark === "~" && !part.motion) fail("a '~' part needs a motion");
        parts.push(part);
        return;
      }
      for (const ch of line) {
        if (ch !== "." && ch !== " " && !COLORS[ch]) fail(`unknown bead "${ch}"; use one of . ${Object.keys(COLORS).join(" ")}`);
      }
      const current = parts[parts.length - 1];
      if (current.kind === "stamp") fail("a stamp has no rows of its own; start a new part with '~'");
      current.rows.push(line);
    });
  }

  const beadsOf = (part: RawPart): Layer["beads"] =>
    part.rows.flatMap((row, y) =>
      [...row].flatMap((ch, x) => (COLORS[ch] ? [{ x: x + part.x, y: y + part.y, color: COLORS[ch] }] : [])),
    );
  const pictures = new Map<string, Picture>();
  for (const [id, { parts }] of raw) {
    const layers: Layer[] = [];
    for (const part of parts) {
      let beads = beadsOf(part);
      if (part.kind === "stamp") {
        const source = raw.get(part.source!);
        if (!source) throw new Error(`Bead charts, line ${part.line}: "${id}" stamps "${part.source}", which does not exist`);
        beads = beadsOf(source.parts[0]);
        const right = Math.max(...beads.map((b) => b.x));
        beads = beads.map((b) => ({ x: (part.flip ? right - b.x : b.x) + part.x, y: b.y + part.y, color: b.color }));
      }
      if (beads.length === 0) continue;
      const stamp = part.kind === "stamp" && part.source === "donkey" ? { source: part.source, x: part.x, y: part.y, flip: part.flip } : undefined;
      const last = layers[layers.length - 1];
      // Still parts next to each other are one layer; later beads cover earlier ones.
      if (last && !last.motion && !part.motion && !stamp && !last.stamp) {
        const taken = new Set(beads.map((b) => `${b.x},${b.y}`));
        last.beads = [...last.beads.filter((b) => !taken.has(`${b.x},${b.y}`)), ...beads];
      } else layers.push({ motion: part.motion, late: part.late || undefined, stamp, beads });
    }
    const all = layers.flatMap((l) => l.beads);
    if (all.length === 0) throw new Error(`Bead picture "${id}" has no beads`);
    const left = Math.min(...all.map((b) => b.x));
    const top = Math.min(...all.map((b) => b.y));
    const width = Math.max(...all.map((b) => b.x)) + 1 - left;
    const height = Math.max(...all.map((b) => b.y)) + 1 - top;
    pictures.set(id, { id, left, top, width, height, layers });
  }
  return pictures;
}

// The beads of one color as path data: every run of neighbours in a row is one horizontal line.
// With round caps and a dash of length 0 the line shows as a row of round beads.
export function pathsOf(layer: Layer): { color: string; d: string }[] {
  const byColor = new Map<string, Map<number, number[]>>();
  for (const b of layer.beads) {
    const rows = byColor.get(b.color) ?? new Map<number, number[]>();
    rows.set(b.y, [...(rows.get(b.y) ?? []), b.x]);
    byColor.set(b.color, rows);
  }
  return [...byColor].map(([color, rows]) => {
    let d = "";
    for (const [y, xs] of [...rows].sort((a, b) => a[0] - b[0])) {
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length; ) {
        let j = i;
        while (xs[j + 1] === xs[j] + 1) j++;
        // The extra .01 keeps the last bead from being lost to rounding.
        d += `M${xs[i]} ${y}h${j === i ? ".01" : `${j - i}.01`}`;
        i = j + 1;
      }
    }
    return { color, d };
  });
}

// The picture at rest as one color per cell, later layers covering earlier ones: what you would stitch.
export function stillGrid(p: Picture): Map<string, string> {
  const cells = new Map<string, string>();
  for (const layer of p.layers) {
    if (layer.motion && ["f2", "g2", "g3", "wink"].includes(layer.motion)) continue;
    for (const b of layer.beads) {
      const key = `${b.x},${b.y}`;
      if (b.color === "paper") cells.delete(key); // a hole shows the cloth
      else cells.set(key, b.color);
    }
  }
  return cells;
}

let cached: { key: string; pictures: Map<string, Picture> } | undefined;

// All pictures, read again only when a chart file changes (so `astro dev` shows edits).
export function getPictures(): Map<string, Picture> {
  const key = CHART_FILES.map((f) => statSync(f).mtimeMs).join(" ");
  if (cached?.key !== key) {
    cached = { key, pictures: parseCharts(CHART_FILES.map((path) => ({ path, text: readFileSync(path, "utf-8") }))) };
  }
  return cached.pictures;
}
