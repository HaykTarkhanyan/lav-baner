# The rule that switches on page-to-page transitions has to be inline in the head

**Symptom:** going from one page to the next, the picture sometimes flew to its new place and sometimes the page just appeared, with `InvalidStateError: Transition was aborted because of invalid state. ViewTransition opt-in disabled` in the console. 3 of 8 page changes in fresh browser windows (Chrome, `astro preview`).

**Cause:** both pages must contain `@view-transition { navigation: auto }`. It was in the stylesheet, and the browser asked the new page before that file had been applied.

**Fix:** the rule sits in a small inline `<style>` at the top of the head (`src/layouts/Base.astro`). Same test afterwards: 0 of 12 aborted.

**Disproven on the way:** that the test tool's motion setting arrived late (it also failed with the system's own setting, and Windows animations are on), and that only hidden tabs were affected.
