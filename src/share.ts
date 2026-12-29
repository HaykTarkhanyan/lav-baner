// The picture a page shows when its link is shared (1200 x 630, /og/<lang>/<page>.png): the page's name
// and one line about it, with its bead picture standing on a line, or an entry's logo.
// Drawn with sharp, which Astro brings along; the fonts are cut-down copies in src/assets/fonts.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { getPictures, type Picture } from "./beads/parse";
import { UI } from "./i18n";
import { sectionIntro, topicIntro } from "./intros";
import { displayName, getRelations, quoted } from "./relations";
import { SECTIONS, SECTION_KEYS, TOPICS, TOPIC_KEYS, type Lang } from "./taxonomy";

const W = 1200;
const H = 630;
const GROUND = 520;
const EDGE = 72;
const INK = "#1c2546";
const COLOR: Record<string, string> = {
  ink: INK, soft: "#8d8f9d", faint: "#d3cbcd", paper: "#f7eee9", red: "#b3001b", apricot: "#f2a800", blue: "#0033a0",
  green: "#4f7a3a", pink: "#e27d95", brown: "#8a5a3c", stone: "#c3b9c0", snow: "#ffffff", black: "#08080a",
};
// Each cut has its own family name (set with fontTools): with one name for all, the renderer mixes them up.
const FONTS = {
  bold: { fontfile: resolve("src/assets/fonts/share-google-sans-700.ttf"), font: "LavBanerBold" },
  text: { fontfile: resolve("src/assets/fonts/share-google-sans-500.ttf"), font: "LavBanerText" },
  beads: { fontfile: resolve("src/assets/fonts/share-handjet-beads.ttf"), font: "LavBanerBeads" },
};

interface Spec {
  title: string;
  heading?: boolean; // the title in beads, like the headings of the site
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

function drawing(p: Picture, unit: number, right: number): string {
  const later = new Set(["f2", "g2", "g3", "wink"]); // the picture as it stands still
  const x0 = right - p.width * unit;
  const y0 = GROUND - p.height * unit;
  let svg = "";
  for (const layer of p.layers) {
    if (layer.motion && later.has(layer.motion)) continue;
    for (const b of layer.beads) {
      const x = x0 + (b.x - p.left) * unit;
      const y = y0 + (b.y - p.top) * unit;
      svg +=
        b.color === "paper"
          ? `<rect x="${x}" y="${y}" width="${unit}" height="${unit}" fill="${COLOR.paper}"/>`
          : `<circle cx="${x + unit / 2}" cy="${y + unit / 2}" r="${unit * 0.48}" fill="${COLOR[b.color]}"/>`;
    }
  }
  return svg;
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
  const unit = !picture ? 0 : spec.logo ? 6 : Math.min(11, 380 / picture.width, 300 / picture.height);
  const wide = picture || spec.logo ? 640 : W - 2 * EDGE;
  const title = spec.heading
    ? await text(spec.title, "beads", INK, wide, 260, [150, 128, 108, 90, 74])
    : await text(spec.title, "bold", INK, wide, 240, [84, 72, 60, 50, 42, 34]);
  const line = spec.line ? await text(spec.line, "text", "#5d6178", wide, 410 - title.info.height, [38, 34, 31, 28, 25]) : undefined;
  const mark = spec.title === "լավ բաներ" ? undefined : await text("լավ բաներ", "beads", INK, 400, 90, [60]);

  let art = picture ? drawing(picture, unit, W - EDGE) : "";
  art += `<path d="M${EDGE} ${GROUND + 6}H${W - EDGE}" stroke="${COLOR.ink}" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 10.007"/>`;
  const layers: sharp.OverlayOptions[] = [
    { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${art}</svg>`) },
    placed(title, EDGE),
  ];
  if (mark) layers.push(placed(mark, GROUND + 30));
  if (line) layers.push(placed(line, EDGE + title.info.height + 32));
  if (spec.logo) {
    const size = 220;
    const corners = Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="48"/></svg>`);
    const logo = await sharp(join("src/assets/logos", spec.logo))
      .resize(size, size, { fit: "contain", background: "#ffffff00" })
      .composite([{ input: corners, blend: "dest-in" }])
      .png()
      .toBuffer();
    layers.push({ input: logo, left: W - EDGE - size, top: EDGE });
  }
  return sharp({ create: { width: W, height: H, channels: 3, background: COLOR.paper } })
    .composite(layers)
    // A palette is slow to compute (a minute for all pictures when this file changes) but four times
    // smaller, and finished pictures are kept, so an ordinary build doesn't notice.
    .png({ palette: true, colours: 96, compressionLevel: 9 })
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
    specs.set(`${lang}/name`, { title: t.name, line: t.nameText, picture: "section-words" });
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
const recipe = createHash("sha1").update(readFileSync("src/share.ts")).digest("hex");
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
