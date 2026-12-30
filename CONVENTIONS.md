# Conventions

- **Repo type: personal, not client facing.** Commit and push without asking; say in the reply what went out. (Hayk's global rule from 2026-11-20; nobody else works in or deploys from this repo.)
- **Entries:** one block per entry in `src/data/items.yaml`, kebab-case `id`, sections and topics only from `src/taxonomy.ts`. Generate new blocks with `yaml.safe_dump(..., allow_unicode=True)` when scripting, so quoting is always valid (an unquoted `: ` broke the build once).
- **Descriptions:** one or two plain sentences, English and Armenian, factual. Armenian keeps Latin-script titles as they are (no `։` inside an English title).
- **Armenian text:** use the global `armenian-writing` skill for every Armenian string. Never polish sayings or Hayk's own lines.
- **Sayings:** Armenian `text`, literal English `translation`, and a `meaning` only when Hayk has seen it or it is certain. Uncertain meanings are left out, not guessed.
- **Logos:** `src/assets/logos/<id>.webp`, 128 px square (films: 160 px wide poster). Check every fetched logo by eye: generic YouTube letter avatars, banner crops and "latest comic" og:images get deleted, and the entry shows its section emoji instead.
- **Hiding instead of deleting:** remove an entry from the site with `npm run hide -- <id>` (writes `src/data/hidden.txt`); delete the block only when it should be gone for good.
- **Start here:** the home page's top row comes from `src/data/picks.txt` (ids, one per line). Only Hayk chooses these.
- **Search text:** normalize with `src/search.ts` on both sides (build and browser). Never lowercase search text by hand: Armenian և needs the shared rules.
- **Private material:** anything derived from personal exports (Telegram, Drive) lives in the gitignored `_private/` folder, never in tracked files.
- **Links:** `src/data/links.txt`, one group per line with a `# note` saying why. Link only real relations (same creator, a dub or translation of, same organization); shared topics alone are not a link. Edit with `npm run link / unlink`.
- **Collections:** `src/data/collections.yaml`. Prefer a `match` rule when the collection is "everything of a kind", an `items` list when order or taste matters. Notes link entries with `[[id]]`; in Armenian, put the ending inside a label (`[[banakan|Բանականը]]`) instead of after the link.
- **Bead pictures:** `src/beads/sayings.txt` (id = the entry's id) and `scenes.txt` (`section-<key>`, `topic-<key>`, `collection-<id>`). Ink only, plus one color on the thing the picture is about. The first frame has to work on its own, since that is what most people see. Look at it with `npm run beads -- <id>`, in `--dark` too. A saying without a picture is fine; it just shows its words.
- **Intros:** every section and topic has a title and a line in `src/data/intros.yaml`. Quote a value that contains `: `.
- **Moving things:** only on hover, focus or arrival, always behind `prefers-reduced-motion: no-preference`, by whole beads (`steps()`).
- **Scenes and surprises:** the joke is made of the saying, not of an effect. One good place each. Nothing covers text unless somebody pressed something, and what comes by itself comes once a visit. Look at stills of a scene before keeping it.
- **Letters inside the pictures** are traced from a font, never drawn from memory.
- **Design variants go on a branch, never on `main`:** pushing `main` deploys, and briefing sessions push `main` too, so unpicked variants would go live. Work in a separate worktree folder so the main checkout stays on `main`. (2026-12-05)
