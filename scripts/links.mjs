// Links between entries, kept in src/data/links.txt. Runs in well under a second.
//   npm run links                         list every link group
//   npm run link -- a b [c ...]           link two or more entries (adds one line)
//   npm run unlink -- a b                 remove the link between two entries
//   npm run suggest-links [-- --all]      candidate pairs: shared rare topics, shared name words
//                                         (sayings are left out unless --all)
import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";

const ITEMS = "src/data/items.yaml";
const LINKS = "src/data/links.txt";

const items = parse(readFileSync(ITEMS, "utf-8"));
const byId = new Map(items.map((x) => [x.id, x]));
const hidden = new Set(
  readFileSync("src/data/hidden.txt", "utf-8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#")),
);
const text = readFileSync(LINKS, "utf-8");
const lines = text.split(/\r?\n/);
const groups = lines
  .map((raw, i) => ({ line: i, raw, ids: raw.split("#")[0].trim().split(/\s+/).filter(Boolean) }))
  .filter((g) => g.ids.length > 0);
const pairKey = (a, b) => [a, b].sort().join(" ");
const linked = new Set(groups.flatMap((g) => g.ids.flatMap((a, i) => g.ids.slice(i + 1).map((b) => pairKey(a, b)))));
const name = (id) => byId.get(id)?.name ?? byId.get(id)?.text ?? id;

const [command = "list", ...args] = process.argv.slice(2);

function fail(message) {
  console.error(message);
  process.exit(1);
}
function checkIds(list) {
  const unknown = list.filter((id) => !byId.has(id));
  if (unknown.length) fail(`Unknown id(s): ${unknown.join(", ")}\nFind ids with: npm run entries -- <word>`);
  if (new Set(list).size !== list.length) fail("An id is given twice.");
}

if (command === "list") {
  for (const g of groups) {
    const note = g.raw.includes("#") ? `   # ${g.raw.split("#").slice(1).join("#").trim()}` : "";
    const off = g.ids.filter((id) => hidden.has(id));
    console.log(`${g.ids.join("  <->  ")}${note}${off.length ? `   (hidden: ${off.join(", ")})` : ""}`);
  }
  console.log(`\n${groups.length} groups, ${linked.size} links.`);
} else if (command === "link") {
  if (args.length < 2) fail("Give at least two ids: npm run link -- veritasium banakan");
  checkIds(args);
  const fresh = args.flatMap((a, i) => args.slice(i + 1).map((b) => [a, b])).filter(([a, b]) => !linked.has(pairKey(a, b)));
  if (fresh.length === 0) fail("Already linked.");
  writeFileSync(LINKS, text.replace(/\n*$/, "\n") + `${args.join(" ")}\n`);
  console.log(`Linked: ${args.map(name).join(" <-> ")}`);
} else if (command === "unlink") {
  if (args.length !== 2) fail("Give exactly two ids: npm run unlink -- veritasium banakan");
  checkIds(args);
  const [a, b] = args;
  const hits = groups.filter((g) => g.ids.includes(a) && g.ids.includes(b));
  if (hits.length === 0) fail(`${a} and ${b} are not linked.`);
  const shared = hits.filter((g) => g.ids.length > 2);
  if (shared.length) {
    fail(
      `Line ${shared[0].line + 1} links ${a} and ${b} together with others (${shared[0].ids.join(" ")}).\n` +
        `Edit that line in ${LINKS} by hand: split it into the pairs you want to keep.`,
    );
  }
  const drop = new Set(hits.map((g) => g.line));
  writeFileSync(LINKS, lines.filter((_, i) => !drop.has(i)).join("\n"));
  console.log(`Unlinked: ${name(a)} <-> ${name(b)}`);
} else if (command === "suggest-links") {
  const all = args.includes("--all");
  const pool = items.filter((x) => !hidden.has(x.id) && (all || x.section !== "sayings"));
  // A topic shared by few entries says more than one shared by many (inverse document frequency).
  const df = new Map();
  for (const x of pool) for (const t of x.topics ?? []) df.set(t, (df.get(t) ?? 0) + 1);
  const idf = (t) => Math.log(pool.length / df.get(t));
  const STOP = new Set(["armenian", "armenia", "the", "and", "club", "group", "hiking", "folk", "with", "for", "foundation"]);
  const words = (x) =>
    new Set(
      `${x.name ?? ""} ${x.id}`
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 4 && !STOP.has(w)),
    );
  const rows = [];
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      const [x, y] = [pool[i], pool[j]];
      if (linked.has(pairKey(x.id, y.id))) continue;
      const topics = (x.topics ?? []).filter((t) => (y.topics ?? []).includes(t));
      const wx = words(x);
      const names = [...words(y)].filter((w) => wx.has(w));
      const score = topics.reduce((s, t) => s + idf(t), 0) + names.length * 3;
      if (score > 0) rows.push({ score, x, y, why: [...names.map((w) => `name "${w}"`), ...topics.map((t) => `#${t}`)] });
    }
  }
  rows.sort((a, b) => b.score - a.score);
  for (const r of rows.slice(0, 25)) {
    console.log(`${r.score.toFixed(1).padStart(5)}  npm run link -- ${r.x.id} ${r.y.id}`);
    console.log(`       ${name(r.x.id)}  <->  ${name(r.y.id)}   (${r.why.join(", ")})`);
  }
  console.log(`\nTop 25 of ${rows.length} candidate pairs. Shared topics alone are not a reason to link: check each one.`);
} else {
  fail(`Unknown command "${command}". Use list, link, unlink or suggest-links.`);
}
