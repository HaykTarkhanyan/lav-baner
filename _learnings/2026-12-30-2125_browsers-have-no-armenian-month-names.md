# Chrome answers "December" when asked for a month in Armenian

**Symptom:** the gift card of the walnut tree said «տնկել է 2026 թ. December 30-ին».

**Cause:** `new Intl.DateTimeFormat("hy-AM", { month: "long" })` fell back to English month and weekday names in the browser, without an error. (Seen in the Chromium that Playwright drives, 2026-12-30.) The Armenian text around it was right, so only looking at the page showed it.

**Fix:** `src/months.ts` has the names (months in the genitive, as dates need them); the build and the browser both use it.

**Consequences:** don't use `Intl` for Armenian words. For numbers and time zones it is fine.
