// The RSS feed of new entries, one per language (/rss.xml in Armenian, /en/rss.xml in English).
import rss from "@astrojs/rss";
import { byNewest, displayName, getRelations } from "./relations";
import { UI, absoluteUrl, entryPath, pathFor } from "./i18n";
import { SECTIONS, TOPICS, type Lang } from "./taxonomy";

const FEED_SIZE = 50;

export async function feed(lang: Lang): Promise<Response> {
  const t = UI[lang];
  const { items } = await getRelations();
  return rss({
    title: t.rssTitle,
    description: t.rssDescription,
    site: absoluteUrl(pathFor(lang)),
    customData: `<language>${lang}</language>`,
    items: byNewest(items)
      .slice(0, FEED_SIZE)
      .map((i) => ({
        title: displayName(i, lang),
        link: absoluteUrl(entryPath(lang, i.id)),
        // Midday UTC, so the day does not shift in readers far east or west.
        pubDate: new Date(`${i.added}T12:00:00Z`),
        description:
          i.section === "sayings"
            ? [lang === "en" ? i.translation : undefined, lang === "en" ? i.meaning : undefined].filter(Boolean).join(" ") ||
              i.text
            : i.description![lang],
        categories: [SECTIONS[i.section][lang], ...i.topics.map((k) => TOPICS[k][lang])],
      })),
  });
}
