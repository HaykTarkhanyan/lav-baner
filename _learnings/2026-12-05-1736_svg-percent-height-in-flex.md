# An SVG with height: 100% inside a flex item collapses to 150 px

**Symptom:** on the graph page (feature branch, 2026-12-05) the graph came out as a tiny cluster at the top of an
otherwise empty stage, in all three looks. The zoom-to-fit had worked, but against the wrong box.

**Cause:** the stage got its height from `flex: 1` inside a column flex container (so the graph fills what the
header leaves of the screen). A percentage height on a child of a flex item whose height comes from flexing
resolves to `auto`, and an `<svg>` with an auto height falls back to its default 150 px. `fit()` read
`svg.getBoundingClientRect()` and scaled the whole graph into a 150 px strip.

**Fix:** position the SVG absolutely inside the stage (`position: absolute; inset: 0`), so its size comes from the
stage's box, not from a percentage. Measured after the fix at 1280 x 900: SVG height 660 px, graph fills the stage.

**Consequences:** any full-height widget (canvas, SVG, iframe) inside a flexed container should use absolute
positioning or an explicit height, not `height: 100%`. The same build also needed `width: 100%` on the `.wrap`
children of a column flex body, because their `margin-inline: auto` shrank them to their content.
