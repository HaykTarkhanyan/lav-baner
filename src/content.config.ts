import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";
import { parse } from "yaml";
import { LINK_KEYS, SECTION_KEYS, TOPIC_KEYS } from "./taxonomy";
import { readHiddenIds } from "./hidden";

const url = z.string().url();

// One optional field per link type, and nothing else (strict: unknown keys fail the build).
const links = z
  .object(Object.fromEntries(LINK_KEYS.map((k) => [k, url.optional()])))
  .strict()
  .default({});

const items = defineCollection({
  // getCollection() returns entries sorted by id; `order` keeps the order written in the file.
  // Entries listed in src/data/hidden.txt are dropped here, so they vanish from every page.
  // (Unknown ids in hidden.txt fail the build: see strictItemsYaml in astro.config.mjs.)
  loader: file("src/data/items.yaml", {
    parser: (text) => {
      const hidden = readHiddenIds();
      return (parse(text) as Record<string, unknown>[])
        .map((x, i) => ({ ...x, order: i }))
        .filter((x) => !hidden.has(x.id as string));
    },
  }),
  schema: z
    .object({
      id: z.string().regex(/^[a-z0-9-]+$/, "id must be kebab-case: a-z, 0-9 and -"),
      order: z.number().int(),
      // The day the entry was added: drives "Recently added", the RSS feed and the date on its page.
      added: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "added must be a date like 2026-12-05")
        .refine((s) => {
          const d = new Date(`${s}T00:00:00Z`);
          return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
        }, "added must be a real date, like 2026-12-05"),
      section: z.enum(SECTION_KEYS),
      armenian: z.boolean().default(false),
      // Regular entries: name (+ Armenian name) and a description in both languages.
      name: z.string().optional(),
      name_hy: z.string().optional(),
      // Other names search should find it by, e.g. [3b1b].
      aliases: z.array(z.string()).default([]),
      description: z.object({ en: z.string(), hy: z.string() }).optional(),
      // Words: the word itself in `text`, and `description` says what it means.
      // Sayings: the original text, a literal English translation, and the meaning.
      text: z.string().optional(),
      translation: z.string().optional(),
      meaning: z.string().optional(),
      topics: z.array(z.enum(TOPIC_KEYS)).default([]),
      links,
    })
    .superRefine((item, ctx) => {
      if (item.section === "sayings") {
        if (!item.text) ctx.addIssue({ code: "custom", message: `${item.id}: sayings need 'text'` });
        return;
      }
      if (item.section === "words") {
        if (!item.text || !item.description)
          ctx.addIssue({ code: "custom", message: `${item.id}: words need 'text' (the word) and 'description' with 'en' and 'hy'` });
        return;
      }
      if (!item.name) ctx.addIssue({ code: "custom", message: `${item.id}: needs 'name'` });
      if (!item.description)
        ctx.addIssue({ code: "custom", message: `${item.id}: needs 'description' with 'en' and 'hy'` });
      if (Object.keys(item.links).length === 0)
        ctx.addIssue({ code: "custom", message: `${item.id}: needs at least one link` });
    }),
});

const bilingual = z.object({ en: z.string(), hy: z.string() });

// Hand-made groups of entries with a note, each on its own page. Members are resolved
// (and unknown ids rejected) in src/relations.ts, which also sees hidden ids.
const collectionsCollection = defineCollection({
  loader: file("src/data/collections.yaml", {
    parser: (text) => (parse(text) as Record<string, unknown>[]).map((x, i) => ({ ...x, order: i })),
  }),
  schema: z
    .object({
      id: z.string().regex(/^[a-z0-9-]+$/, "id must be kebab-case: a-z, 0-9 and -"),
      order: z.number().int(),
      emoji: z.string(),
      title: bilingual,
      summary: bilingual,
      text: bilingual.optional(),
      items: z.array(z.string()).default([]),
      match: z
        .object({
          section: z.enum(SECTION_KEYS).optional(),
          armenian: z.boolean().optional(),
          topics: z.array(z.enum(TOPIC_KEYS)).min(1).optional(),
        })
        .strict()
        .refine(
          (m) => Object.keys(m).length > 0,
          "match needs section, armenian or topics; an empty match would take every entry",
        )
        .optional(),
    })
    .strict()
    .superRefine((c, ctx) => {
      if (c.items.length === 0 && !c.match)
        ctx.addIssue({ code: "custom", message: `collection ${c.id}: needs 'items', 'match' or both` });
    }),
});

export const collections = { items, collections: collectionsCollection };
