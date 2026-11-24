// Checks that every picture PsyDev uses is in public/img and matches the original.
// Usage: npm run check-images
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const rows = readFileSync(new URL("./image-manifest.tsv", import.meta.url), "utf8").trim().split("\n");
let missing = 0, changed = 0;
for (const row of rows) {
  const [path, sha] = row.split("\t");
  const file = new URL("../public/" + path, import.meta.url);
  if (!existsSync(file)) { missing++; continue; }
  const got = createHash("sha256").update(readFileSync(file)).digest("hex");
  if (got !== sha) { changed++; console.log("differs from original:", path); }
}
console.log(`${rows.length} pictures expected, ${rows.length - missing} present, ${missing} missing, ${changed} different.`);
process.exit(missing || changed ? 1 : 0);
