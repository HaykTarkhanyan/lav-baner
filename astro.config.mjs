// @ts-check
import { readFileSync } from "node:fs";
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { parse } from "yaml";
import { pageChanged } from "./src/lastmod.mjs";

// Astro's file() loader only logs a YAML syntax error and keeps the previous (or no)
// entries, so a broken items.yaml could publish stale or empty data. Parse it here
// first: a syntax error fails the build with the line and column. Same for hidden.txt:
// an id that matches no entry (a typo) fails the build instead of hiding nothing.
const strictItemsYaml = {
  name: "strict-items-yaml",
  hooks: {
    "astro:build:start": () => {
      const items = parse(readFileSync("src/data/items.yaml", "utf-8"));
      // Same for collections.yaml (its references are checked in src/relations.ts).
      parse(readFileSync("src/data/collections.yaml", "utf-8"));
      const ids = new Set(items.map((x) => x.id));
      const hidden = readList("src/data/hidden.txt");
      const picks = readList("src/data/picks.txt");
      for (const [path, list] of [["hidden.txt", hidden], ["picks.txt", picks]]) {
        const unknown = list.filter((id) => !ids.has(id));
        if (unknown.length > 0) {
          throw new Error(`src/data/${path} lists ids that are not in items.yaml: ${unknown.join(", ")}`);
        }
      }
      const hiddenPicks = picks.filter((id) => hidden.includes(id));
      if (hiddenPicks.length > 0) {
        throw new Error(`src/data/picks.txt lists hidden entries: ${hiddenPicks.join(", ")}`);
      }
    },
  },
};

const SITE = "https://hayktarkhanyan.github.io";
const BASE = "/lav-baner";

// The visible entries, for the sitemap.
const readList = (path) =>
  readFileSync(path, "utf-8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
let entries; // read once: the sitemap asks for every page
const visible = () => {
  const hidden = new Set(readList("src/data/hidden.txt"));
  return (entries ??= parse(readFileSync("src/data/items.yaml", "utf-8")).filter((i) => !hidden.has(i.id)));
};
const hasWords = () => visible().some((i) => i.section === "words");

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: "always",
  i18n: {
    defaultLocale: "hy",
    locales: ["hy", "en"],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    strictItemsYaml,
    sitemap({
      i18n: { defaultLocale: "hy", locales: { hy: "hy", en: "en" } },
      // The words section asks not to be indexed until it has a word (noindex), so it isn't listed either.
      // Neither are the old Armenian addresses under /hy/, which only send people on.
      filter: (page) => !page.startsWith(`${SITE}${BASE}/hy/`) && (hasWords() || !page.endsWith("/sections/words/")),
      serialize: (item) => ({ ...item, lastmod: pageChanged(item.url.slice(`${SITE}${BASE}/`.length), visible()) }),
    }),
  ],
  fonts: [
    {
      // Body text. One family that covers both Latin and Armenian.
      name: "Google Sans",
      cssVariable: "--font-body",
      provider: fontProviders.google(),
      weights: [400, 500, 700],
      styles: ["normal"],
      subsets: ["latin", "armenian"],
      fallbacks: ["system-ui", "sans-serif"],
    },
    {
      // Wordmark and headings: Dzeragir (fonter.am), Armenian capitals that look cut with scissors. Cut down
      // with fontTools to Armenian, digits and punctuation.
      name: "Dzeragir",
      cssVariable: "--font-mark",
      provider: fontProviders.local(),
      options: { variants: [{ src: ["./src/assets/fonts/dzeragir.woff2"], weight: 500, style: "normal" }] },
      fallbacks: [],
      optimizedFallbacks: false,
    },
    {
      // It has no Latin letters; these keep it company in English headings.
      name: "Fredoka",
      cssVariable: "--font-mark-latin",
      provider: fontProviders.google(),
      weights: [600],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["system-ui", "sans-serif"],
    },
  ],
});
