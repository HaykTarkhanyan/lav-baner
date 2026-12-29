// Links between entries (src/data/links.txt) and collections (src/data/collections.yaml),
// resolved against the visible entries. Used by the cards, the collection pages and the graph.
// Every reference is checked here, so a typo fails both `astro dev` and `astro build`.
import { readFileSync, statSync } from "node:fs";
import { getCollection, type CollectionEntry } from "astro:content";
import { parse } from "yaml";
import { readHiddenIds, readLinkGroups } from "./hidden";
import { collectionPath, entryPath } from "./i18n";
import type { Lang } from "./taxonomy";

export type Item = CollectionEntry<"items">["data"];
export type Coll = CollectionEntry<"collections">["data"] & { members: Item[] };

export interface Relations {
  items: Item[]; // visible entries, in items.yaml order
  byId: Map<string, Item>;
  related: Map<string, Item[]>; // both directions, in items.yaml order
  pairs: [string, string][]; // each link once
  collections: Coll[];
  collectionById: Map<string, Coll>;
  collectionsOf: Map<string, Coll[]>; // entry id -> collections it is in
  mentions: [string, string][]; // [collection id, entry id] for [[links]] in a note to non-members
}

const WIKI = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;

// Every page asks for the relations. Build them once, and again only when a data file changes,
// so `astro dev` still picks up edits. A failure is kept too, so every page fails with it.
const DATA_FILES = ["src/data/items.yaml", "src/data/hidden.txt", "src/data/links.txt", "src/data/collections.yaml"];
let cached: { key: string; value: Promise<Relations> } | undefined;

export function getRelations(): Promise<Relations> {
  const key = DATA_FILES.map((f) => statSync(f).mtimeMs).join(" ");
  if (cached?.key !== key) cached = { key, value: buildRelations() };
  return cached.value;
}

async function buildRelations(): Promise<Relations> {
  const items = (await getCollection("items")).map((e) => e.data).sort((a, b) => a.order - b.order);
  const byId = new Map(items.map((i) => [i.id, i]));
  const hidden = readHiddenIds();
  // All ids, hidden ones included, so a hidden id is told apart from a typo.
  const allIds = new Set((parse(readFileSync("src/data/items.yaml", "utf-8")) as { id: string }[]).map((x) => x.id));
  const unknown = (ids: string[]) => ids.filter((id) => !allIds.has(id));

  // ---- links.txt
  const pairKeys = new Set<string>();
  const pairs: [string, string][] = [];
  for (const g of readLinkGroups()) {
    const where = `src/data/links.txt line ${g.line}`;
    const bad = unknown(g.ids);
    if (bad.length) throw new Error(`${where}: unknown id(s) ${bad.join(", ")}. Find ids with: npm run entries -- <word>`);
    if (g.ids.length < 2) throw new Error(`${where}: a link needs at least two ids, found only "${g.ids[0]}"`);
    if (new Set(g.ids).size !== g.ids.length) throw new Error(`${where}: an id appears twice in the same line`);
    for (let i = 0; i < g.ids.length; i++) {
      for (let j = i + 1; j < g.ids.length; j++) {
        const [a, b] = [g.ids[i], g.ids[j]];
        if (hidden.has(a) || hidden.has(b)) continue;
        const key = [a, b].sort().join(" ");
        if (pairKeys.has(key)) continue;
        pairKeys.add(key);
        pairs.push([a, b]);
      }
    }
  }
  const related = new Map<string, Item[]>();
  for (const [a, b] of pairs) {
    related.set(a, [...(related.get(a) ?? []), byId.get(b)!]);
    related.set(b, [...(related.get(b) ?? []), byId.get(a)!]);
  }
  for (const list of related.values()) list.sort((x, y) => x.order - y.order);

  // ---- collections.yaml
  const raw = (await getCollection("collections")).map((e) => e.data).sort((a, b) => a.order - b.order);
  const collections: Coll[] = [];
  const seen = new Set<string>();
  for (const c of raw) {
    const where = `src/data/collections.yaml, collection "${c.id}"`;
    if (seen.has(c.id)) throw new Error(`${where}: the id is used twice`);
    if (allIds.has(c.id)) throw new Error(`${where}: an entry has the same id; [[${c.id}]] would be ambiguous`);
    seen.add(c.id);
    const bad = unknown(c.items);
    if (bad.length) throw new Error(`${where}: unknown id(s) in items: ${bad.join(", ")}`);
    if (new Set(c.items).size !== c.items.length) throw new Error(`${where}: an id appears twice in items`);
    const listed = c.items.filter((id) => !hidden.has(id)).map((id) => byId.get(id)!);
    const m = c.match;
    const matched = m
      ? items.filter(
          (i) =>
            !c.items.includes(i.id) &&
            (m.section === undefined || i.section === m.section) &&
            (m.armenian === undefined || i.armenian === m.armenian) &&
            (m.topics === undefined || m.topics.some((t) => i.topics.includes(t))),
        )
      : [];
    const members = [...listed, ...matched];
    if (members.length === 0) throw new Error(`${where}: no visible entries (all hidden, or nothing matches)`);
    collections.push({ ...c, members });
  }
  const collectionById = new Map(collections.map((c) => [c.id, c]));

  // [[links]] inside notes must point at an entry or a collection.
  const mentions: [string, string][] = [];
  for (const c of collections) {
    for (const lang of ["en", "hy"] as const) {
      for (const [, target] of (c.text?.[lang] ?? "").matchAll(WIKI)) {
        if (!allIds.has(target) && !collectionById.has(target))
          throw new Error(`src/data/collections.yaml, collection "${c.id}" (${lang} text): [[${target}]] is not an entry or collection id`);
        if (byId.has(target) && !c.members.some((i) => i.id === target) && !mentions.some(([x, y]) => x === c.id && y === target))
          mentions.push([c.id, target]);
      }
    }
  }

  const collectionsOf = new Map<string, Coll[]>();
  for (const c of collections) for (const i of c.members) collectionsOf.set(i.id, [...(collectionsOf.get(i.id) ?? []), c]);

  return { items, byId, related, pairs, collections, collectionById, collectionsOf, mentions };
}

export function displayName(item: Item, lang: Lang): string {
  return (lang === "hy" && item.name_hy) || item.name || item.text || item.id;
}

// An entry's place in its section, for its page: the ones before and after it (round and round, so there
// is always both) and three more to look at. Those share the most topics with it, rare topics counting
// more; ties go to the entries that follow it, so neighbouring pages don't all show the same three.
export function neighboursOf(rel: Relations, item: Item): { previous?: Item; next?: Item; more: Item[] } {
  const list = rel.items.filter((i) => i.section === item.section);
  const at = list.indexOf(item);
  if (list.length < 3) return { more: list.filter((i) => i !== item) };
  const uses = (topic: string) => rel.items.filter((i) => (i.topics as string[]).includes(topic)).length;
  const weight = new Map(item.topics.map((k) => [k as string, 1 / uses(k)]));
  const shown = new Set([item, ...(rel.related.get(item.id) ?? [])]);
  const more = list
    .map((i, n) => ({ i, score: i.topics.reduce((sum, k) => sum + (weight.get(k) ?? 0), 0), after: (n - at + list.length) % list.length }))
    .filter((x) => !shown.has(x.i))
    .sort((a, b) => b.score - a.score || a.after - b.after)
    .slice(0, 3)
    .map((x) => x.i);
  return { previous: list[(at - 1 + list.length) % list.length], next: list[(at + 1) % list.length], more };
}

// A translation in quotes, unless it brings its own.
export const quoted = (text: string) => (/^["“]/.test(text) ? text : `“${text}”`);

// A saying as it is shown: ordinals like 1-ին and 10-րդ stay on one line (U+2060 forbids the break).
export const unbroken = (text: string) => text.replace(/(\d)-(?=\p{L})/gu, "$1\u2060-\u2060");

// Newest first; entries added on the same day keep their order in items.yaml.
export function byNewest<T extends { added: string; order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.added.localeCompare(a.added) || a.order - b.order);
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// A collection note as HTML: paragraphs split on blank lines, [[id]] / [[id|label]] links to an
// entry or collection, [text](https://...) web links. Nothing else of Markdown, on purpose: notes
// are a few sentences, and [[id]] has to be resolved to a name in the page's language anyway.
// `here` = entry ids shown on the same page; links to them jump to the card instead of the entry's page.
export function renderNote(text: string, lang: Lang, rel: Relations, here: Set<string>): string {
  return text
    .trim()
    .split(/\n\s*\n/)
    .map((para) => {
      const html = escapeHtml(para.replace(/\s*\n\s*/g, " "))
        .replace(WIKI, (_, id: string, label?: string) => {
          const coll = rel.collectionById.get(id);
          if (coll) return `<a class="wiki" href="${collectionPath(lang, id)}">${label ?? coll.emoji + " " + escapeHtml(coll.title[lang])}</a>`;
          const item = rel.byId.get(id);
          if (!item) return label ?? id; // a hidden entry: the label (or the id) stays as plain text
          const href = here.has(id) ? `#item-${id}` : entryPath(lang, id);
          return `<a class="wiki" href="${href}">${label ?? escapeHtml(displayName(item, lang))}</a>`;
        })
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>');
      return `<p>${html}</p>`;
    })
    .join("\n");
}
