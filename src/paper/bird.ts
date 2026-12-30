// The letter Լ as a bird, the way scribes began a page: the neck is the stem, the tail is the foot. Used in the
// name (Bird.astro), the icon (scripts/icons.mjs) and the share pictures. Its box is 134 x 162 from (-6, -8).
const NECK = "M20 34C14 52 24 70 17 92C10 112 12 132 30 138C62 146 96 134 124 146C112 128 86 120 66 122C48 124 40 116 42 98C44 76 36 58 38 36Z";
const RINGS: [number, string][] = [[42, "red"], [54, "apricot"], [66, "green"], [78, "red"], [90, "apricot"]];
const FEATHERS: [number, number, string][] = [[44, 128, "red"], [60, 130, "apricot"], [76, 131, "green"], [92, 135, "red"]];
const HEAD = "M20 38C12 24 20 10 33 12C46 14 46 30 38 38Z";
const WING = "M24 116C32 104 48 106 56 118C46 122 34 126 24 116Z";
const piece = (d: string, color: string) => `<path class="c-${color}" d="${d}"/>`;
const lifted = (d: string, color: string) => `<path class="sh" d="${d}"/>${piece(d, color)}`;

export const BIRD_BOX = "-6 -8 134 162";
export const BIRD =
  `<clipPath id="bird-neck"><path d="${NECK}"/></clipPath><path class="bird-legs" d="M34 137L32 151M42 139L42 151M27 152L46 152"/>` +
  lifted(NECK, "blue") +
  `<g clip-path="url(#bird-neck)">` +
  RINGS.map(([y, c]) => piece(`M8 ${y}C18 ${y + 6} 34 ${y + 6} 48 ${y - 1}L48 ${y + 8}C34 ${y + 15} 18 ${y + 15} 8 ${y + 9}Z`, c)).join("") +
  FEATHERS.map(([x, y, c]) => piece(`M${x} ${y}C${x + 10} ${y - 10} ${x + 22} ${y - 6} ${x + 30} ${y + 6}C${x + 18} ${y + 4} ${x + 8} ${y + 6} ${x} ${y}Z`, c)).join("") +
  `</g>` + lifted(WING, "apricot") +
  `<g class="bird-head"><path class="bird-crest" d="M32 12C30 4 36 0 38 -4M36 13C38 6 44 4 47 1"/>` + piece("M20 20L4 26L19 29Z", "apricot") + lifted(HEAD, "blue") +
  `<circle class="c-snow" cx="26" cy="21" r="3.4"/><circle class="c-black" cx="25.4" cy="21" r="1.6"/><circle class="c-red" cx="2" cy="30" r="5"/></g>`;
