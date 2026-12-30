// The picture a page shows when its link is shared (1200 x 630, /og/<lang>/<page>.png): the page's name
// and one line about it, with its paper picture or an entry's logo on a colored sheet.
// Drawn with sharp, which Astro brings along; the fonts are cut-down copies in src/assets/fonts.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { getPictures, type Picture } from "./beads/parse";
import { colorsOf } from "./paper/colors";
import { stillBird, stillPicture } from "./paper/still";
import { UI } from "./i18n";
import { sectionIntro, topicIntro } from "./intros";
import { displayName, getRelations, quoted } from "./relations";
import { SECTIONS, SECTION_KEYS, TOPICS, TOPIC_KEYS, type Lang } from "./taxonomy";

const W = 1200;
const H = 630;
const EDGE = 64;
const FIELD = 536; // where the green and the orange begin
const SHEET = { x: 716, y: 60, w: 420, h: 420 };
const INK = "#27213f";
const BG = "#fff3d6";
// Each cut has its own family name (set with fontTools): with one name for all, the renderer mixes them up.
const FONTS = {
  bold: { fontfile: resolve("src/assets/fonts/share-google-sans-700.ttf"), font: "LavBanerBold" },
  text: { fontfile: resolve("src/assets/fonts/share-google-sans-500.ttf"), font: "LavBanerText" },
  cut: { fontfile: resolve("src/assets/fonts/share-dzeragir.otf"), font: "LavBanerCut" },
};

interface Spec {
  title: string;
  heading?: boolean; // the title in cut letters, like the headings of the site
  line?: string;
  picture?: string;
  logo?: string; // file name in src/assets/logos
}

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Text as an image, as large as fits: tries the sizes (in px) from the first to the last.
// Pango sets it in 12 pt, so a px size of n is a resolution of 6 n.
async function text(content: string, font: keyof typeof FONTS, color: string, width: number, height: number, sizes: number[]) {
  for (const [i, size] of sizes.entries()) {
    const image = await sharp({
      text: { ...FONTS[font], text: `<span foreground="${color}">${escape(content)}</span>`, width, dpi: Math.round(size * 6), rgba: true, wrap: "word" },
    })
      .raw()
      .toBuffer({ resolveWithObject: true });
    if ((image.info.height <= height && image.info.width <= width) || i === sizes.length - 1) return image;
  }
  throw new Error("text() needs at least one size");
}

// A sheet of colored paper, cut by hand, with a floor for the picture to stand on.
function sheet(color: string): string {
  const { x, y, w, h } = SHEET;
  const edge = (dx: number, dy: number) => `M${x + 1 + dx} ${y + 5 + dy}L${x + w * 0.35 + dx} ${y + dy}L${x + w * 0.7 + dx} ${y + 7 + dy}L${x + w - 2 + dx} ${y + 1 + dy}L${x + w - 5 + dx} ${y + h * 0.5 + dy}L${x + w + dx} ${y + h - 6 + dy}L${x + w * 0.6 + dx} ${y + h + dy}L${x + w * 0.25 + dx} ${y + h - 5 + dy}L${x + dx} ${y + h - 1 + dy}L${x + 4 + dx} ${y + h * 0.5 + dy}Z`;
  return `<clipPath id="sheet"><path d="${edge(0, 0)}"/></clipPath><path d="${edge(4, 8)}" fill="#1a1030" fill-opacity=".3"/><path d="${edge(0, 0)}" fill="${color}"/><rect x="${x - 5}" y="${y + h - 62}" width="${w + 10}" height="80" fill="#6b2f12" fill-opacity=".2" clip-path="url(#sheet)"/>`;
}
function drawing(p: Picture, ink: string, behind: string): string {
  const unit = Math.min(11, (SHEET.w - 70) / p.width, (SHEET.h - 110) / p.height);
  const x = SHEET.x + (SHEET.w - p.width * unit) / 2;
  const y = SHEET.y + SHEET.h - 34 - p.height * unit;
  return `<g transform="translate(${x} ${y}) scale(${unit}) translate(${0.5 - p.left} ${0.5 - p.top})">${stillPicture(p, ink, behind)}</g>`;
}

type Text = Awaited<ReturnType<typeof text>>;
const placed = ({ data, info: { width, height, channels } }: Text, top: number): sharp.OverlayOptions => ({
  input: data,
  raw: { width, height, channels },
  left: EDGE,
  top,
});

async function draw(spec: Spec): Promise<Buffer> {
  const picture = spec.picture ? getPictures().get(spec.picture) : undefined;
  const colors = picture && colorsOf(picture);
  const wide = picture || spec.logo ? SHEET.x - EDGE - 44 : W - 2 * EDGE;
  // The cut letters are Armenian only.
  const cut = spec.heading && !/[a-z]/i.test(spec.title.replace("#", ""));
  const title = cut
    ? await text(spec.title.replace("#", ""), "cut", "#bf2f2c", wide, 250, [120, 104, 90, 78, 66, 56, 48])
    : await text(spec.title, "bold", spec.heading ? "#bf2f2c" : INK, wide, 240, [spec.heading ? 110 : 84, 72, 60, 50, 42, 34]);
  const line = spec.line ? await text(spec.line, "text", "#5c5069", wide, 400 - title.info.height, [38, 34, 31, 28, 25]) : undefined;
  const mark = await text("ավ բաներ", "cut", "#fff3d6", 400, 60, [40]);

  let art = `<path d="M0 ${FIELD}C240 ${FIELD - 16} 460 ${FIELD + 12} 700 ${FIELD - 2}S1060 ${FIELD - 12} 1200 ${FIELD + 4}V${H}H0Z" fill="#4f9152"/><path d="M0 ${FIELD + 20}C260 ${FIELD + 10} 500 ${FIELD + 30} 760 ${FIELD + 18}S1080 ${FIELD + 10} 1200 ${FIELD + 24}V${H}H0Z" fill="#e8703a"/>`;
  art += `<g transform="translate(${EDGE} ${H - 72}) scale(.4) translate(6 8)">${stillBird}</g>`;
  if (colors) art += sheet(colors.sheet);
  if (picture && !spec.logo) art += drawing(picture, colors!.onSheet, colors!.sheet);
  const layers: sharp.OverlayOptions[] = [
    { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${art}</svg>`) },
    placed(title, EDGE + 4),
    { ...placed(mark, H - 22 - mark.info.height), left: EDGE + 56 },
  ];
  if (line) layers.push(placed(line, EDGE + title.info.height + 30));
  if (spec.logo) {
    const size = 240;
    const corners = Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="40"/></svg>`);
    const logo = await sharp(join("src/assets/logos", spec.logo))
      .resize(size, size, { fit: "contain", background: "#ffffff00" })
      .composite([{ input: corners, blend: "dest-in" }])
      .png()
      .toBuffer();
    layers.push({ input: logo, left: Math.round(SHEET.x + (SHEET.w - size) / 2), top: Math.round(SHEET.y + (SHEET.h - size) / 2 - 24) });
  }
  return sharp({ create: { width: W, height: H, channels: 3, background: BG } })
    .composite(layers)
    // A palette is slow to compute (a minute for all pictures when this file changes) but four times
    // smaller, and finished pictures are kept, so an ordinary build doesn't notice.
    .png({ palette: true, colours: 128, compressionLevel: 9 })
    .toBuffer();
}

async function buildSpecs(): Promise<Map<string, Spec>> {
  const rel = await getRelations();
  const pictures = getPictures();
  const has = (id: string) => (pictures.has(id) ? id : undefined);
  const specs = new Map<string, Spec>();
  for (const lang of ["en", "hy"] as Lang[]) {
    const t = UI[lang];
    specs.set(`${lang}/home`, { title: "լավ բաներ", heading: true, line: t.intro, picture: "topic-donkey" });
    specs.set(`${lang}/play`, { title: t.play, line: t.playText, picture: "eshn-inch-giti-nushy" });
    specs.set(`${lang}/collections`, { title: t.collections, heading: true, line: t.collectionsIntro, picture: has("collections") });
    for (const c of rel.collections)
      specs.set(`${lang}/collections-${c.id}`, { title: c.title[lang], heading: true, line: c.summary[lang], picture: has(`collection-${c.id}`) });
    for (const k of SECTION_KEYS)
      specs.set(`${lang}/sections-${k}`, { title: SECTIONS[k][lang], heading: true, line: sectionIntro(k)?.text[lang], picture: has(`section-${k}`) });
    for (const k of TOPIC_KEYS)
      specs.set(`${lang}/topics-${k}`, { title: `#${TOPICS[k][lang]}`, heading: true, line: topicIntro(k)?.text[lang], picture: has(`topic-${k}`) });
    for (const i of rel.items) {
      const logo = ["webp", "png", "jpg"].map((ext) => `${i.id}.${ext}`).find((f) => existsSync(join("src/assets/logos", f)));
      specs.set(`${lang}/entries-${i.id}`, {
        title: displayName(i, lang),
        line: i.section === "sayings" ? (lang === "en" ? i.translation && quoted(i.translation) : undefined) : i.description![lang],
        picture: i.text ? (has(i.id) ?? has(`section-${i.section}`)) : has(`section-${i.section}`),
        logo: i.text ? undefined : logo,
      });
    }
  }
  return specs;
}

// Finished pictures are kept between builds, named after everything that went into them.
const KEPT = "node_modules/.astro/share";
const recipe = ["share", "paper/cut", "paper/colors", "paper/puppet", "paper/hand", "paper/bird", "paper/still"].reduce((h, f) => h.update(readFileSync(`src/${f}.ts`)), createHash("sha1")).digest("hex");
async function drawOrReuse(spec: Spec): Promise<Buffer> {
  const hash = createHash("sha1").update(recipe).update(JSON.stringify([spec, spec.picture && getPictures().get(spec.picture)]));
  if (spec.logo) hash.update(readFileSync(join("src/assets/logos", spec.logo)));
  const file = join(KEPT, `${hash.digest("hex")}.png`);
  if (existsSync(file)) return readFileSync(file);
  const png = await draw(spec);
  mkdirSync(KEPT, { recursive: true });
  writeFileSync(file, png);
  return png;
}

export const shareSlugs = async () => [...(await buildSpecs()).keys()];

// Astro asks for one picture at a time. The first request starts all of them, a few at once.
let started: Map<string, Promise<Buffer>> | undefined;
export async function shareImage(slug: string): Promise<Buffer> {
  if (import.meta.env.DEV) return drawOrReuse((await buildSpecs()).get(slug)!);
  if (!started) {
    const specs = [...(await buildSpecs())];
    const jobs = new Map<string, { run: () => void; done: Promise<Buffer> }>();
    for (const [key, spec] of specs) {
      let run!: () => void;
      const go = new Promise<void>((r) => (run = r));
      jobs.set(key, { run, done: go.then(() => drawOrReuse(spec)) });
    }
    const queue = [...jobs.values()];
    const worker = async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        job.run();
        await job.done;
      }
    };
    started = new Map([...jobs].map(([key, job]) => [key, job.done]));
    for (let i = 0; i < 4; i++) worker().catch((err) => console.error("A share picture failed:", err)); // its page rethrows it
  }
  const png = started.get(slug);
  if (!png) throw new Error(`No share picture "${slug}"`);
  return png;
}
