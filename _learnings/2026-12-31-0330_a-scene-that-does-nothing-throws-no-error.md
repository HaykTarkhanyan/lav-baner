# A scene that does nothing throws no error

**Symptom:** after the switch to cut paper, six of the 15 acting sayings did nothing or half of what they should: the cow took no paint, the king was not shaved, the duct tape, the bald man's hair and the snoring were invisible, and all the snow vanished with the first flower. It was live for a few hours.

**Cause:** those scenes read single beads out of the SVG paths (`M3 4h2.01`) and wrote single beads back. Paper paths look different, so the reader found nothing and returned an empty list; an empty list paints nothing. What was written had no area, and paper is filled, not stroked.

**Why the test missed it:** it pressed every picture four times and collected page errors. There were none. I also reported "all scenes work" from that, which was more than it showed.

**Fix:** `cellsOf()` now throws when a piece does not know its beads, and the scenes work with clipping and scraps. The test (`_private/style_lab/acts.js`) photographs every scene while it acts, and the pictures have to be looked at.

**Rule:** "no errors" is not "it works". For anything that is supposed to be seen, check what is seen.
