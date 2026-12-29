// Tells Bing, Yandex and the other IndexNow engines which pages changed (Google doesn't take part; it
// reads the sitemap). Runs after every deploy (.github/workflows/deploy.yml), against the live sitemap.
//   node scripts/indexnow.mjs --since 2026-12-05T00:00:00Z     pages whose <lastmod> is not older
//   node scripts/indexnow.mjs --all                            every page (after a redesign)
//   add --dry-run to only print them
// The key file sits under /lav-baner/, so it speaks for the pages below that folder only; that is what
// keyLocation is for: https://www.indexnow.org/documentation
// A new key answers 403 "SiteVerificationNotCompleted" for its first minutes; run it again later
// (on 2026-12-29 ten minutes were enough).
const SITE = "https://hayktarkhanyan.github.io/lav-baner/";
const KEY = "a7e5226727f0a259acbc24f10df6575e";

const args = process.argv.slice(2);
const since = args.includes("--since") ? new Date(args[args.indexOf("--since") + 1]) : undefined;
if (!args.includes("--all") && !since) throw new Error("Say which pages: --since <date> or --all");
if (since && Number.isNaN(since.getTime())) throw new Error("--since needs a date like 2026-12-05T00:00:00Z");

const get = async (url) => {
  const res = await fetch(url, { headers: { "Cache-Control": "no-cache" } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.text();
};
if ((await get(`${SITE}${KEY}.txt`)).trim() !== KEY) throw new Error("The key file is not live or holds something else");

const maps = [...(await get(`${SITE}sitemap-index.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const pages = (await Promise.all(maps.map(get))).flatMap((xml) =>
  [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map(([, loc, lastmod]) => ({ loc, lastmod })),
);
if (pages.length === 0) throw new Error("The sitemap lists no pages");
const urlList = pages.filter((p) => !since || (p.lastmod && new Date(p.lastmod) >= since)).map((p) => p.loc);
console.log(`${urlList.length} of ${pages.length} pages${since ? ` changed since ${since.toISOString()}` : ""}`);
if (args.includes("--dry-run")) console.log(urlList.join("\n"));
else if (urlList.length > 0) {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}${KEY}.txt`, urlList }),
  });
  // 200 = accepted, 202 = received, the key is still being checked
  if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow answered ${res.status}: ${await res.text()}`);
  console.log(`IndexNow answered ${res.status}`);
}
