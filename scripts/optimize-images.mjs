// Converts the original product photos (design/products/*.png) to the WebP
// files the site serves (public/products/*.webp), and builds the link
// preview image (public/og-image.webp). Run: node scripts/optimize-images.mjs
import sharp from "sharp";
import { readdir, mkdir } from "node:fs/promises";
import path from "node:path";

const SRC = "design/products";
const OUT = "public/products";
await mkdir(OUT, { recursive: true });

for (const file of await readdir(SRC)) {
  if (!file.endsWith(".png")) continue;
  const out = path.join(OUT, file.replace(/\.png$/, ".webp"));
  const info = await sharp(path.join(SRC, file)).resize(900, 900, { fit: "cover" }).webp({ quality: 78 }).toFile(out);
  console.log(out, Math.round(info.size / 1024), "KB");
}

// Link preview: the lead cookie's plate on the cream ground, logo beside it.
const W = 1200;
const H = 630;
const plate = await sharp(path.join(SRC, "walnutroyale.png"))
  .extract({ left: 170, top: 170, width: 684, height: 684 }) // just the plate, no corner mark
  .resize(520, 520)
  .composite([{ input: Buffer.from(`<svg width="520" height="520"><circle cx="260" cy="260" r="260"/></svg>`), blend: "dest-in" }])
  .png()
  .toBuffer();
const logo = await sharp("public/logo.webp").resize({ width: 380 }).png().toBuffer();
const disc = Buffer.from(
  `<svg width="${W}" height="${H}"><rect width="100%" height="100%" fill="#F8F4ED"/><circle cx="${W - 120}" cy="${H + 40}" r="420" fill="#493126"/></svg>`,
);
const info = await sharp(disc)
  .composite([
    { input: logo, left: 110, top: Math.round((H - 380) / 2), blend: "multiply" },
    { input: plate, left: W - 600, top: 55 },
  ])
  .webp({ quality: 82 })
  .toFile("public/og-image.webp");
console.log("public/og-image.webp", Math.round(info.size / 1024), "KB");
