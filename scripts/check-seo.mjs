// Reads every built page in dist/ and fails on the mistakes that quietly cost visitors: a missing or
// repeated title or description, a wrong canonical or language link, a share image or an inner link that
// leads nowhere, broken structured data, a sitemap that disagrees with the pages. Part of `npm run build`.
//   npm run check-seo              (~2 s, needs a build)
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, sep } from "node:path";

const DIST = process.argv[2] ?? "dist";
const SITE = "https://hayktarkhanyan.github.io";
const BASE = "/lav-baner/";
const problems = [];
const hints = [];

const files = readdirSync(DIST, { recursive: true }).map((f) => f.split(sep).join("/"));
const isFile = new Set(files.filter((f) => statSync(join(DIST, f)).isFile()));
const pages = [...isFile].filter((f) => f.endsWith(".html"));
if (pages.length === 0) throw new Error(`No pages in ${DIST}. Build first: npm run build`);

const text = (s) => s.replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
let moved = 0;
const seen = { title: new Map(), description: new Map() };
const indexed = new Set();
const alternates = new Map(); // page address -> its language links

for (const file of pages) {
  const html = readFileSync(join(DIST, file), "utf-8");
  const head = html.slice(0, html.indexOf("</head>"));
  const say = (msg) => problems.push(`${file}: ${msg}`);
  const meta = (name) => text(head.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1] ?? "");
  const address = `${SITE}${BASE}${file.replace(/index\.html$/, "")}`;
  const noindex = meta("robots").includes("noindex");

  // An old address that sends people on: all that matters is that it leads somewhere.
  const onward = head.match(/<meta http-equiv="refresh" content="0;url=([^"]+)"/)?.[1];
  if (onward) {
    if (!isFile.has(`${decodeURIComponent(onward.slice(BASE.length))}index.html`)) say(`sends people to ${onward}, which does not exist`);
    if (!noindex) say("sends people on, but does not ask search engines to skip it");
    moved++;
    continue;
  }

  const title = text(head.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const description = meta("description");
  if (!title) say("no title");
  if (!description) say("no description");
  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1 && file !== "404.html") say(`${h1} h1 headings`); // the 404 page has one per language, one of them hidden
  if (!/<html lang="(en|hy)"/.test(html)) say("no language on <html>");

  // Inner links and files must exist.
  for (const [, url] of html.matchAll(/(?:href|src)="(\/lav-baner\/[^"#?]*)/g)) {
    const path = decodeURIComponent(url.slice(BASE.length));
    if (!isFile.has(path) && !isFile.has(`${path}index.html`)) say(`links to ${url}, which does not exist`);
  }
  const image = meta("og:image");
  if (!image.startsWith(`${SITE}${BASE}`) || !isFile.has(image.slice(SITE.length + BASE.length))) say(`share image ${image || "missing"} does not exist`);
  if (noindex) continue;

  indexed.add(address);
  for (const [what, value] of Object.entries({ title, description })) {
    if (seen[what].has(value)) say(`same ${what} as ${seen[what].get(value)}: "${value}"`);
    seen[what].set(value, file);
  }
  if (title.length > 75) hints.push(`${file}: title has ${title.length} characters, search results cut it around 60`);
  const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical !== address) say(`canonical is ${canonical}`);
  alternates.set(address, Object.fromEntries([...head.matchAll(/hreflang="([\w-]+)" href="([^"]+)"/g)].map(([, l, u]) => [l, u])));
  const data = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  try {
    const graph = JSON.parse(data ?? "")["@graph"];
    for (const item of graph.find((g) => g.mainEntity)?.mainEntity.itemListElement ?? []) {
      const path = decodeURIComponent(item.url.slice(SITE.length + BASE.length));
      if (!isFile.has(`${path}index.html`)) say(`structured data lists ${item.url}, which does not exist`);
    }
  } catch (err) {
    say(`structured data does not parse: ${err.message}`);
  }
}

// Language links have to point both ways, or search engines ignore them.
for (const [address, links] of alternates) {
  for (const lang of ["en", "hy", "x-default"]) {
    if (!links[lang]) problems.push(`${address}: no ${lang} language link`);
    else if (!alternates.has(links[lang])) problems.push(`${address}: its ${lang} link leads to ${links[lang]}, which is not an indexed page`);
    else if (alternates.get(links[lang]).en !== links.en) problems.push(`${address}: ${links[lang]} does not link back`);
  }
}

const maps = [...isFile].filter((f) => /^sitemap-\d+\.xml$/.test(f)).map((f) => readFileSync(join(DIST, f), "utf-8"));
const listed = new Map(maps.flatMap((xml) => [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map(([, u, d]) => [u, d])));
for (const a of indexed) if (!listed.has(a)) problems.push(`${a}: not in the sitemap`);
for (const [a, date] of listed) {
  if (!indexed.has(a)) problems.push(`${a}: in the sitemap, but not an indexed page`);
  if (!date) problems.push(`${a}: no date in the sitemap`);
}
if (!existsSync(join(DIST, "404.html"))) problems.push("no 404.html: GitHub would show its own");

if (hints.length) console.log(`${hints.length} hints:\n  ${hints.slice(0, 8).join("\n  ")}${hints.length > 8 ? "\n  ..." : ""}`);
if (problems.length) {
  console.error(`${problems.length} problems:\n  ${problems.slice(0, 40).join("\n  ")}`);
  process.exit(1);
}
console.log(`${pages.length} pages checked, ${indexed.size} for search engines, all in the sitemap; ${moved} old addresses lead on: no problems.`);
