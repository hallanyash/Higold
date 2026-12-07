import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, parse, resolve } from "node:path";
import sharp from "sharp";

const [sourceDir, outputDir, ...extra] = process.argv.slice(2);
if (!sourceDir || !outputDir || extra.length || resolve(sourceDir) === resolve(outputDir)) {
  console.error("Usage: node scripts/pad-catalogue-photos.js <image-dir> <new-output-dir>");
  process.exit(1);
}

try {
  const entries = await readdir(sourceDir, { withFileTypes: true });
  const photos = entries
    .filter((entry) => entry.isFile() && /^(\.jpe?g|\.png|\.webp)$/i.test(extname(entry.name)))
    .map((entry) => entry.name)
    .sort();
  if (!photos.length) throw new Error("No JPEG, PNG, or WebP photos found.");

  const outputNames = photos.map((photo) => `${parse(photo).name}.jpg`);
  if (new Set(outputNames.map((name) => name.toLowerCase())).size !== outputNames.length) {
    throw new Error("Two source photos would have the same JPEG filename.");
  }
  await mkdir(outputDir);

  for (const [index, photo] of photos.entries()) {
    const image = sharp(await readFile(join(sourceDir, photo)));
    const { width, height } = await image.metadata();
    const side = Math.max(width, height);
    const left = Math.floor((side - width) / 2);
    const top = Math.floor((side - height) / 2);

    // Extend the canvas to the native longest side without resizing the photo.
    const result = await image.flatten({ background: "#ffffff" })
      .extend({ left, right: side - width - left, top, bottom: side - height - top, background: "#ffffff" })
      .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
      .toBuffer();
    await writeFile(join(outputDir, outputNames[index]), result, { flag: "wx" });
    console.log(`${photo}: ${width} × ${height} → ${side} × ${side}px`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
