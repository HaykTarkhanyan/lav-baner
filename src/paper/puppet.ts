// The donkey, drawn by hand: a paper puppet whose legs turn on pins. It takes the place of the donkey chart
// (28 x 21 beads) wherever that is stamped, so its feet, back and head are where the chart has them.
const BODY =
  "M43 74C50 60 72 57 95 62C110 64 119 56 127 42C131 32 139 25 149 26C159 27 165 35 171 45C177 55 187 61 191 69C194 78 186 85 177 83C167 81 161 74 153 72C147 73 144 80 141 89C138 101 131 107 119 108C96 113 71 113 53 106C38 101 36 86 43 74Z";
const MUZZLE = "M178 58C186 62 190 65 191 69C194 78 186 85 177 83C173 82 170 80 167 78C170 70 173 63 178 58Z";
const EAR_NEAR = "M143 32C131 20 126 2 131 -14C142 -6 151 12 151 29Z";
const EAR_FAR = "M151 29C149 13 157 -4 169 -12C172 6 167 22 160 34Z";
const EAR_IN = "M143 26C136 17 132 6 133 -5C140 2 146 14 147 26Z";
const MANE = "M145 25C136 27 129 34 125 43C119 54 112 62 101 63C113 68 124 62 131 50C135 42 139 35 147 33Z";
const CROSS = "M104 62C108 74 109 84 107 94L113 93C115 83 114 72 111 63Z";
const TAIL = "M45 73C35 76 30 88 29 101L33 102C35 91 39 83 47 81Z";
const TUFT = "M29 99C23 108 24 119 29 126C35 119 37 108 34 100Z";
const LEG = {
  back: ["M41 82C39 98 45 107 48 117C50 126 47 136 47 147L59 147C59 136 61 127 63 118C66 108 73 102 74 90Z", "M46.6 143L59.4 143L61 152L46 152Z", 58],
  front: ["M112 90C112 106 116 120 116 147L128 147C128 128 133 112 134 92Z", "M115.6 143L128.4 143L130 152L115 152Z", 123],
} as const;

const cut = (d: string, cls: string) => `<path class="sh" d="${d}"/><path class="${cls}" d="${d}"/>`;
const leg = (which: keyof typeof LEG, far: boolean) => {
  const [d, hoof, pin] = LEG[which];
  const dx = !far ? 0 : which === "back" ? 13 : -13;
  return `<g transform="translate(${dx} 0)"><g class="pin pin-${which}${far ? "-far" : ""}" style="transform-origin:${pin}px 96px">${cut(d, far ? "c-ink-dark" : "c-ink-light")}<path class="c-black" d="${hoof}"/></g></g>`;
};
export const PUPPET =
  cut(TAIL, "c-ink-dark") + cut(TUFT, "c-black") + leg("back", true) + leg("front", true) + cut(EAR_FAR, "c-ink-dark") + cut(BODY, "c-ink") +
  leg("back", false) + leg("front", false) + cut(MUZZLE, "c-snow") + `<path class="c-black" d="${CROSS}"/><path class="c-black" d="${MANE}"/>` +
  cut(EAR_NEAR, "c-ink-light") + `<path class="c-pink" d="${EAR_IN}"/><circle class="c-black" cx="160" cy="46" r="3.6"/>`;

// Donkeys that are only half there in their chart: which part, and where the ground hides the rest.
export const SUNK: Record<string, { layer: number; ground: number }> = { "esh-cexic-hanel": { layer: 0, ground: 16.5 } };

// From its own units to beads, with its first bead at (x, y) of the chart.
export const puppetAt = (x: number, y: number, flip = false) =>
  `<g class="puppet" transform="translate(${flip ? x + 27.5 : x - 0.5} ${y + 20.5}) scale(${flip ? -1 : 1} 1) translate(1 0) scale(.146 .1262) translate(0 -152)">${PUPPET}</g>`;
