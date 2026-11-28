import sharp from "sharp";
import { createHash } from "node:crypto";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";

const catalog = JSON.parse(await readFile("scripts/catalog.json", "utf8"));
const manifest = [];
await mkdir("public/photos", { recursive: true });

for (const { id, file, title, category = file.split("/")[0] } of catalog) {
  const input = await readFile("src/assets/" + file);
  const { width, height } = (await sharp(input).metadata()).autoOrient;
  const widths = [...new Set([480, 960, 1600, 2560].map(w => Math.min(w, width)))];
  const fingerprint = createHash("sha256").update(input).update("webp-q88-v1").digest("hex").slice(0, 12);
  const prefix = id + "-" + fingerprint;
  await Promise.all(widths.map(async w => {
    const path = "public/photos/" + prefix + "-" + w + ".webp";
    try { await access(path); } catch {
      await sharp(input).autoOrient().resize(w).webp({ quality: 88, smartSubsample: true }).toFile(path);
    }
  }));
  manifest.push({ id, title, category, width, height, widths, prefix });
}
await writeFile("src/photos.generated.json", JSON.stringify(manifest));
console.log("Prepared responsive images for " + manifest.length + " photographs.");
