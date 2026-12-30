// Pictures drawn by hand instead of being cut from their chart (cut.ts). Each one replaces layers of a chart,
// by number, on the chart's own grid (1 = one bead), so movements, scenes and overlays keep fitting. The
// charts stay the source for the stitch patterns, and of every picture that is not in here.
import { SUNK, puppetAt } from "./puppet";

type Pt = [number, number];
const cut = (d: string, color: string) => `<path class="sh" d="${d}"/><path class="c-${color}" d="${d}"/>`;
const flat = (d: string, color: string) => `<path class="c-${color}" d="${d}"/>`; // printed on, no shadow
const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
// A strip of paper bent at every point, with round ends.
function strip(points: Pt[], width: number): string {
  const r = width / 2;
  const n = (v: number) => +v.toFixed(2);
  let d = points.map(([x, y]) => dot(n(x), n(y), n(r))).join("");
  for (let i = 1; i < points.length; i++) {
    const [[x1, y1], [x2, y2]] = [points[i - 1], points[i]];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const [ox, oy] = [(-(y2 - y1) / len) * r, ((x2 - x1) / len) * r];
    // Same direction as the dots, so that where they overlap they add up instead of cutting holes.
    d += `M${n(x1 - ox)} ${n(y1 - oy)}L${n(x1 + ox)} ${n(y1 + oy)}L${n(x2 + ox)} ${n(y2 + oy)}L${n(x2 - ox)} ${n(y2 - oy)}Z`;
  }
  return d;
}
const limb = (points: Pt[], width: number, color: string) => {
  const d = strip(points, width);
  return `<path class="sh whole" d="${d}"/><path class="c-${color} whole" d="${d}"/>`;
};

// ---------- «Կարմիր կովը կաշին չի փոխում»
const COW_LEG_BACK = "M3.4 10.4C3.1 12.4 4.2 13.2 4.1 14.5L3.9 16.7L6 16.7L6.2 14.4C6.5 13.3 8 12.5 8.2 10.8Z";
const COW_LEG_FRONT = "M14.5 11C14.5 13 15.2 14 15.2 16.7L17.2 16.7C17.2 14.4 18.1 13 18.3 11Z";
const cowLeg = (d: string, x: number, dx: number, color: string) =>
  `<g transform="translate(${dx} 0)">${cut(d, color)}${flat(`M${x} 16.2L${x + 2.3} 16.2L${x + 2.6} 17.5L${x - 0.3} 17.5Z`, "black")}</g>`;
const COW =
  cowLeg(COW_LEG_BACK, 3.8, 2.7, "red-dark") +
  cowLeg(COW_LEG_FRONT, 15.1, -2.6, "red-dark") +
  cut("M8 12.5C8.2 14.3 9.7 14.8 10.8 14C11.6 13.4 11.7 12.9 11.6 12.4Z", "pink") +
  cut("M3.2 7.6C3.4 5.9 4.8 5.3 6.8 5.4C10 5.6 13.5 5.7 16.8 5.2C18.6 4.9 19.6 4.1 21 3.9L23 8.5C21.6 10.5 20 11.7 18.4 12.5C15 13.6 8 13.6 5 12.9C3.4 12.4 2.8 10 3.2 7.6Z", "red") +
  cowLeg(COW_LEG_BACK, 3.8, 0, "red") +
  cowLeg(COW_LEG_FRONT, 15.1, 0, "red") +
  flat("M7.9 7.2C9.4 6.3 11.9 6.7 12.3 8.2C12.7 9.9 11 10.9 9.3 10.5C7.4 10.1 6.7 8 7.9 7.2Z", "snow") +
  flat("M15.5 7.9C16.5 7.3 17.5 8 17.3 9.1C17 10.2 15.3 10.1 15 9.2Z", "snow") +
  cut("M21.7 2.3C20.5 1.7 19.9 .6 20.3 -.7C21 .1 22 .6 23.1 1.7Z", "snow") +
  cut("M26.3 2.3C27.5 1.7 28.1 .6 27.7 -.7C27 .1 26 .6 24.9 1.7Z", "snow") +
  cut("M20.8 3C19.3 2.1 17.9 2.3 17.4 3.2C18 4.5 19.5 4.9 20.9 4.5Z", "red-dark") +
  cut("M27.2 3C28.7 2.1 30.1 2.3 30.6 3.2C30 4.5 28.5 4.9 27.1 4.5Z", "red-dark") +
  cut("M20.3 3.4C20.7 2 22.3 1.5 24 1.5C25.7 1.5 27.3 2 27.7 3.4C27.9 5.2 27 6.7 26.5 8.2L21.5 8.2C21 6.7 20.1 5.2 20.3 3.4Z", "red") +
  flat("M23.3 1.55L24.7 1.55L25.2 7.2L22.8 7.2Z", "snow") +
  cut("M21.2 7.5C22 6.6 26 6.6 26.8 7.5C27.5 8.7 26.9 10.3 25.5 10.6C24.4 10.8 23.6 10.8 22.5 10.6C21.1 10.3 20.5 8.7 21.2 7.5Z", "pink") +
  flat(dot(22.8, 8.5, 0.34) + dot(25.2, 8.5, 0.34) + dot(21.9, 4.7, 0.44) + dot(26.1, 4.7, 0.44), "black");
const cowTail = (p: Pt[]) => {
  const [x, y] = p[p.length - 1];
  return limb(p, 0.85, "red-dark") + cut(`M${x - 0.5} ${y - 0.4}C${x - 1.3} ${y + 0.9} ${x - 1.1} ${y + 2.2} ${x - 0.3} ${y + 3}C${x + 0.8} ${y + 2.1} ${x + 1.1} ${y + 0.8} ${x + 0.6} ${y - 0.4}Z`, "black");
};
const COW_GRASS = cut("M25.5 9.9C26.9 9 28.6 9.2 29.7 10.7C28 11.2 26.5 11 25.5 9.9Z", "green") + cut("M25.7 10C27 10.7 27.5 11.9 27.2 13.2C25.9 12.5 25.3 11.3 25.7 10Z", "green");

// ---------- the man who pulls (drawn in units of the donkey, 8.7 to a bead)
const at = ([x, y]: Pt): Pt => [(x - 242) * 0.115 + 30.3, (y - 167) * 0.115 + 16.5];
const lean = (angle: number) => ([x, y]: Pt): Pt => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const [dx, dy] = [x - 258, y - 164]; // over his feet
  return [258 + dx * c - dy * s, 164 + dx * s + dy * c];
};
interface Pose { legs: [Pt[], Pt[]]; torso: Pt[]; arms: [Pt[], Pt[]]; head: Pt; cap: Pt; shoes: [Pt, Pt]; tilt: number }
const PULL: Pose = {
  legs: [[[290, 131], [287, 150], [273, 161]], [[288, 131], [268, 148], [254, 161]]],
  torso: [[288, 129], [299, 103]],
  arms: [[[297, 104], [272, 110], [250, 95]], [[300, 101], [274, 105], [246, 92]]],
  head: [306, 80], cap: [306, 80], shoes: [[271, 163], [251, 163]], tilt: 0,
};
const DOWN: Pose = {
  legs: [[[292, 156], [276, 140], [264, 126]], [[292, 156], [270, 150], [254, 138]]],
  torso: [[293, 154], [314, 139]],
  arms: [[[312, 140], [322, 122], [318, 106]], [[313, 142], [300, 124], [290, 112]]],
  head: [326, 122], cap: [343, 98], shoes: [[262, 121], [250, 134]], tilt: 0.35,
};
function man(pose: Pose, angle: number, rope: boolean): string {
  const turn = lean(angle);
  const go = (p: Pt): Pt => at(turn(p));
  const all = (p: Pt[]) => p.map(go);
  const [hx, hy] = go(pose.head);
  const shoe = (p: Pt, k: number) => {
    const [x, y] = rope ? at(p) : go(p);
    return cut(rope ? `M${x - 0.95} ${y + 0.45}C${x - 0.9} ${y - 0.5} ${x + 0.3} ${y - 0.75} ${x + 1} ${y - 0.35}L${x + 0.95} ${y + 0.45}Z` : dot(x, y, 0.72 + k), "black");
  };
  const t = (dx: number, dy: number, [ox, oy]: Pt = [hx, hy]) => {
    const a = angle * 0.6 + pose.tilt;
    return `${(ox + dx * Math.cos(a) - dy * Math.sin(a)).toFixed(2)} ${(oy + dx * Math.sin(a) + dy * Math.cos(a)).toFixed(2)}`;
  };
  const hand = go(pose.arms[1][2]);
  const capAt = pose.cap === pose.head || rope ? ([hx, hy] as Pt) : go(pose.cap);
  return (
    // the halter's end, then the rope up to his hands
    (rope ? limb([[26.3, 11.4], hand], 0.36, "snow") : "") +
    limb(all(pose.arms[0]), 0.85, "red-dark") +
    limb(all(pose.legs[0]), 1.3, "green-dark") + shoe(pose.shoes[0], 0) +
    limb(all(pose.legs[1]), 1.3, "green") + shoe(pose.shoes[1], 0.05) +
    limb(all(pose.torso), 2.5, "red") +
    cut(dot(+hx.toFixed(2), +hy.toFixed(2), 1.32), "skin") +
    flat(`M${t(-1.15, -0.1)}C${t(-2, 0)} ${t(-2, 0.75)} ${t(-1.1, 0.7)}Z`, "skin") +
    flat(`M${t(-1.75, 0.95)}C${t(-1.2, 0.35)} ${t(-0.4, 0.45)} ${t(-0.05, 1.1)}C${t(-0.7, 1.45)} ${t(-1.4, 1.4)} ${t(-1.75, 0.95)}Z`, "black") +
    flat(`M${t(-0.75, -0.25)}L${t(-0.4, -0.25)}L${t(-0.4, 0.1)}L${t(-0.75, 0.1)}Z`, "black") +
    cut(`M${t(-1.45, -0.45, capAt)}C${t(-1.5, -1.9, capAt)} ${t(0.2, -2.3, capAt)} ${t(1.3, -1.4, capAt)}C${t(1.7, -1, capAt)} ${t(1.7, -0.6, capAt)} ${t(1.5, -0.3, capAt)}L${t(-1.3, -0.45, capAt)}L${t(-2.6, -0.1, capAt)}L${t(-1.4, -0.95, capAt)}Z`, "black") +
    limb(all(pose.arms[1]), 0.95, "red") +
    cut(dot(+hand[0].toFixed(2), +hand[1].toFixed(2), 0.55), "skin")
  );
}
const HALTER = `<path class="c-snow" d="M25.7 8.7L26.2 8.6L26.7 11.5L26.1 11.7Z"/>`;

// ---------- Ararat, from Yerevan
const ARARAT =
  cut("M-.5 19.5C4 18.6 8 15.6 11.5 12.2C13.6 10.2 15.6 8.2 17.4 7.4C19.2 8.2 21 10.2 23 12C26 14.6 29 16.2 32 16.6C35.4 15 38.6 10.6 42 6.4C44.6 3.4 47 1 49.4 .1C50.6 -.4 52.4 -.4 53.6 .3C56 1.4 58 3.8 60.4 6.4C65 11.4 72 17 83.5 19.5Z", "stone") +
  // the side away from the sun
  flat("M52.5 -.1C55.5 1 58 3.8 60.4 6.4C65 11.4 72 17 83.5 19.5L61 19.5C60 15.8 57.8 13.2 57 10.2C56.3 7.4 54.2 4.6 52.5 -.1Z", "stone-dark") +
  flat("M17.5 7.4C19.2 8.2 21 10.2 23 12C26 14.6 29 16.2 32 16.6L28.5 19.5L21.6 19.5C21.4 16.4 19 14 18.7 11.3C18.5 9.7 17.9 8.5 17.5 7.4Z", "stone-dark") +
  cut("M42.9 5.4C45 3 47.2 1 49.4 .1C50.6 -.4 52.4 -.4 53.6 .3C55.7 1.3 57.6 3.4 59.6 5.5L57.7 5.2L56.6 7.2L54.6 4.9L53.2 7.9L51.4 5.3L49.4 8.6L47.8 5.6L46 7.4L45.1 5Z", "snow") +
  cut("M15.2 8.9C16 8.1 16.7 7.6 17.4 7.4C18.2 7.7 18.9 8.3 19.7 9.1L18.7 10L17.8 9.2L16.8 10.3L16.2 9.1Z", "snow") +
  cut("M-.5 19.5C6 17.2 12 18.3 19 17.7C27 17 33 18.3 41 17.5C50 16.7 58 18.4 66 17.8C73 17.4 79 18.7 83.5 19.5Z", "stone-light");
const SNOW_LOW =
  cut("M38.4 11C41 7.6 45 2.8 49.4 .1C50.6 -.4 52.4 -.4 53.6 .3C57.5 2.6 60.5 6.6 64.2 10.1L61.5 9.6L60 12.2L57.6 9.2L56 13L53.6 9.6L51.2 13.7L48.8 9.8L46.6 13L44.6 9.6L42.2 12.5L41.2 10.2Z", "snow") +
  cut("M12.4 11.4C14.4 9.4 16 8 17.4 7.4C19 8.1 20.6 9.8 22.3 11.4L20.6 11.1L19.4 13L17.8 11L16.2 13.2L14.8 11Z", "snow");

// ---------- Tatev, on the edge of its gorge
const arch = (x: number, y: number, w: number, h: number) => `M${x} ${y}L${x} ${y - h + w / 2}C${x} ${y - h - w * 0.15} ${x + w} ${y - h - w * 0.15} ${x + w} ${y - h + w / 2}L${x + w} ${y}Z`;
const TATEV_WINDOWS = [16.9, 18.55, 20.2].map((x) => arch(x, 7.8, 0.9, 2)).join("") + [12.5, 15.2, 21.9, 24.6].map((x) => arch(x, 13.8, 0.95, 2)).join("") + arch(5.6, 14, 1, 1.7) + arch(31.05, 14, 0.9, 1.5);
const cross = (x: number, y: number) => `M${x - 0.18} ${y}L${x - 0.18} ${y - 0.85}L${x - 0.6} ${y - 0.85}L${x - 0.6} ${y - 1.2}L${x - 0.18} ${y - 1.2}L${x - 0.18} ${y - 1.7}L${x + 0.18} ${y - 1.7}L${x + 0.18} ${y - 1.2}L${x + 0.6} ${y - 1.2}L${x + 0.6} ${y - 0.85}L${x + 0.18} ${y - 0.85}L${x + 0.18} ${y}Z`;
const TATEV =
  cut("M-.3 23.5L0 20.3L1.3 17.5C4 16.6 7 16.9 10 16.7L29 16.6C32.5 16.7 35.3 16.9 36.5 17.5L37.4 20.5L37.5 23.5Z", "stone") +
  flat("M7 17.2L8.7 17.1L6.9 20.3L7.9 23.5L5 23.5L5.2 20.4ZM15.3 17.1L16.8 17.1L15.1 20.1L16 23.5L13.3 23.5L13.3 20.2ZM26 17.1L27.7 17.1L26 20.4L27.2 23.5L24.2 23.5L24.1 20.4ZM34 17.4L35.2 17.4L34.3 20.4L35 23.5L32.8 23.5L32.7 20.5Z", "stone-dark") +
  cut("M3.6 15.2L3.6 11.5L8.7 11.5L8.7 15.2Z", "ink-light") + cut("M2.9 11.9L6.15 8.3L9.4 11.9Z", "ink-dark") + flat(cross(6.15, 8.6), "apricot") +
  cut("M29.3 15.2L29.3 12L33.7 12L33.7 15.2Z", "ink-light") + cut("M28.7 12.3L31.5 9.2L34.3 12.3Z", "ink-dark") + flat(cross(31.5, 9.5), "apricot") +
  cut("M10.7 15.2L10.7 10.7L14 8.5L24 8.5L27.3 10.7L27.3 15.2Z", "ink") +
  cut("M10 11.1L14 8.1L24 8.1L28 11.1L27.1 11.6L23.8 9.4L14.2 9.4L10.9 11.6Z", "ink-dark") +
  cut("M15.9 8.7L15.9 4.8L22.1 4.8L22.1 8.7Z", "ink-light") +
  cut("M15.1 5.2L19 -.1L22.9 5.2Z", "ink-dark") + flat(cross(19, 0.3), "apricot") +
  cut("M2.4 17.2L2.4 14.7L35.2 14.7L35.2 17.2Z", "ink-dark") + flat(arch(18.1, 17.2, 1.8, 2.1), "black") +
  flat(TATEV_WINDOWS, "black") +
  cut("M10.5 17.3C10.3 16.2 11.8 15.7 12.5 16.5C13.4 15.9 14.5 16.5 14.3 17.3Z", "green") + cut("M30 17.3C29.9 16.3 31.2 15.9 31.9 16.6C32.7 16.2 33.6 16.7 33.5 17.3Z", "green");

export const HAND: Record<string, Record<number, string>> = {
  donkey: { 0: puppetAt(0, 0) },
  "donkey-walk": { 0: puppetAt(0, 0), 1: "", 2: "" },
  "esh-cexic-hanel": {
    0: `<clipPath id="sunk"><rect x="-5" y="-30" width="80" height="${30 + SUNK}"/></clipPath><g clip-path="url(#sunk)">${puppetAt(0, 0)}</g>${HALTER}`,
    1: man(PULL, 0, true),
  },
  "pull-man": { 0: man(PULL, 0, true) },
  "pull-man-hard": { 0: man(PULL, 0.2, true) },
  "pull-man-down": { 0: man(DOWN, 0, false) },
  "karmir-kovy": { 0: COW, 1: cowTail([[3.5, 7.2], [1.7, 8.7], [1.3, 11.2]]), 2: cowTail([[3.5, 7.2], [1.3, 8.2], [0.1, 10.3]]), 3: COW_GRASS },
  ararat: { 0: ARARAT },
  "snow-low": { 0: SNOW_LOW },
  tatev: { 0: TATEV },
  "tatev-lights": { 0: `<path class="c-apricot" d="${TATEV_WINDOWS}"/>` },
};
