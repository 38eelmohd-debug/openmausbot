// Turns the studio's original renders into the web copies the site serves.
// Usage: node scripts/optimize-images.mjs <folder of original .jpg renders>
// Writes public/projects/<name>-1600.webp and <name>-800.webp.
import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const src = process.argv[2];
if (!src) throw new Error("Pass the folder that holds the original renders.");
const out = path.resolve("public/projects");

for (const file of (await readdir(src)).filter((f) => /\.jpe?g$/i.test(f))) {
  const name = file.replace(/\.jpe?g$/i, "");
  for (const width of [1600, 800]) {
    const info = await sharp(path.join(src, file))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: width > 1000 ? 78 : 74 })
      .toFile(path.join(out, `${name}-${width}.webp`));
    console.log(`${name}-${width}.webp  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);
  }
}
