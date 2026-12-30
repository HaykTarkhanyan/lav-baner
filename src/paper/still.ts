// Paper pictures without a stylesheet, for files that have to carry their own colors: the share pictures
// (src/share.ts) and the icon (scripts/icons.mjs). The colors are the day's, from src/styles/paper.css.
import type { Picture } from "../beads/parse";
import { BIRD } from "./bird";
import { piecesOf } from "./cut";
import { HAND } from "./hand";
import { puppetAt } from "./puppet";

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, share: number, b: string) => {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x.map((v, i) => Math.round(v * share + y[i] * (1 - share)).toString(16).padStart(2, "0")).join("")}`;
};
const COLOR: Record<string, string> = {
  red: "#cf3a35", apricot: "#f5bd3c", blue: "#2f9296", green: "#4f9152", pink: "#f0a08a", brown: "#7a4a2b", stone: "#7d86cc", snow: "#fffdf5", black: "#27213f", skin: "#e9a878",
};
const fillOf = (name: string, ink: string, behind: string) =>
  name === "ink" ? ink
  : name === "soft" ? mix(ink, 0.55, "#fffdf5")
  : name === "faint" ? mix(ink, 0.22, "#fffdf5")
  : name === "ink-light" ? mix(ink, 0.86, "#ffffff")
  : name === "ink-dark" ? mix(ink, 0.74, "#150f33")
  : name === "paper" ? behind
  : name.endsWith("-dark") ? mix(COLOR[name.slice(0, -5)], 0.76, "#150f33")
  : name.endsWith("-light") ? mix(COLOR[name.slice(0, -6)], 0.72, "#ffffff")
  : COLOR[name];
const SHADE = 'fill="#1a1030" fill-opacity=".3"';
// Classes become colors. A shadow falls a sixth of a bead to the right and a third down, in whatever units
// the drawing around it uses (the puppet has about seven to a bead).
const painted = (svg: string, ink: string, behind: string, bird = false) => {
  let units = bird ? 12 : 1;
  return svg.replace(/<g class="puppet"|class="(sh|c-[a-z-]+)( whole)?"/g, (all, name, whole) => {
    if (!name) {
      units = 7;
      return all;
    }
    const rule = `fill-rule="${whole ? "nonzero" : "evenodd"}"`;
    return name === "sh" ? `${SHADE} ${rule} transform="translate(${(0.16 * units).toFixed(2)} ${(0.32 * units).toFixed(2)})"` : `fill="${fillOf(name.slice(2), ink, behind)}" ${rule}`;
  });
};

export function stillPicture(p: Picture, ink: string, behind: string): string {
  const later = new Set(["f2", "g2", "g3", "wink"]); // the picture as it stands still
  return p.layers
    .filter((l) => !l.motion || !later.has(l.motion))
    .map((l) => {
      const hand = HAND[p.id]?.[p.layers.indexOf(l)];
      if (hand !== undefined) return painted(hand, ink, behind);
      if (l.stamp) return painted(puppetAt(l.stamp.x, l.stamp.y, l.stamp.flip), ink, behind);
      return piecesOf(l)
        .map(({ color, d }) => (color === "paper" ? "" : `<path d="${d}" ${SHADE} fill-rule="evenodd" transform="translate(.16 .32)"/>`) + `<path d="${d}" fill="${fillOf(color, ink, behind)}" fill-rule="evenodd"/>`)
        .join("");
    })
    .join("");
}

export const stillBird = painted(BIRD, "#3f63b5", "#fff3d6", true)
  .replaceAll(COLOR.blue, "#3f63b5") // the bird is blue, not teal
  .replace(/class="bird-(legs|crest)"/g, `fill="none" stroke="${COLOR.red}" stroke-width="2.8" stroke-linecap="round"`);
