// When each entry last changed, from git: the newest commit among the lines of its block in items.yaml.
// Used for <lastmod> in the sitemap (astro.config.mjs) and for IndexNow (scripts/indexnow.mjs), which
// both only help if the dates are true. Needs the full history: the deploy checks out with fetch-depth 0.
import { execFileSync } from "node:child_process";

const git = (...args) => execFileSync("git", args, { encoding: "utf-8", maxBuffer: 64 * 1024 * 1024 });

let cached;
export function lastChanged() {
  if (cached) return cached;
  if (git("rev-parse", "--is-shallow-repository").trim() === "true") {
    throw new Error("This is a shallow clone, so git would date every entry wrong. Check out the full history (fetch-depth: 0).");
  }
  const dates = new Map(); // entry id -> ISO date and time
  const times = new Map(); // commit -> its time
  let id;
  let commit;
  for (const line of git("blame", "--porcelain", "src/data/items.yaml").split("\n")) {
    const head = line.match(/^([0-9a-f]{40}) \d+ \d+/);
    if (head) commit = head[1];
    else if (line.startsWith("committer-time ")) times.set(commit, Number(line.slice(15)) * 1000);
    else if (line.startsWith("\t")) {
      const text = line.slice(1);
      const start = text.match(/^- id: ([a-z0-9-]+)/);
      if (start) id = start[1];
      // Blank lines and section comments between entries belong to nobody.
      else if (!text.trim() || text.startsWith("#")) id = undefined;
      if (!id) continue;
      const at = times.get(commit);
      if (!dates.has(id) || dates.get(id) < at) dates.set(id, at);
    }
  }
  cached = new Map([...dates].map(([key, at]) => [key, new Date(at).toISOString()]));
  return cached;
}

// The day every page got visibly different content (new texts or pictures, not just new colors).
// Move it only for that: search engines stop believing dates that change for nothing.
const REDESIGNED = "2026-12-29T11:00:00.000Z"; // bead pictures, intros, pronunciation, "More from ..."

// The newest change behind a page of the site (its path without the base, e.g. "hy/topics/math/").
// Lists change when one of their entries does.
export function pageChanged(path, items) {
  return [contentChanged(path, items), REDESIGNED].filter(Boolean).sort().at(-1);
}

const PAGE_CODE = { play: "src/components/Play.astro", name: "src/components/NameInBeads.astro" };
function dateOf(file) {
  const at = git("log", "-1", "--format=%cI", "--", file).trim();
  return at ? new Date(at).toISOString() : undefined;
}

function contentChanged(path, items) {
  const dates = lastChanged();
  const [, kind, key] = path.match(/^(?:hy\/)?(?:(\w+)\/)?(?:([\w-]+)\/)?$/) ?? [];
  if (kind === "entries") return dates.get(key);
  // Pages that are more code than entries change with their code. (Not committed yet: no date.)
  if (PAGE_CODE[kind]) return dateOf(PAGE_CODE[kind]);
  if (kind === "collections") return dateOf("src/data/collections.yaml");
  const behind = kind === "sections" ? items.filter((i) => i.section === key) : kind === "topics" ? items.filter((i) => i.topics?.includes(key)) : items;
  return behind.map((i) => dates.get(i.id)).sort().at(-1);
}
