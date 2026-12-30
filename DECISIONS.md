# Decisions

Newest first.

## 45. No bird letters

- **Date / status:** 2026-12-31, active (Aik: "I don't like the paper bird, it's too random"; asked which one: both)
- **Decision:** the name is set in cut-out letters only, «Լ» included. The icon is a blue «Լ» on a yellow sheet of paper, the root page's icon a light «Ա» on a blue one (repo hayktarkhanyan.github.io).
- **Why:** a bird has nothing to do with good things; it was there because manuscripts do it. The name also reads better as one word, and a plain letter is clearer at 16 px.
- **What stays from the manuscripts:** the border of lozenges on the sayings' own pages.
- **What would change this:** only Aik asking for it; the birds are in commit `c38f0e2`.

## 44. Four pictures by hand, and the scenes work the way paper does

- **Date / status:** 2026-12-31, active (Aik: "do now")
- **Decision:** the red cow, the man who pulls, Ararat and Tatev are drawn by hand (`src/paper/hand.ts`). A drawing replaces layers of a chart on the chart's own grid, so movements, overlays and scenes keep fitting, and the stitch patterns still come from the chart. Six of the 15 scenes were rewritten: they changed pictures bead by bead, and paper has no beads. Paint is now a second skin uncovered from left to right, the king's moustache falls in scraps, the melting snow is cut anew each time.
- **Why:** these four are seen most (two of them on every page), and the program can only smooth what a chart has. The six scenes had been silently broken since #41 went live a few hours earlier.
- **What would change this:** the program gets better at faces than a hand is.

## 43. No sound, anywhere

- **Date / status:** 2026-12-31, active (Aik: "pls don't do sound stuff anywhere at all")
- **Decision:** the music box of #38 is gone, with its page part, its code and its texts. Nothing on the site makes a sound, also not after a press.
- **Why:** Aik's call.
- **What would change this:** only Aik asking for it; the code is in commit `3630dab`.

## 42. The paper does what paper does

- **Date / status:** 2026-12-31, active (Aik: "yes; and put some more creativity into it"; the ideas are Claude's, so any of them may go)
- **Decision:** the footer is a page of a pop-up book and stands up the first time somebody gets there. "Show all" is a line to cut along: scissors run through it and the rest of the cards falls out. The day/night switch pulls a sheet with a torn edge over the page. The letters of the name land one by one, and turn over when pressed. On the big pictures the shadows fall away from the mouse. From December to February a paper snowflake hangs from the name: press it, cut a sheet folded into twelve, unfold it, hang it up, or send it in a link (`src/machines/flake.ts`, `Flake.astro`). The sections in the bar are colored tabs without emoji, so all twelve fit on one row in Armenian too.
- **Why:** a look that only changes colors is a skin. Each of these is something people do with paper, at the place where the page needs it anyway.
- **How it stays out of the way:** with "reduce motion" everything is simply there. The snowflake is the only new thing on the page, and only in winter; it stays in the visitor's browser, and a sent one travels after the `#`.
- **Checked:** 400 random snowflakes, none falls apart when unfolded, all survive the link.
- **Alternatives rejected:** a crumpled ball for an empty search (the eaten donkey's plate is the better joke); paper sounds (#43); tape on every logo (wallpaper).
- **What would change this:** Aik finds one too much. The effects are the last part of `src/styles/paper.css`.

## 41. The site is cut out of paper

- **Date / status:** 2026-12-31, active since Aik's "yes" the same day; replaces the beads of #25 to #29 (Aik about the five styles: "I like cut paper, it's quite colorful and nice, and also the line is nicely animated, some manuscript things are also nice")
- **Decision:** the whole site in cut paper. A program cuts the existing bead charts into pieces of paper (`src/paper/cut.ts`), so every picture, movement and scene keeps working and new ones are still drawn as charts. The donkey is a hand-drawn puppet with jointed legs (`src/paper/puppet.ts`). From the one-line style: a red thread that lays itself under the titles, and behind the donkey on its walk. From the manuscripts: a saying's own page has a border of lozenges (the Լ of the name was a bird until #45). The look is one stylesheet, `src/styles/paper.css`.
- **Why:** redrawing 167 charts by hand would take many rounds; cutting them takes a second, and the few that deserve it can be drawn by hand later.
- **What it costs:** the home page is 119 KB instead of 90 KB (zipped). The headings' font has no Latin letters, so English headings use a second one (Fredoka).
- **Alternatives rejected:** the other four styles (tuff: heavy and hard to read when small; one line: people come out clumsy; linocut: noisy when small; manuscript: too busy for every card). The page with all five is `_private/style_lab/index.html`.
- **What would change this:** Aik wants the dots back: they are in every commit up to `88d0b00`, and the charts are unchanged.

## 40. The donkey walks to Tatev; nothing on the site is about Munich any more

- **Date / status:** 2026-12-31, active (Aik: "remove munich stuff"; Tatev is Claude's pick)
- **Decision:** the footer runs from Ararat to Tatev. The donkey does the 361 km by Aparan, Vanadzor, Sevan and the Selim pass at the same 25 km a day, rests three days at each end, and carries on from where it was, because the first five places are the same. On its way stand Aragats, Sevanavank, the Selim caravanserai and Zorats Karer. Press Tatev and its master builder gets the wings he asked for. Gone: the Frauenkirche, the devil and his footprint, the Alps, the Oktoberfest wheel, the second clock and the second midnight.
- **Why:** Aik's call. An Armenian road fits a site that now opens in Armenian, and at two weeks each way there is something new to see much more often than on the five months to Munich.
- **How honest it is:** the wings are one of several stories about the name (master, apprentice or bricklayer, depending on who tells it); the other explanation is Saint Eustathius. The text says "they say". Kilometres are straight lines from town to town.
- **What would change this:** Aik prefers another end; it is the list in `src/journey.ts`, one chart and one legend.

## 39. Armenian is the default language: Armenian at the root, English under /en/

- **Date / status:** 2026-12-31, active (Aik: "make Armenian the default language")
- **Decision:** `/lav-baner/` and everything below it is Armenian, English lives under `/en/`. The old Armenian addresses under `/hy/` are 190 small pages that send people on and keep what came after `?` and `#`. The 404 page speaks Armenian unless the address is under `/en/`.
- **Why:** the address without a language is the default one, for people and for search engines. It is cheap now: the site is six weeks old and hardly indexed.
- **What it costs:** links to the English pages that somebody shared before today open in Armenian, with the switch at the top. GitHub Pages can't redirect by itself, so the old addresses are pages with a refresh.
- **Kept on purpose:** `x-default`, the page for people whose language is neither, stays English. A German reader gets more from it.
- **Alternatives rejected:** choosing by the browser's language (the same address would show different pages, and search engines see only one of them).
- **What would change this:** after about a year the pages under `/hy/` can go (`src/pages/hy/`).

## 38. Three pages that do what they are about: a network that learns, a music box, a donkey on the graph

- **Date / status:** 2026-12-30, the network and the graph active, the music box removed by #43 (Aik: "do another round of tasty things"; the ideas are Claude's, so any of them may go)
- **Decision:** (1) "Machine learning from zero" has a neural network that learns XOR when pressed (`src/machines/net.ts`, `Net.astro`): 2-4-1, 17 numbers, plain gradient descent in the visitor's browser, the threads are its real weights. (2) The music page has a music box of beads (`src/machines/tune.ts`, `Loom.astro`): 32 steps, 12 notes, starting with the outline of Ararat taken from the site's own picture. A tune can be sent as a link. (3) On the graph the donkey stands on its topic and walks to any entry it is sent to, by the shortest chain of links, and the panel names every stop.
- **Why:** each one shows its page's subject instead of decorating it. The network is not staged: over 2,000 random starts it learned 1,986 times, in 122 steps at the median, and says so when it gets stuck. The graph's walk answers a real question: how is this connected to that.
- **Sound, against #36:** #36 turned sounds down for the sayings. On the music page sound is the subject, and nothing plays before somebody presses Play or puts a bead on. The strings are computed (Karplus-Strong), so there are no audio files; measured 0.0 cents off on all 12 notes.
- **Alternatives rejected:** pages of their own (#35: a toy is not a good thing on the list; folded on the page they belong to, they stay out of the way); a real folk song as the first tune (needs a checked score, and the five-note scale can't hold most of them); tunes in `?tune=` (that reaches the server's log, the part after `#` doesn't).
- **What would change this:** Aik finds one too much. Each is one component and one line where it is used.

## 37. The footer's donkey is on a real walk, and both cities tell their legend

- **Date / status:** 2026-12-30, the walk and Ararat active, Munich superseded by #40 (Aik: "do some more stuff and have fun with footers"; the ideas are Claude's)
- **Decision:** the donkey in the footer no longer crosses the page in 40 seconds. It walks from Yerevan to Munich in real time (`src/journey.ts`): 25 km a day since 2026-12-29, 3,406 km over Tbilisi, the Black Sea coast, Istanbul, Sofia, Belgrade, Budapest and Vienna, a week of rest, and back. A line under the skyline says where it is. It strolls around its place, sleeps when it is night there, and somebody who comes back after weeks sees it walk the way it has done since. On its back it has what the page is about (`load-<section>` in `src/beads/footer.txt`). Pressing Ararat brings Noah's ark and a dove that settles on the donkey; pressing the Frauenkirche brings the devil, who stamps his foot. About one day in six the Alps can be seen from Munich. The church's windows are lit when it is evening there. In the first hour of the new year there are fireworks over the city where it is that hour, Yerevan first, Munich three hours later.
- **Why:** "true beats funny". A donkey that gets somewhere is a reason to look at the footer again next week; one that crosses the page is seen once. The footprint is a real legend (munich.travel, Wikipedia), the ark is Ararat's.
- **How honest it is:** the distances are straight lines from town to town, about a tenth short of the roads. 25 km a day is an ordinary day for a donkey (a rough figure, not from a source).
- **Alternatives rejected:** the direct way through Turkey from Yerevan (the border is closed, so it goes through Georgia); real weather in both cities (a third-party request on every page view).
- **What would change this:** Aik wants the old quick walk back; it is still on the #donkey page.

## 36. Sayings that act themselves out, a tree to give away, and a shy donkey

- **Date / status:** 2026-12-30, active (Aik, through another session: "experiment and have fun", no questions; everything here was picked by Claude, so any of it may go)
- **Decision:** on 15 sayings' pages the picture answers (`src/acts.ts`, one scene per saying). The scene has to be the saying: the red cow can't be repainted, the thief takes the word "egg" and then "horse" out of the title, "hop" said too early ends in the river, nine flowers do bring spring. On the walnut saying a visitor plants a tree that grows by real days (21 to the first walnuts) and stands in the footer; its walnuts can only be eaten by whoever gets the link (`src/walnut.ts`). Once a visit a shy donkey looks in from the margin, gets used to you, and doesn't know what an almond is (`Shy.astro`). A donkey left alone for 25 seconds falls asleep. About one day in five Ararat is in the haze. On 19 February, Tumanyan's birthday, the saying of the day is in his handwriting, and so is the title of a walnut tree somebody gave you.
- **Why:** the sayings describe things happening, so the site can do them. The rule from the sister project (`misc/math_platform`): the joke has to be made of the subject, one good place each, never in the way.
- **How it stays out of the way:** nothing covers text unless something was pressed. The shy one needs 76 px of empty margin and a mouse, so phones never meet it. With "reduce motion" scenes jump to their end and nobody comes. Everything is kept in the visitor's own browser; the gift link carries a date and nothing else.
- **Alternatives rejected:** a hunt for hidden things with a counter (it would be about collecting, not about the sayings); sounds; scenes for all 33 sayings (some would only be effects, and five of a kind are wallpaper).
- **What would change this:** Aik finds one of them too much. Each scene is one function in `acts.ts` plus one line in `actparts.ts`; removing both removes it.

## 35. No name page

- **Date / status:** 2026-12-29, active (Aik: "no need for this name thingy at all")
- **Decision:** `/name/` and everything behind it is gone, an hour after it went live. The old address shows the 404 page.
- **Why:** Aik's call. The site collects good things; a toy with visitors' names is something else.
- **What would change this:** Aik asks for it; the code is in commit `a15f063`.

## 34. A name page: Latin letters in, Armenian beads out

- **Date / status:** 2026-12-29, superseded by #35 (Aik had asked for "another round of nice ideas"; this one was picked by Claude)
- **Decision:** `/name/` spells a typed name in Armenian letters (`src/armenize.ts`: about 130 common names from a list, the rest by sound), shows it in the wordmark's beads, and saves it as a 1200 x 630 picture drawn in the browser. The Armenian can be corrected by hand, and `?n=Ani` makes a name sendable. The empty words section points to it.
- **Why:** the bead letters are the site's face, and everyone likes their own name. Nothing is sent anywhere.
- **Alternatives rejected:** rules only (they write «Դավիտ» for David); a transliteration package (not searched for: it would replace the 40 lines of sound rules, and the settled spellings would still need the list).
- **What would change this:** people keep getting a name wrong; then it joins the list in `armenize.ts`.

## 33. A game from the sayings' pictures

- **Date / status:** 2026-12-29, active (Aik: "another round of nice ideas"; picked by Claude)
- **Decision:** `/play/` shows ten pictures with four sayings each. English asks for the literal translation and then teaches the Armenian; Armenian asks for the saying itself. Wrong answers are of the same kind (donkeys among donkeys). The score is commented with one of the site's own sayings. No accounts, no high scores, nothing stored.
- **Why:** 33 pictures that each draw a sentence word for word are a quiz already. It teaches the sayings instead of listing them.
- **Alternatives rejected:** one puzzle a day for everyone (with 33 sayings it would repeat every month).
- **What would change this:** fewer than ten sayings with a picture and a translation (the build stops then).

## 32. Stitch patterns, and days the footer notices

- **Date / status:** 2026-12-29, active (as #33)
- **Decision:** each saying's page has its picture as a cross-stitch pattern to print: a symbol per color, the DMC thread numbers and the size. The numbers were matched to the site's colors against two published tables that agree (485 threads in both); they live in `src/components/Stitch.astro`. The footer marks New Year (to 13 January, and the donkey wears a hat), Trndez, Easter, 24 April (forget-me-nots, and the donkey stands still and silent), Vardavar, 28 May, 21 September and Oktoberfest (`src/holidays.ts`). `?day=2027-02-14` shows any day.
- **Why:** the pictures are drawn like cross-stitch, so it would be odd not to let people stitch them. Holidays are computed (Easter checked against dateutil for 2024-2030), so nobody has to remember to switch them on.
- **Alternatives rejected:** the blessing of the grapes in August (its date rule was not confirmed by the sources found).
- **What would change this:** Aik wants other days; add a rule in `holidays.ts` and a picture with the same name.

## 31. The root page hayktarkhanyan.github.io carries what search engines read only there

- **Date / status:** 2026-12-29, active (Aik approved: "Yes: page + SEO files")
- **Decision:** the separate repo `hayktarkhanyan.github.io` got a real front page linking the live project sites, a `robots.txt` that lists every project's sitemap, a `sitemap.xml` for projects without one, and the icon (the bead letter Ա). A new project site is added there (its README says how).
- **Why:** robots.txt, the site name and the icon in Google results are taken from the root of the domain, never from `/lav-baner/`. Before, the root was a "Quick test" page with one link and no robots.txt (404), so nothing led a crawler here; a web search for the site on 2026-12-29 found nothing.
- **Alternatives rejected:** a robots.txt inside this repo (ignored by search engines); a custom domain for lav-baner now (still the stronger option: own name and icon in results; Aik's call, see DEFERRED_TODO.md).
- **What would change this:** lav-baner moves to its own domain.

## 30. Search engines: own words per page, true dates, a check in every build, IndexNow

- **Date / status:** 2026-12-29, active (Aik: "spend a lot of effort on improving the SEO")
- **Decision:** `src/data/intros.yaml` holds a title and a line for every section and topic, in both languages. Sayings' pages are titled with the Armenian words plus "Armenian proverb in English" and show how to say them in Latin letters (`src/romanize.ts`). Entry pages link to three similar entries and to the previous and next one. Structured data has breadcrumbs, and lists point at our own entry pages. The sitemap has dates from `git blame` of items.yaml (`src/lastmod.mjs`). `scripts/check-seo.mjs` runs at the end of `npm run build` and fails it on missing or repeated titles and descriptions, broken inner links, wrong canonical or language links and sitemap mismatches. After a deploy, `scripts/indexnow.mjs` tells Bing, Yandex and others which pages changed.
- **Why:** 88 section and topic pages shared one template sentence, entry pages were two lines with no links onward, the sitemap had no dates. Yandex matters in Armenia, and IndexNow needs no account.
- **Alternatives rejected:** `added` as the sitemap date (false after an edit, and search engines stop trusting dates that lie); a marketplace IndexNow action (60 lines, no dependency); `llms.txt` (no search engine says it reads it).
- **What would change this:** the check blocks deploys for things nobody cares about; then turn that rule into a hint.

## 29. A share image per page, drawn at build time without a new library

- **Date / status:** 2026-12-29, active (this was idea I8, deferred on 2026-12-05 because it "needs a library")
- **Decision:** `src/share.ts` draws a 1200 x 630 PNG for each home, section, topic, collection and entry page in both languages (376), with the page's bead picture or logo. It uses `sharp`, which Astro already installs, and three cut-down fonts in `src/assets/fonts/share-*.ttf`. Finished images are kept in `node_modules/.astro/share`, which the deploy action caches.
- **Why:** links to this site travel through Telegram and Facebook, where the image is most of the message. Measured: about a minute to draw all of them when the template changes, nothing otherwise (build 18 s); 11 MB in total.
- **Alternatives rejected:** satori + resvg (two new dependencies for the same result); images without a palette (three times faster to draw, but 25 MB).
- **What would change this:** thousands of entries, or Astro dropping sharp.

## 28. The words section is live before it has words

- **Date / status:** 2026-12-29, active (Aik: "build section make it live but let it be empty for now")
- **Decision:** `words` ("Good words" / «Լավ բառեր») is a section like the others: a word needs `text` (the word) and `description`. While it is empty it shows a line asking for words, its chip has no number, and its page asks search engines not to index it. All three change by themselves with the first word.
- **Why:** Aik's decision. An indexed empty page would count against the site.
- **What would change this:** it stays empty for months; then hide it.

## 27. Day and night follow the system, and the sun in the top bar changes them

- **Date / status:** 2026-12-29, active
- **Decision:** a bead sun (or the moon in tonight's real phase) in the top bar switches between tuff and basalt. The choice is remembered only while it differs from the system's.
- **Why:** the site had two complete looks, and most visitors would never see the second.
- **Alternatives rejected:** a three-way light / dark / system menu (a setting nobody needs to understand).
- **What would change this:** nothing likely.

## 26. Everything drawn on the site is stitched from beads, from text charts

- **Date / status:** 2026-12-29, active (Aik asked for illustrations and small details "you notice", e.g. a donkey animation on the donkey page; he approved beads for the big emojis, the small chips in the section bar keep theirs)
- **Decision:** pictures are charts in `src/beads/*.txt`, one character per bead, drawn as SVG at build time in the same beads as the wordmark. Each of the 33 sayings has its own; so do sections, topics and collections, the footer (Ararat, Munich, and a donkey walking between them) and the 404 page. Ink only, with a color on the one thing the picture is about. They move by whole beads, and only when asked: under the mouse, in the middle of a touch screen, or for 16 seconds in a page's header; never with "reduce motion" on. Pointing at a card stitches its line, in red, blue and apricot if the entry is Armenian.
- **Why:** the wordmark was the one thing with character and nothing else picked it up; emojis differ per device and turned to smudges on Windows. A chart can be drawn in Notepad, like links.txt and picks.txt. A row of beads is one SVG line (round caps, dash length 0): the home page grew from 66 to 87 KB gzipped with 60 pictures on it.
- **Alternatives rejected:** hand-drawn vector illustrations (hard to keep in one style, and nobody else could add one); an icon set (not ours); generated images (heavy, no motion, no night version); pictures that move all the time.
- **What would change this:** Aik tires of the motion; `src/styles/beads.css` has it all in one place.

## 25. Fixes from the 2026-12-05 review: relations built once, sayings shuffled, stricter data rules

- **Date / status:** 2026-12-05, active (Hayk: "Fix all R1-R10")
- **Decision:** `getRelations()` builds once and again only when one of items.yaml, hidden.txt, links.txt or collections.yaml changes (keyed on their modification times), instead of on every page. The saying of the day goes through the sayings in an order shuffled with seed 509. Collections reject an empty `match` and an empty `topics` list; `added` must be a real calendar date. The graph search picks the exact name first, then names starting with the query, then shorter names; its panel says "1 thing" in the singular. Entry pages describe themselves to search engines as a WebPage about one thing, not a CollectionPage.
- **Why:** builds back to back on this laptop: 11.0 s and 11.0 s with the cache, 38.7 s and 38.9 s without (earlier uncached builds measured 13-17 s, so the gap depends on load). `astro dev` still shows a links.txt edit without a restart (tested: link added, page updated; file restored, page back). Shuffled, the 6 donkey sayings come at most 2 days in a row instead of 6. `match: {}`, `topics: []`, `2026-13-45` and `2026-02-30` each fail the build with a message. Search: "kargin" now opens #Kargin and "kargin hag" the show (before: the soundtracks playlist).
- **Alternatives rejected:** a cache without invalidation (`astro dev` would need a restart after every edit, as hidden.txt already does); trying seeds until no two donkey sayings touch (509 is the house seed, and 2 in a row is fine).
- **What would change this:** a data file the relations read is added and forgotten in `DATA_FILES`, so edits to it stop showing in `astro dev`.

## 24. A monthly link check that reports, never hides

- **Date / status:** 2026-12-05, active (Hayk picked I12)
- **Decision:** `scripts/check-links.mjs` requests every link of every visible entry (6 at a time, 20 s timeout, one slow retry for network errors, timeouts, 429 and 5xx). 404, 410, an unknown domain or a refused connection count as broken; 401/403/429/5xx and timeouts go to "check by hand". Facebook, Instagram, X, Telegram, LinkedIn and TikTok links are counted but not checked, because those sites block automated requests or answer 200 for pages that are gone. `.github/workflows/check-links.yml` runs it on the 1st of each month and keeps one open issue titled "Broken links" up to date, closing it when nothing is broken. A crash fails the run, so GitHub emails the owner. Exit codes: 0 fine, 10 broken links, anything else the check itself failed.
- **Why:** dead links quietly ruin a curated list. First run, 2026-12-05: 151 links checked in 17 s, 145 work, 0 broken, 6 to check by hand, 90 not checkable. The 6 were checked in a real browser: TUMO loads (it blocks scripts only), Boon TV and Nayiri load despite answering 500 and 503, the other three are known Cloudflare or login walls. Without the retry, 4 YouTube channels showed up as false alarms (`ERR_HTTP2_SESSION_ERROR` from parallel requests).
- **Alternatives rejected:** hiding broken entries automatically (a site down for a day would vanish from the list); a link-checker service or Action from the marketplace (another dependency for 80 lines, and none knows which of these sites lie about 200); checking on every push (slows deploys and hammers the same sites).
- **What would change this:** the "check by hand" list stays long and nobody reads it; then drop the known walls from it.

## 23. Saying of the day, chosen by the visitor's date

- **Date / status:** 2026-12-05, active (Hayk picked I5)
- **Decision:** the home page header shows one saying a day: day number (days since 1970 in the visitor's local date) modulo the number of sayings, in items.yaml order, linking to the saying's page. The build fills in the saying for its own day, so the block works without JS; the browser then swaps in the one for the visitor's date.
- **Why:** the site only rebuilds when something is pushed, so a build-time choice alone would stay the same for days. Tested by faking tomorrow's date in the browser: a different saying appeared.
- **Alternatives rejected:** a random saying per visit (not "of the day", and it changes on every reload); a scheduled daily rebuild (a deploy a day for one line of text).
- **What would change this:** the order feels repetitive (all the donkey sayings sit together in items.yaml); then shuffle with a fixed seed.

## 22. "Recently added" row and an RSS feed per language

- **Date / status:** 2026-12-05, active (Hayk picked I3 and I4)
- **Decision:** the home page shows the 6 newest entries (by `added`, ties in items.yaml order) under the collections; the row hides while filtering, like the collections. `/rss.xml` and `/hy/rss.xml` carry the 50 newest entries, linking to their entry pages, with section and topics as categories; every page announces the feed in its head, and the home footer links to it. Built with `@astrojs/rss` 4.0.20 (pinned).
- **Why:** gives returning visitors something new to look at and a way to follow. Both feeds parse as XML with 50 items each.
- **Alternatives rejected:** writing the XML by hand (a narrow need the official package covers); all 137 entries in the feed (a new subscriber would get 137 "new" items at once); "New" badges on cards (on a static site they go stale between deploys).
- **What would change this:** additions become rare enough that the row shows the same six for months; then show it only when something was added in the last few weeks.

## 21. Every entry carries the date it was added

- **Date / status:** 2026-12-05, active
- **Decision:** `added: YYYY-MM-DD` is required on every entry in items.yaml. The 142 existing entries were backfilled from git history: the first commit whose diff adds the entry's `- id:` line (`git log --reverse -G'^- id: <id>$'`), giving 77 on 2026-11-19, 46 on 2026-11-20 and 19 on 2026-11-23, which matches the session logs. Entry pages show the date; "Recently added" and the RSS feed sort by it.
- **Why:** Hayk picked I3 (Recently added) and I4 (RSS), which both need a date per entry.
- **Alternatives rejected:** reading dates from git at build time (the deploy checks out one commit, so there is no history in CI); an optional field (entries without a date would silently drop out of the feed).
- **What would change this:** entries get edited often enough that "updated" matters more than "added".

## 20. A page per entry, and a share button

- **Date / status:** 2026-12-05, active (Hayk picked I1 and I13)
- **Decision:** every visible entry gets `/entries/<id>/` and `/hy/entries/<id>/`: section, logo, name, description (or the saying with its translation and meaning), its links as labelled buttons, topics, the date added, "See it in the graph", a share button, the linked entries as cards and its collections as tiles. Cards get two small icons at the end of their footer: Details (the entry page) and Share. The card's name still opens the entry's own site. Share opens the phone's share sheet on touch screens and copies the link elsewhere; it is hidden without JS. The graph panel links to the entry page too.
- **Why:** a link to send for one thing, and a page search engines can find by the entry's name, Armenian names included. 376 pages, built in about 13 s. Measured at 1280 px: the two icons make cards 6 px taller on average (255 to 261 px).
- **Alternatives rejected:** making the card's name open the entry page (every card has opened the thing itself in one click since #2); a pop-up instead of a page (cannot be shared or indexed); short `/e/<id>/` URLs (the other pages are `/topics/`, `/sections/`, `/collections/`); share buttons per network (trackers and clutter); the share sheet on desktop too (missing in some desktop browsers, odd in others).
- **What would change this:** visitors rarely open Details, or Hayk wants the name itself to open the entry page.

## 19. Design picks for links, collections and the graph

- **Date / status:** 2026-12-05, active (Hayk picked from three versions each on `_private/variants_2026-12-05/review.html`)
- **Decision:** "See also" shows chips with the linked entry's logo, collections dashed (V1b). The home page shows collections as a row of tiles above the sections (V2a). A collection page has its note on top and the usual card grid below (V3a). The graph draws entries as their logos, Armenian ones ringed in apricot, and topics and collections as pills (V4b).
- **Why:** Hayk's choice. I had recommended V2a and V3a as well, but the plain text line for V1 and the beads for V4; he preferred the more visual versions.
- **Alternatives rejected:** V1a one muted text line, V1c a folded "See also" button; V2b folder cards inside the sections, V2c links under the intro; V3b a sticky side note, V3c a numbered list; V4a dots coloured by section (also broke the rule that colour means Armenian), V4c beads.
- **What would change this:** cards with many links make the chips crowded (V1a is the fallback); more than about 8 collections push the first cards too far down (V2c); the logo graph gets slow or unreadable as entries grow (V4c).

## 18. Graph view: d3-force laid out, drawn as plain SVG

- **Date / status:** 2026-12-05, active (look picked the same day: logos, see #19)
- **Decision:** `/graph/` and `/hy/graph/` show every visible entry, topic and collection as a node. Edges: links from links.txt (strong), collection membership and `[[mentions]]` (pomegranate), topics (faint). d3-force 3.0.1 (pinned) computes the layout; nodes and lines are SVG elements, so CSS styles the three looks. Pan, wheel and pinch zoom, drag, hover and tap highlight neighbours, a side panel, search, and switches for topics, collections and unlinked entries. `?focus=<node id>` opens it centered on a node. A Cards | Graph switch links the two views.
- **Why:** Hayk asked for an Obsidian-style graph "as a viewpoint". The graph page script, d3-force included, is 24 KB (9 KB gzipped) and loads on that page only. Layout pre-settles 90 ticks before the first frame, so it does not explode in.
- **Alternatives rejected:** Cytoscape.js and Sigma.js (much larger, built for thousands of nodes; ~180 here); canvas drawing (needs hit-testing by hand, and each look would be code instead of CSS); a hand-written force simulation (a narrow, solved problem).
- **What would change this:** the graph grows past ~1,000 nodes and SVG gets slow (then canvas or Sigma.js).

## 17. Section pages

- **Date / status:** 2026-12-05, active
- **Decision:** every section with entries gets `/sections/<key>/` (and `/hy/...`), rendered by `Home.astro` with a `section` prop, like topic pages. Section headings on the home page link there. On a section page the chip bar links between section pages instead of filtering.
- **Why:** Hayk: "not just by a filter, but also as a separate page". Real pages can be shared and indexed, the same reasoning as #7 for topics.
- **Alternatives rejected:** only `#dance` anchors on the home page (that is the filter he already had).
- **What would change this:** sections get subsections or their own intro text, which would make them collections.

## 16. Collections: a YAML file of hand-made groups with a note

- **Date / status:** 2026-12-05, active (5 example collections drafted by Claude for Hayk to rewrite or delete)
- **Decision:** `src/data/collections.yaml` lists collections with emoji, bilingual title, summary and an optional note. Members are `items` (ids, in order) plus an optional `match` rule (section / armenian / topics); matched entries follow the listed ones. Each collection has a page with its note and cards, and there is an index page. Notes understand only paragraphs, `[[id]]` / `[[id|label]]` links to entries or collections, and `[text](url)`: about 20 lines in `src/relations.ts`. Cards list the collections they are in.
- **Why:** Hayk wanted categories that "open a text" and show their cards on a page. A rule keeps "Armenian dances" complete when a new dance group is added. `[[id]]` is Obsidian's syntax and resolves to the entry's name in the page's language.
- **Alternatives rejected:** one Markdown file per collection per language (two files per collection, a remark plugin for `[[id]]`); a Markdown library for notes of two or three sentences; only explicit lists (would go stale) or only rules (cannot express a reading order).
- **What would change this:** notes grow into long articles with headings and images; then Markdown files.

## 15. Links between entries in a plain text file

- **Date / status:** 2026-12-05, active (5 link groups seeded by Claude from facts in the descriptions)
- **Decision:** `src/data/links.txt` holds one group of ids per line; every id in a line is linked to every other, both ways; a trailing `# note` explains it. Cards show linked entries under "See also"; clicking jumps to the card on the home page (clears filters that hide it, opens its section, flashes it). `npm run link / unlink / links / suggest-links` edit and inspect the file. Unknown ids fail the build, also in `astro dev`; links to hidden entries are dropped until unhidden.
- **Why:** one place to see every link, the same pattern as hidden.txt (#10) and picks.txt (#13), and a CLI can append lines without reformatting the 1,760-line items.yaml. Tested: link, duplicate, unlink, unlink inside a 3-id group (refused with the line number), typo (refused); links.txt identical afterwards; a typo in links.txt or collections.yaml fails the build with the line or collection named; hiding `banakan` removed its link and the build passed.
- **Alternatives rejected:** a `related:` field in each entry (links scattered over the file, and scripted edits would rewrite the YAML formatting); typed links ("dub of", "same creator"), deferred until there are enough links to need them.
- **What would change this:** links need types or directions.

## 13. "Start here" row from a plain text file

- **Date / status:** 2026-11-23, active (Hayk chose the feature and will choose the entries later)
- **Decision:** ids in `src/data/picks.txt` appear, in file order, in a "Start here" row at the top of the home page. An empty file means no row. The row disappears while any filter is active. Unknown or hidden ids fail the build.
- **Why:** with 137 entries a first-time visitor has no starting point. Same one-file pattern as `hidden.txt`. Tested: an unknown id and a hidden id each exit the build with 1; three sample ids rendered, hid during search and came back.
- **Alternatives rejected:** a `pick: true` field in items.yaml (order would follow the file, and picks would be scattered over 1,000+ lines); an automatic "most popular" row (the site has no analytics, and the curator's taste is the point).
- **What would change this:** picks need to differ per language.

## 12. Search tolerates Armenian spelling variants and Latin typing

- **Date / status:** 2026-11-23, active
- **Decision:** `src/search.ts` is shared by the build and the browser. It treats և, եւ and եվ as the same, drops emphasis marks, matches every word in any order, and matches Armenian names and sayings typed in Latin letters (menq/menk, voske/oske). Sections and topics have a few synonyms in `SEARCH_ALIASES`, entries can have `aliases`.
- **Why:** measured on the live site before the change: `երևան` 8 results, `երեւան` 0, `menq enq` 0, `mathematics` 0, `3b1b` 0. After: 8, 8, 1, 9, 1.
- **Alternatives rejected:** a fuzzy-search library such as Fuse.js (extra weight for 137 entries, and it does not know Armenian transliteration); folding all text instead of only Armenian names and sayings (`math` would start matching unrelated words).
- **What would change this:** people still get empty results for reasonable queries, or typo tolerance becomes a real need.

## 11. Home page: collapsed sections, one slim sticky bar, hashtags on one line

- **Date / status:** 2026-11-23, active (Hayk approved the 14-point UX list U1-U14)
- **Decision:** on the unfiltered home page each section shows 6 cards plus "Show all N". All entries stay in the HTML for search engines. Only the section chips stay sticky, with a search icon once the search box has scrolled away, and the chip of the section being read is highlighted. Hashtags fit on one line with "+N more". "Surprise me" shows a random entry from the current filters in a dialog. Replaces the phone-only "filters scroll away" rule from the earlier layout.
- **Why:** measured before and after. Phone page 32,440 px (38 screens) to about 14,800 px (17.5). Cards on first load 137 to 49. First card on a 900 px screen from 891 px to 742 px. Sticky bar 145 px to 45 px (23% to 7% of a 640 px tall window), and phones now have one at all.
- **Alternatives rejected:** pagination or infinite scroll (breaks Ctrl+F habits and adds state); removing cards from the HTML until opened (loses SEO); a horizontally scrolling chip row on desktop (a mouse cannot swipe it, so wide screens wrap instead).
- **What would change this:** visitors rarely open "Show all", or a section outgrows the pattern and needs subsections.

## 10. Hiding entries through a plain text file

- **Date / status:** 2026-11-20, active (Hayk: "an option to easily hide or remove some stuff, it can be a local file, no need for a complicated solution")
- **Decision:** ids listed in `src/data/hidden.txt` are dropped in the content loader, so they vanish from every page, count, search and topic page. `npm run entries / hide / unhide` (scripts/entries.mjs) list ids and edit the file. An unknown id fails the build.
- **Why:** one file, reversible, no admin UI. Tested: hiding 2 ids took the page from 77 to 75 entries; a typo ("exurbia") failed the build; unhiding restored the file byte for byte.
- **Alternatives rejected:** a `hidden: true` field inside items.yaml (means hunting through a 900-line file); a local admin page with checkboxes (needs a server or a copy-paste step, more than asked for).
- **What would change this:** non-technical co-curators need to hide things without a terminal.

## 9. Wordmark hover: tricolor trail

- **Date / status:** 2026-11-19, active (chosen by Hayk: A3 from round 2, with the color order fixed by him)
- **Decision:** each letter of the wordmark lights up in a flag color the moment the pointer touches it and fades back to ink over 1.9 s, so a sweep paints the word. Colors go red, blue, apricot by letter, skipping the space: լ red, ա blue, վ apricot, բ red, ա blue, ն apricot, ե red, ր blue. On touch screens a passive touchmove does the same without blocking scroll. Screen readers get the plain text through an sr-only copy.
- **Why:** Hayk disliked the hearts. Of 16 ideas over two rounds (round 1: still, flowers, swell, tricolor bands, stitched-in, finer stitch, pomegranate; round 2: spotlight, apricot trail, tricolor trail, jam, gleam, plucked string, blossom, double stitch, lanterns) he picked the tricolor trail. My demo counted the space as a letter, which made բ blue; he pointed out it should be red.
- **Alternatives rejected:** the other 15 (comparison pages generated in the session scratchpad).
- **What would change this:** it feels gimmicky after a while; W1 (still beads) is the fallback.

## 8. Logos are downloaded into the repo, not hotlinked

- **Date / status:** 2026-11-19, active (Hayk asked for logos and images)
- **Decision:** each entry's logo is a 128 px WebP in `src/assets/logos/<id>.webp`, optimized by Astro at build (44 px shown, 1x + 2x). Sources, in order: YouTube channel avatar, Telegram channel avatar, the site's apple-touch-icon (>= 96 px), the Facebook page picture, the site's og:image. Films: Wikipedia poster. No logo: the section emoji.
- **Why:** self-hosted images keep the site fast and free of third-party requests and trackers, and they don't break when a CDN URL rotates. 51 logos weigh 260 KB in the repo. Fetched 51 of 61 automatically in 41 s; two Armenian films had no poster anywhere fetchable, and cropped YouTube frames looked bad, so they show the emoji.
- **Alternatives rejected:** hotlinking avatars (YouTube avatar URLs expire, privacy), a runtime favicon service like unavatar.io (third-party dependency on every page view).
- **What would change this:** logos go stale often enough that a scheduled refetch is needed.

## 7. Hashtags open static topic pages

- **Date / status:** 2026-11-19, active (Hayk: "clicking on a hashtag to bring to its page from all locations")
- **Decision:** every topic used by an entry gets `/topics/<key>/` and `/hy/topics/<key>/`, rendered by the same `Home` component with a `topic` prop. All hashtags (on entries and in the header) link there; on a topic page the header shows only related topics. The hashtag row moved out of the sticky filter bar into the header.
- **Why:** real pages are indexable (good for SEO, e.g. "#math" in Armenian) and shareable. As filters in the sticky bar, 31 topics took three rows (~250 px of a 900 px screen).
- **Alternatives rejected:** keeping topics as in-page filters (`?t=math`): not separate pages, not indexed.
- **What would change this:** combining several topics at once becomes a real need.

## 6. A build hook re-parses items.yaml so a syntax error fails the build

- **Date / status:** 2026-11-19, active
- **Decision:** `astro.config.mjs` parses `src/data/items.yaml` with `yaml` in `astro:build:start` and throws on a syntax error.
- **Why:** Astro's `file()` loader catches parse errors, logs one line ("Error reading data from src/data/items.yaml") and keeps the previous entries. Tested: with a broken line appended, `astro build` exited 0 and would have published the old (or, on a fresh CI checkout, empty) list. With the hook it exits 1 and prints `Nested mappings are not allowed ... at line 507, column 9`.
- **Alternatives rejected:** an inline loader that parses the file itself (loses live reload in `astro dev`); only checking for an empty collection in the page (does not catch the stale-cache case).
- **What would change this:** Astro's file loader starts failing the build on parse errors itself.

## 5. Sections by kind of thing, plus a separate Armenian / International switch

- **Date / status:** 2026-11-19, active (chosen by Hayk, Q7)
- **Decision:** Sections are learn, film, music, dance, memes, sayings, photography, initiatives, tools. Whether an entry is Armenian is a separate boolean, filtered by the Everything / Armenian / International switch and shown as a small tricolor mark.
- **Why:** the first list was grouped Armenian / ML / General, but with film, music and photography added an Armenian film would have to pick between "Armenian" and "Film", and "all Armenian music" would not be filterable.
- **Alternatives rejected:** keeping Armenian as a section (simpler, but the overlap problem above).
- **What would change this:** most entries turn out Armenian and the switch stops being useful.

## 4. Suggestions come in through a Google Form

- **Date / status:** 2026-11-19, active (chosen by Hayk, Q3)
- **Decision:** the "Suggest a good thing" links go to the Google Form the old `random` site already used (`forms.gle/t7vc8Q75BiNV7NNj6`). Entries are added to `items.yaml` by hand.
- **Why:** anyone can fill a form without a GitHub account.
- **Alternatives rejected:** GitHub issue form (needs a GitHub account), PR-only (non-coders won't do it).
- **What would change this:** a lot of suggestions arrive and copying them by hand becomes a chore; then a script that turns form responses into YAML stubs.

## 3. Bilingual through two URL trees, not a JavaScript toggle

- **Date / status:** 2026-11-19, active (Hayk asked for an EN/HY toggle and good SEO, Q2 + Q5)
- **Decision:** English at `/lav-baner/`, Armenian at `/lav-baner/hy/`, linked with `hreflang` tags and a sitemap with language alternates. The toggle is a link between the two and keeps the current filters.
- **Why:** search engines index one language per URL; a JS toggle would hide one language from them.
- **Alternatives rejected:** client-side toggle on one page.
- **What would change this:** nothing likely.

## 2. Astro, one YAML data file, GitHub Pages

- **Date / status:** 2026-11-19, active (chosen by Hayk, Q1 + Q5)
- **Decision:** Astro 7 static site, all entries in `src/data/items.yaml` validated by a Zod schema against a fixed vocabulary in `src/taxonomy.ts`, deployed to GitHub Pages with `withastro/action`.
- **Why:** Hayk wanted good SEO and was fine with more setup. Astro pre-renders every entry into the HTML, ships no JS except a small filter script, and has built-in i18n routing and sitemap alternates. A single YAML file is the easiest thing for contributors to edit.
- **Alternatives rejected:** plain HTML + JS reading the YAML (no SEO, entries invisible without JS); Jekyll (GitHub Pages pins Jekyll 3.10 and only runs allowlisted plugins; I believe i18n plugins are not on that list, so it would have needed an Action build anyway).
- **What would change this:** the site needs per-entry pages or a CMS for non-technical editors.

## 1. Visual direction: pink tuff, basalt, beaded wordmark

- **Date / status:** 2026-11-19, revisited 2026-11-19 (Hayk liked the design but not the hearts; the hover effect is off until he picks a new one, see DEFERRED_TODO.md)
- **Decision:** background is Yerevan pink tuff `#F7EEE9` (dark mode: basalt `#16171B`), ink blue `#1C2546`, pomegranate accent. Body in Google Sans (one family for Latin and Armenian). The wordmark and section headings are Handjet with the element-shape axis at 8 (beads), switching to 16 (hearts) on hover.
- **Why:** of the 8 Google Fonts families with Armenian glyphs (checked against fonts.google.com metadata on 2026-11-19), Handjet is the only one that can carry an identity; at ELSH 8 it reads like cross-stitch. The font is cut with fontTools to wght 500, ELGR 1, ELSH 8-16, Basic Latin + Armenian: 11.6 KB woff2 (full font 284 KB).
- **Alternatives rejected:** Noto Serif/Sans Armenian everywhere (safe but generic); warm cream + serif (the default look of generated sites).
- **What would change this:** Hayk doesn't like it.
