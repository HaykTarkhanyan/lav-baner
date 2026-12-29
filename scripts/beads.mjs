// Contact sheet of the bead pictures, to check a drawing by eye without building the site (~1 s).
//   npm run beads                      every picture -> _private/beads.png
//   npm run beads -- donkey tan        only pictures whose id contains one of the words
//   npm run beads -- --dark --out x.png donkey
// Moving parts are drawn in their first position; "f2", "g2", "g3" and "wink" parts are left out.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { getPictures } from "../src/beads/parse.ts";

const args = process.argv.slice(2);
const take = (flag) => {
  const i = args.indexOf(flag);
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const out = take("--out") ?? "_private/beads.png";
const cols = Number(take("--cols") ?? 5);
const second = args.includes("--second"); // show the other frame instead
const dark = args.includes("--dark");
const words = args.filter((a) => !a.startsWith("--"));

const LIGHT = { bg: "#f7eee9", ink: "#1c2546", soft: "#8d8f9d", faint: "#d3cbcd", paper: "#f7eee9", red: "#b3001b", apricot: "#f2a800", blue: "#0033a0", green: "#4f7a3a", pink: "#e88aa0", brown: "#8a5a3c", stone: "#c3b9c0", snow: "#ffffff", black: "#0b0b0d" };
const DARK = { bg: "#16171b", ink: "#eee7e2", soft: "#85838a", faint: "#3b3c42", paper: "#16171b", red: "#ff6b78", apricot: "#f2a800", blue: "#5d86e8", green: "#86b06c", pink: "#f09bb0", brown: "#b98a68", stone: "#3a3d4a", snow: "#eee7e2", black: "#000000" };
const C = dark ? DARK : LIGHT;

const list = [...getPictures().values()].filter((p) => words.length === 0 || words.some((w) => p.id.includes(w)));
if (list.length === 0) throw new Error(`No picture matches ${words.join(", ")}`);
const unit = 6;
const cellW = Math.max(...list.map((p) => p.width)) * unit + 24;
const cellH = Math.max(...list.map((p) => p.height)) * unit + 40;
const hiddenFirst = second ? ["f1", "g1", "g3"] : ["f2", "g2", "g3", "wink"];
let svg = "";
list.forEach((p, i) => {
  const x0 = (i % cols) * cellW + 12;
  const y0 = Math.floor(i / cols) * cellH + 8 + (cellH - 40 - p.height * unit);
  for (const layer of p.layers) {
    if (hiddenFirst.includes(layer.motion)) continue;
    for (const b of layer.beads)
      svg += b.color === "paper"
        ? `<rect x="${x0 + (b.x - p.left) * unit}" y="${y0 + (b.y - p.top) * unit}" width="${unit}" height="${unit}" fill="${C.paper}"/>`
        : `<circle cx="${x0 + (b.x - p.left + 0.5) * unit}" cy="${y0 + (b.y - p.top + 0.5) * unit}" r="${unit * 0.46}" fill="${C[b.color]}"/>`;
  }
  const base = y0 + p.height * unit + 1;
  svg += `<path d="M${x0} ${base}h${cellW - 24}" stroke="${C.faint}"/><text x="${x0}" y="${base + 16}" font-family="Consolas, monospace" font-size="12" fill="${C.soft}">${p.id} ${p.width}x${p.height}</text>`;
});
const W = Math.min(cols, list.length) * cellW;
const H = Math.ceil(list.length / cols) * cellH;
mkdirSync(dirname(out), { recursive: true });
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="${C.bg}"/>${svg}</svg>`)).png().toFile(out);
console.log(`${list.length} pictures -> ${out} (${W}x${H})`);
