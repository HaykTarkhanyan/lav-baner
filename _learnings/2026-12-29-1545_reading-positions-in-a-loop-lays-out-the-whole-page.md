# Reading a position after every change made the browser lay out the whole page up to 30 times

**Symptom:** on Lighthouse's slow phone the home page scored 60 for performance, with about half of all the work being layout. The old version (before the bead pictures) had the same problem.

**Cause:** `fitTopics()` hid one hashtag, read `offsetTop`, hid the next one, read again. Each read forces a layout of everything that changed, and the page has about 7,500 nodes.

**Fix:** read all widths once and do the arithmetic (`src/components/Home.astro`), and `content-visibility: auto` on the home page's sections, so far-away ones are not laid out at all.

**Measured** (home page, phone size, CPU slowed 4x, median of 5 alternating runs, before = commit b70d618):

```text
                 before   after
first paint     2692 ms  1016 ms
layout          3420 ms  1983 ms
all main-thread 4995 ms  3820 ms
```

**Disproven on the way:** `text-wrap: balance / pretty` and `text-rendering: optimizeLegibility` cost nothing measurable (4 runs each), and neither do the bead pictures.

**Consequences:** `content-visibility` clips a section to its box, so the sections got 1rem of room for hanging quotes and jumping beads. It also gives far sections a guessed height, so a jump to a card checks its position once the scrolling is over (`reveal()`).
