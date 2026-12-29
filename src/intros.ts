// The line about each section and topic (src/data/intros.yaml): shown on its page, and its title and
// description in search results. Unknown keys fail the build, a missing one falls back to i18n.ts.
import { readFileSync, statSync } from "node:fs";
import { z } from "astro/zod";
import { parse } from "yaml";
import { SECTION_KEYS, TOPIC_KEYS, type SectionKey, type TopicKey } from "./taxonomy";

const FILE = "src/data/intros.yaml";
const both = z.object({ en: z.string(), hy: z.string() }).strict();
const intro = z.object({ title: both, text: both }).strict();
const schema = z
  .object({
    sections: z.partialRecord(z.enum(SECTION_KEYS), intro),
    topics: z.partialRecord(z.enum(TOPIC_KEYS), intro),
  })
  .strict();

let cached: { mtime: number; value: z.infer<typeof schema> } | undefined;
function intros() {
  const mtime = statSync(FILE).mtimeMs;
  if (cached?.mtime !== mtime) {
    const result = schema.safeParse(parse(readFileSync(FILE, "utf-8")));
    if (!result.success) throw new Error(`${FILE}: ${z.prettifyError(result.error)}`);
    cached = { mtime, value: result.data };
  }
  return cached.value;
}
export const sectionIntro = (key: SectionKey) => intros().sections[key];
export const topicIntro = (key: TopicKey) => intros().topics[key];
