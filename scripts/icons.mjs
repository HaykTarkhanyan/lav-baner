// Draws the icon from the bird of the name (src/paper/bird.ts): public/favicon.svg and its PNG sizes, and
// public/og.png, the share picture of pages without their own. Run it after changing the bird, and for og.png
// after a build:  node scripts/icons.mjs   (~3 s)
import { registerHooks } from "node:module";
import { copyFileSync, existsSync, writeFileSync } from "node:fs";
import sharp from "sharp";

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch {
      return next(`${specifier}.ts`, context); // the sources import each other without ".ts"
    }
  },
});
const { stillBird } = await import("../src/paper/still.ts");
const icon = (background, margin) => {
  const side = 162 + 2 * margin;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-6 - (side - 134) / 2} ${-8 - margin} ${side} ${side}">${background ? `<rect x="-500" y="-500" width="1500" height="1500" fill="${background}"/>` : ""}${stillBird}</svg>`;
};
writeFileSync("public/favicon.svg", icon("", 1));
const png = (file, size, background, margin) => sharp(Buffer.from(icon(background, margin)), { density: 300 }).resize(size, size).png({ compressionLevel: 9 }).toFile(`public/${file}`);
await Promise.all([png("favicon-96.png", 96, "", 1), png("apple-touch-icon.png", 180, "#f5bd3c", 22), png("icon-192.png", 192, "#f5bd3c", 34), png("icon-512.png", 512, "#f5bd3c", 34)]);
if (existsSync("dist/og/hy/home.png")) copyFileSync("dist/og/hy/home.png", "public/og.png");
else console.warn("No build yet, so public/og.png stays as it is.");
console.log("icons drawn");
