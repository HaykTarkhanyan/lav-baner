# Long Armenian words broke in the middle in phone titles

**Symptom:** on a 375 px phone the music page's title read «Երաժշտությու / ն». Live since 2026-12-29 and not noticed, because the checks looked for sideways scrolling and `overflow-wrap: anywhere` prevents exactly that.

**Cause:** the picture next to the title leaves about 250 px, and the title never went below 52 px.

**Fix:** `titleFit()` in `src/i18n.ts` passes the length of the longest word to the CSS. Above 7 letters the title goes below the picture on phones, in a size that fits.

**Check:** measure whether a word's own range has more than one line box (`Range.getClientRects()`), on every title at 320, 375 and 430 px: 306 checks in about a minute (`_private/polish_2026-12-31/titles.js`).
