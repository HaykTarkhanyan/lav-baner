# An SVG inside another SVG takes its size from attributes, not from CSS

**Symptom:** the donkey on the graph filled the whole screen, its beads as big as the logos next to it.

**Cause:** the bead pictures get their size from CSS (`.beads { width: calc(var(--w) * var(--u)) }`). That works for an `<svg>` in HTML. Placed inside the graph's own `<svg>`, Chromium ignored the CSS width and height, and without the attributes a nested `<svg>` is 100% of its parent.

**Fix:** set `width` and `height` as attributes, computed from the `viewBox` (`src/components/GraphView.astro`).

**Consequence:** any bead picture put inside another SVG needs the same.
