// Draws the icon, the letter Լ of the name on a sheet of colored paper: public/favicon.svg and its PNG sizes,
// and public/og.png, the share picture of pages without their own (that one needs a build first).
//   node scripts/icons.mjs   (~2 s)
import { copyFileSync, existsSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const LETTER = "M56.5 99.9C61.2 100.1 62.8 99.9 62.8 99.9C62.8 99.9 64.7 99.9 64.7 97.7L64.8 85.7C64.9 83.2 63.5 83.4 57.9 83.4C37 83.3 26 82.9 26 82.9C23.9 82.8 18.8 82.6 18.8 77.3C18.8 77.3 18.7 74.1 19.1 4.4C19.1 1.2 18.6 0.1 16.6 0.1L3.5 0C0.6 0 1 0.5 1 5.9C0.8 20.8 -0.2 35.7 0 50.6C0.3 62.5 -0.6 75.7 1.1 87.5C2.4 96.1 5.1 98.9 14.3 99.1L56.5 99.9Z"; // Լ of the font Dzeragir, 100 high
const WIDE = 64.8;
const icon = (size, letter) => {
  // A sheet cut by hand (small icons), or the whole square (phones round the corners themselves).
  const sheet = size === "sheet" ? '<path fill="#f5bd3c" d="M3 6L52 2L97 5L95 48L98 96L46 98L2 95L5 51Z"/>' : '<path fill="#f5bd3c" d="M0 0H100V100H0Z"/>';
  const k = letter / 100;
  const at = `translate(${(50 - (WIDE * k) / 2).toFixed(2)} ${(50 - letter / 2).toFixed(2)}) scale(${k})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${sheet}<g transform="${at}"><path fill="#1a1030" fill-opacity=".35" transform="translate(4 6)" d="${LETTER}"/><path fill="#3f63b5" d="${LETTER}"/></g></svg>`;
};
writeFileSync("public/favicon.svg", icon("sheet", 72));
const png = (file, n, shape, letter) => sharp(Buffer.from(icon(shape, letter)), { density: 400 }).resize(n, n).png({ compressionLevel: 9 }).toFile(`public/${file}`);
await Promise.all([png("favicon-96.png", 96, "sheet", 72), png("apple-touch-icon.png", 180, "square", 58), png("icon-192.png", 192, "square", 50), png("icon-512.png", 512, "square", 50)]);
if (existsSync("dist/og/hy/home.png")) copyFileSync("dist/og/hy/home.png", "public/og.png");
else console.warn("No build yet, so public/og.png stays as it is.");
console.log("icons drawn");
