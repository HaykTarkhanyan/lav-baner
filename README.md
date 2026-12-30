# լավ բաներ / lav baner

A hand-picked collection of good things: channels, films, music, communities and tools worth your time, Armenian and international. Armenian at `/`, English at `/en/`.

Live: https://hayktarkhanyan.github.io/lav-baner/

## Suggest something

Fill in the [Google Form](https://forms.gle/t7vc8Q75BiNV7NNj6). No account needed.

## Add an entry yourself

Every entry lives in one file: [`src/data/items.yaml`](src/data/items.yaml). On GitHub, open it, click the pencil icon, add your entry and propose the change. GitHub turns that into a pull request for you.

A regular entry:

```yaml
- id: kurzgesagt                 # unique, lowercase, words joined by -
  added: 2026-12-05              # the day you add it (YYYY-MM-DD)
  section: learn                 # learn | film | music | dance | memes | sayings | words | photography | food | initiatives | tools
  armenian: false                # true if Armenian-made or in Armenian
  name: Kurzgesagt - In a Nutshell
  name_hy: Քուրցգեզագտ           # optional
  description:
    en: Beautifully animated videos on science, space and the big questions.
    hy: Գեղեցիկ անիմացված վիդեոներ գիտության և տիեզերքի մասին։
  topics: [science, animation]   # keys from src/taxonomy.ts
  links:                         # link types from src/taxonomy.ts
    website: https://kurzgesagt.org/
    youtube: https://www.youtube.com/@kurzgesagt
```

A saying (proverbs, jokes, quotes) uses `text`, `translation` and `meaning` instead:

```yaml
- id: esh-mi-satki
  added: 2026-12-05
  section: sayings
  armenian: true
  text: Էշ մի սատկի, գարուն ա գալիս
  translation: Don't die, donkey, spring is coming.
  meaning: Said of promises of better times that will come too late to help.
  topics: [proverb, donkey]
```

A good word (section `words`) uses `text` for the word and `description` for what it means:

```yaml
- id: your-word
  added: 2026-12-29
  section: words
  armenian: true
  text: Բառը
  description: { en: What it means., hy: Ինչ է նշանակում։ }
  topics: [language]
```

**Logo (optional):** put a square image at `src/assets/logos/<id>.webp` (or `.png` / `.jpg`), named after the entry's `id`. Films use a poster (2:3). 128 px is plenty; the build makes the small versions. Without a logo the entry shows its section's picture.

Every entry gets its own page, `/entries/<id>/`, and every topic one too, `/topics/<topic>/` (both also under `/en/`), built automatically. The newest entries show up under "Recently added" on the home page and in the RSS feeds (`/rss.xml`, `/hy/rss.xml`).

Rules the build checks (it fails with a message if one is broken):

- `section`, `topics` and link types must be names listed in [`src/taxonomy.ts`](src/taxonomy.ts). To add a new topic or link type, add it there with both an English and an Armenian label.
- Every entry needs `added` (the day it was added, `YYYY-MM-DD`). Regular entries also need `name`, `description.en`, `description.hy` and at least one link.
- If a value contains `: ` (colon + space), wrap it in double quotes, or YAML reads it as a new field.
- The order of entries in the file is the order on the page.

## Bead pictures

The drawings are plain text, like cross-stitch charts: one character is one bead. Sayings are in [`src/beads/sayings.txt`](src/beads/sayings.txt) (the picture's id is the entry's id), everything else is in [`src/beads/scenes.txt`](src/beads/scenes.txt) (`section-music`, `topic-math`, `collection-kargin`).

```
= gety-chtrac-hop        a picture starts with its id
..###..                  # ink, o lighter, - faint, r red, a apricot, b blue, g green, p pink, n brown, . nothing
.#####.
~ hop 4,2                a moving part: its motion and where its top left bead goes
.a.
+ donkey 10,0 flip       another picture stamped in, mirrored
```

Motions: `f1` + `f2` (two frames in turn), `g1` + `g2` + `g3` (three), `bob`, `hop`, `nod`, `sway`, `shake`, `slide`, `rise`, `fall`, `drip`, `blink`, `wink`, `beat`. A mistake fails the build with the line number.

```sh
npm run beads                      # all pictures on one sheet: _private/beads.png (~1 s)
npm run beads -- gety --dark       # only some, on the night background
npm run beads -- gety --second     # the other frame
```

Every saying's picture also becomes a printable cross-stitch pattern on its page. A new bead color needs a thread in `src/components/Stitch.astro` (the build says so).

## The game and the holidays

- `/play/` uses every saying that has a picture and a translation.
- The footer changes on some days (`src/holidays.ts`). Add `?day=2027-02-14` to any address to see that day.

## Pictures that answer, and other animals

Some sayings act themselves out when their picture is pressed. Each has a scene in `src/acts.ts`, a line in `src/actparts.ts` (which extra bead parts and texts it needs), its parts in `src/beads/acts.txt` and its texts under `acts` in `src/i18n.ts`.

To look at the things that come by themselves: `?shy` brings the shy donkey at once, `?nap` puts the walking donkey to sleep after a second and a half, `?day=2027-01-01T00:05` is the first minutes of the new year in Yerevan, and `?day=2027-01-25&from=2026-12-30` on the page of the walnut saying is a tree somebody gave you.

## The donkey's walk

The donkey in the footer is on its way from Yerevan to Tatev, 25 km a day since 29 December 2026. The places and distances are in `src/journey.ts`, the texts under `way` in `src/i18n.ts`, and what happens over the skyline in `src/skyline.ts`. A new section needs a `load-<section>` in `src/beads/footer.txt`, or the build stops: that is what the donkey carries on its pages.

## Cut paper

Since 31 December 2026 the site looks cut out of paper. The charts described above are still the source of every picture: `src/paper/cut.ts` finds the shapes in a chart, smooths the steps and lays the colors over each other. `npm run beads` still shows the chart itself. The donkey is drawn by hand (`src/paper/puppet.ts`), so are the red cow, the man who pulls, Ararat and Tatev (`src/paper/hand.ts`), and so is the bird that begins the name (`src/paper/bird.ts`; after changing it, `node scripts/icons.mjs` redraws the icon). The whole look is `src/styles/paper.css`.

In winter a paper snowflake hangs from the name on the home page; `?day=2027-01-10` shows it in summer too.

## The machines

Two pages do what they are about:

- **Machine learning from zero** (`src/components/Net.astro`, the math in `src/machines/net.ts`): a network of 17 numbers that learns XOR in the browser.
- **The graph** (`src/components/GraphView.astro`): "Send the donkey here" walks it along the shortest chain of links.

Their texts are `net` and `graphSend`... in `src/i18n.ts`. The site makes no sound anywhere (DECISIONS #43).

## Section and topic intros

The line under each section's and topic's heading, and its title in search results, are in [`src/data/intros.yaml`](src/data/intros.yaml).

## Search engines and share images

Every build ends with `npm run check-seo`, which reads all built pages and fails on a missing or repeated title or description, a broken inner link, a wrong language link or a sitemap that doesn't match. Every page gets a share image (`/og/...png`), drawn by `src/share.ts`; when that file changes, the next build redraws all of them and takes about a minute longer.

After a deploy, `scripts/indexnow.mjs` tells Bing, Yandex and others which entries changed. After a redesign, run the deploy by hand with "announce_all" ticked, and move `REDESIGNED` in `src/lastmod.mjs`. Google takes part in none of this: it reads the sitemap, which is listed in the `robots.txt` of [hayktarkhanyan.github.io](https://github.com/HaykTarkhanyan/hayktarkhanyan.github.io).

## Hide or remove an entry

Ids listed in [`src/data/hidden.txt`](src/data/hidden.txt) are hidden everywhere on the site. Easiest way:

```sh
npm run entries -- music      # find the id (the word is optional)
npm run hide -- exurb1a       # hide it (several ids at once work too)
npm run unhide -- exurb1a     # bring it back
```

Then commit and push as usual. A typo in `hidden.txt` fails the build. To delete an entry for good, remove its block from `items.yaml` (and its logo).

## Choose the "Start here" row

Put entry ids in [`src/data/picks.txt`](src/data/picks.txt), one per line, in the order you want them. They appear at the top of the home page. While the file has no ids, the row stays hidden. An unknown or hidden id fails the build.

## Help search find an entry

Add other names to an entry with `aliases: [3b1b]`. Synonyms for a whole section or topic go in `SEARCH_ALIASES` in [`src/taxonomy.ts`](src/taxonomy.ts).

## Link entries to each other

Links live in [`src/data/links.txt`](src/data/links.txt): one group of ids per line, every id in a line linked to every other, both ways. A linked card shows "See also", and the link is a line in the graph view.

```sh
npm run link -- veritasium banakan     # link two or more entries
npm run unlink -- veritasium banakan   # remove a link
npm run links                          # list all links
npm run suggest-links                  # candidate pairs (shared rare topics); judge each one
```

A typo fails the build. A link to a hidden entry disappears while it is hidden.

## Collections

A collection is a hand-made group of entries with a short note, on its own page (`/collections/<id>/`, index at `/collections/`). They live in [`src/data/collections.yaml`](src/data/collections.yaml):

```yaml
- id: armenian-dances
  emoji: "💃"
  title: { en: Armenian dances, hy: Հայկական պարեր }
  summary: { en: One line for lists., hy: Մեկ տող։ }
  text:                          # optional note; blank line = new paragraph
    en: |
      [[aripari]] and [[karin]] run open evenings. [[karin|Your own words]] also works.
    hy: |
      ...
  items: [karin, masunq]         # these entries, in this order
  match: { section: dance, armenian: true }   # plus every entry that matches (optional)
```

`match` takes `section`, `armenian` and `topics` (at least one of them). Entries it adds come after `items`, so a new entry that fits joins by itself. Unknown ids, a `[[link]]` to nothing, or a collection with no visible entries fail the build.

## Section pages and the graph

Every section has its own page, `/sections/<section>/`; the section headings on the home page link there. The graph view at `/graph/` shows every entry, topic and collection as a node; collection pages link to it with `?focus=c:<id>` (an entry is `i:<id>`, a topic `t:<key>`).

## Broken links

On the 1st of every month a GitHub Action checks every entry's links and keeps an issue called "Broken links" up to date (and closes it when everything works again). Run the same check yourself with `npm run check-links` (about 20 s). It only reports: fix the link in `items.yaml` or hide the entry. Links on Facebook, Instagram, X, Telegram, LinkedIn and TikTok are not checked, since those sites block automated checks.

## Run it locally

Needs Node 22.23 or newer.

```sh
npm install
npm run dev       # http://localhost:4321/lav-baner/
npm run build     # static site in dist/ + the SEO check, ~20 s (379 pages); ~80 s when all share images are redrawn
```

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.
