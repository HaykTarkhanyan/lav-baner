// Cuts a bead chart (src/beads/*.txt) out of paper: the beads of one color become a piece with smooth,
// slightly faceted edges, and smaller pieces lie on bigger ones, which reach a little under them, like in a
// collage. The charts stay as they are, so every picture, movement and scene of the site keeps working.
import type { Layer } from "../beads/parse";

type Pt = [number, number];
const STEP = 0.25; // the field is measured every quarter bead
const S2 = 0.62 * 0.62; // how soft a bead is
const EDGE = 0.47; // where the scissors go: keeps a line one bead wide one bead wide
const REACH = 1.75;

// Every bead spreads softly around itself; the outline is where the sum falls below EDGE. Stairs turn into
// slopes, and beads that only touch at a corner still hold together.
function outline(cells: Pt[]): Pt[][] {
  const left = Math.min(...cells.map((c) => c[0])) - 2;
  const top = Math.min(...cells.map((c) => c[1])) - 2;
  const nx = Math.round((Math.max(...cells.map((c) => c[0])) + 2 - left) / STEP) + 1;
  const ny = Math.round((Math.max(...cells.map((c) => c[1])) + 2 - top) / STEP) + 1;
  const soft = new Float64Array(nx * ny);
  const dot = new Float64Array(nx * ny); // a bead on its own stays a bead
  const r = Math.ceil(REACH / STEP);
  const has = new Set(cells.map(([x, y]) => `${x},${y}`));
  const joints: Pt[] = [];
  for (const [x, y] of cells)
    for (const dx of [-1, 1]) if (has.has(`${x + dx},${y + 1}`) && !has.has(`${x + dx},${y}`) && !has.has(`${x},${y + 1}`)) joints.push([x + dx / 2, y + 0.5]);
  for (const [x, y] of [...cells, ...joints]) {
    const cx = Math.round((x - left) / STEP);
    const cy = Math.round((y - top) / STEP);
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const d2 = (i * i + j * j) * STEP * STEP;
        const at = (cy + j) * nx + cx + i;
        soft[at] += Math.exp(-d2 / (2 * S2)) / (2 * Math.PI * S2);
        dot[at] = Math.max(dot[at], 1 + (0.503 - Math.sqrt(d2)) * 1.2);
      }
  }
  // Never exactly zero: a cut through a grid point would belong to four squares at once.
  const f = soft.map((v, i) => Math.max(v / EDGE, dot[i]) - 1 || 1e-9);

  // Marching squares: a piece of outline per square, then the pieces are joined end to end.
  const next = new Map<string, Pt>();
  const key = (p: Pt) => `${Math.round(p[0] * 1e5)},${Math.round(p[1] * 1e5)}`;
  const starts = new Map<string, Pt>();
  const add = (a: Pt, b: Pt) => {
    next.set(key(a), b);
    starts.set(key(a), a);
  };
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const [a, b, c, d] = [f[j * nx + i], f[j * nx + i + 1], f[(j + 1) * nx + i + 1], f[(j + 1) * nx + i]];
      const kind = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (c > 0 ? 2 : 0) | (d > 0 ? 1 : 0);
      if (kind === 0 || kind === 15) continue;
      const at = (x: number, y: number): Pt => [left + (i + x) * STEP, top + (j + y) * STEP];
      const T = () => at(a / (a - b), 0);
      const R = () => at(1, b / (b - c));
      const B = () => at(d / (d - c), 1);
      const L = () => at(0, a / (a - d));
      // paper is always on the same side of the cut
      if (kind === 1) add(L(), B());
      else if (kind === 2) add(B(), R());
      else if (kind === 3) add(L(), R());
      else if (kind === 4) add(R(), T());
      else if (kind === 5) (add(L(), T()), add(R(), B()));
      else if (kind === 6) add(B(), T());
      else if (kind === 7) add(L(), T());
      else if (kind === 8) add(T(), L());
      else if (kind === 9) add(T(), B());
      else if (kind === 10) (add(T(), R()), add(B(), L()));
      else if (kind === 11) add(T(), R());
      else if (kind === 12) add(R(), L());
      else if (kind === 13) add(R(), B());
      else add(B(), L());
    }
  const loops: Pt[][] = [];
  while (starts.size) {
    const [first, p] = starts.entries().next().value as [string, Pt];
    const loop: Pt[] = [];
    for (let k = first, at = p; starts.has(k); ) {
      loop.push(at);
      starts.delete(k);
      at = next.get(k)!;
      k = key(at);
    }
    if (key(next.get(key(loop.at(-1)!))!) !== first) throw new Error("An outline of a paper cut does not close");
    if (loop.length > 5) loops.push(loop);
  }
  return loops;
}

// Fewer, longer cuts (Douglas-Peucker on a closed outline).
function facets(loop: Pt[], tolerance: number): Pt[] {
  const far = (a: number, b: number): [number, number] => {
    const [p, q] = [loop[a], loop[b % loop.length]];
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
    const len = Math.hypot(dx, dy) || 1e-9;
    let best = 0;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = [loop[i][0] - p[0], loop[i][1] - p[1]];
      const d = dx || dy ? Math.abs(x * dy - y * dx) / len : Math.hypot(x, y);
      if (d > best) [best, at] = [d, i];
    }
    return [best, at];
  };
  const cut = (a: number, b: number): Pt[] => {
    const [d, i] = far(a, b);
    return d <= tolerance || i < 0 ? [loop[a]] : [...cut(a, i), ...cut(i, b)];
  };
  let opposite = 0;
  loop.forEach((p, i) => {
    const d = (q: Pt) => Math.hypot(q[0] - loop[0][0], q[1] - loop[0][1]);
    if (d(p) > d(loop[opposite])) opposite = i;
  });
  return [...cut(0, opposite), ...cut(opposite, loop.length)];
}

const draw = (loops: Pt[][], tolerance: number) =>
  loops
    .map((l) => facets(l, tolerance))
    .filter((l) => l.length > 2)
    .map((l) => `M${l.map(([x, y]) => `${+x.toFixed(2)} ${+y.toFixed(2)}`).join("L")}Z`)
    .join("");

// Some beads as one piece of paper, for scenes that change a picture while it is looked at (src/acts.ts).
export const cutCells = (cells: { x: number; y: number }[]) => (cells.length ? draw(outline(cells.map((c): Pt => [c.x, c.y])), 0.15) : "");

export interface Piece {
  color: string;
  d: string;
}
// The pieces of one layer, the biggest first. Holes ("paper") come last and show what is behind the picture.
// Cut once: the same pictures stand on hundreds of pages.
const kept = new WeakMap<Layer, Piece[]>();
export function piecesOf(layer: Layer): Piece[] {
  let pieces = kept.get(layer);
  if (!pieces) kept.set(layer, (pieces = cutOut(layer)));
  return pieces;
}
function cutOut(layer: Layer): Piece[] {
  const byColor = new Map<string, Pt[]>();
  for (const b of layer.beads) byColor.set(b.color, [...(byColor.get(b.color) ?? []), [b.x, b.y]]);
  const order = [...byColor].sort((a, b) => Number(a[0] === "paper") - Number(b[0] === "paper") || b[1].length - a[1].length);
  return order.map(([color, cells], i) => {
    const own = new Set(cells.map(([x, y]) => `${x},${y}`));
    const under = order
      .slice(i + 1)
      .flatMap(([, later]) => later)
      .filter(([x, y]) => [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => own.has(`${x + dx},${y + dy}`))));
    return { color, d: draw(outline([...cells, ...under]), cells.length < 6 ? 0.07 : 0.15) };
  });
}
