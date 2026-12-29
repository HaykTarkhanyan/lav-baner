// The moon as beads, in its real phase. Used by the theme switch: the build draws tonight's moon for
// its own day, and the browser redraws it for the visitor's.
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // a known new moon
const MONTH = 29.530588853 * 86_400_000;

// 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter
export function moonPhase(at: Date): number {
  return (((at.getTime() - NEW_MOON) % MONTH) + MONTH) % MONTH / MONTH;
}

export const MOON_SIZE = 11;

// Path data for the lit and the dark beads (see Beads.astro for how a line becomes beads).
export function moonPaths(phase: number): { lit: string; dark: string } {
  const r = MOON_SIZE / 2;
  const turn = Math.cos(2 * Math.PI * phase); // 1 = new, -1 = full
  let lit = "";
  let dark = "";
  for (let y = 0; y < MOON_SIZE; y++) {
    for (let x = 0; x < MOON_SIZE; x++) {
      const dx = x - r + 0.5;
      const dy = y - r + 0.5;
      if (dx * dx + dy * dy > r * r) continue;
      const edge = Math.sqrt(r * r - dy * dy) * turn; // where light turns to shadow in this row
      // Seen from the northern hemisphere, a growing moon is lit on the right.
      const isLit = phase < 0.5 ? dx > edge : dx < -edge;
      if (isLit) lit += `M${x} ${y}h.01`;
      else dark += `M${x} ${y}h.01`;
    }
  }
  return { lit, dark };
}
