// Checks every link of every visible entry and reports the broken ones. About 30 s for ~150 links.
//   npm run check-links                       print the report
//   node scripts/check-links.mjs --out r.md   also write it to a file (the monthly GitHub Action does this)
// Exit code: 0 = nothing broken, 10 = broken links found, anything else = the check itself failed.
// It only reports; it never hides or changes an entry.
import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";

const CONCURRENCY = 6;
const TIMEOUT_MS = 20_000;
// These sites turn automated requests away or answer 200 even for pages that are gone,
// so an automatic check says nothing about them. They are counted, not checked.
const NOT_CHECKABLE = ["facebook.com", "instagram.com", "x.com", "twitter.com", "t.me", "linkedin.com", "tiktok.com"];
// A plain browser-like user agent; some sites refuse requests without one.
const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const outIndex = process.argv.indexOf("--out");
const outFile = outIndex > 0 ? process.argv[outIndex + 1] : undefined;

const items = parse(readFileSync("src/data/items.yaml", "utf-8"));
const hidden = new Set(
  readFileSync("src/data/hidden.txt", "utf-8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#")),
);
const links = items
  .filter((x) => !hidden.has(x.id))
  .flatMap((x) => Object.entries(x.links ?? {}).map(([type, url]) => ({ id: x.id, name: x.name ?? x.text, type, url })));

const host = (url) => new URL(url).hostname.replace(/^www\./, "");
const skipped = links.filter((l) => NOT_CHECKABLE.some((h) => host(l.url) === h || host(l.url).endsWith(`.${h}`)));
const toCheck = links.filter((l) => !skipped.includes(l));

async function check(link) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(link.url, {
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": USER_AGENT, accept: "text/html,*/*" },
    });
    // The status is enough, so the page itself is dropped. Failing to drop it doesn't change
    // the verdict, so that is only logged.
    await res.body?.cancel().catch((err) => console.error(`${link.url}: discarding the page failed: ${err}`));
    if (res.status < 400) return { ...link, verdict: "ok", detail: String(res.status) };
    if (res.status === 404 || res.status === 410) return { ...link, verdict: "broken", detail: String(res.status) };
    // 401/403/429/999 usually mean "no robots", 5xx a bad day: a person has to look.
    return { ...link, verdict: "check", detail: String(res.status) };
  } catch (err) {
    const code = err.cause?.code ?? err.name;
    // The name does not resolve or the server refuses: the site is gone or moved.
    // (EAI_AGAIN, a temporary DNS failure, falls through to "check by hand".)
    if (["ENOTFOUND", "ECONNREFUSED"].includes(code)) return { ...link, verdict: "broken", detail: code };
    return { ...link, verdict: "check", detail: code === "AbortError" ? "timeout" : String(code) };
  } finally {
    clearTimeout(timer);
  }
}

const started = Date.now();
const results = [];
let next = 0;
async function worker() {
  while (next < toCheck.length) {
    const link = toCheck[next++];
    results.push(await check(link));
    if (results.length % 25 === 0 || results.length === toCheck.length) {
      const elapsed = (Date.now() - started) / 1000;
      const eta = (elapsed / results.length) * (toCheck.length - results.length);
      console.error(`${results.length}/${toCheck.length}, ${elapsed.toFixed(0)}s elapsed, ~${eta.toFixed(0)}s left`);
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

// Network errors, timeouts, 429 and 5xx are often momentary (YouTube drops parallel connections),
// so those get one more try, one at a time, before they are reported.
for (const [i, r] of results.entries()) {
  if (r.verdict !== "check" || ["401", "403"].includes(r.detail)) continue;
  await new Promise((done) => setTimeout(done, 1500));
  results[i] = await check(r);
}

const broken = results.filter((r) => r.verdict === "broken");
const toLook = results.filter((r) => r.verdict === "check");
const row = (r) => `| \`${r.id}\` | ${r.type} | ${r.url} | ${r.detail} |`;
const table = (rows) => ["| Entry | Link | URL | Result |", "|---|---|---|---|", ...rows.map(row)].join("\n");
const report = [
  `# Link check, ${new Date().toISOString().slice(0, 10)}`,
  "",
  `${toCheck.length} links checked in ${((Date.now() - started) / 1000).toFixed(0)} s: ${results.length - broken.length - toLook.length} work, ` +
    `**${broken.length} broken**, ${toLook.length} to check by hand. ${skipped.length} links on sites that block automated checks were not checked ` +
    `(${NOT_CHECKABLE.join(", ")}).`,
  "",
  "## Broken (404, 410, or the site no longer exists)",
  "",
  broken.length ? table(broken) : "None.",
  "",
  "## Check by hand (blocked, rate-limited, timed out or a server error)",
  "",
  toLook.length ? table(toLook) : "None.",
  "",
  "Fix a link in `src/data/items.yaml`, or hide the entry with `npm run hide -- <id>`.",
  "",
].join("\n");

console.log(report);
if (outFile) writeFileSync(outFile, report);
process.exit(broken.length ? 10 : 0);
