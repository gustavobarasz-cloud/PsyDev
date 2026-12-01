// Builds the Next.js app's assets from the single-file PsyDev page.
//
// index.html at the top of the repository is the source of truth: the same
// file the claude.ai artifact exports, with its CSS, fonts, content JSON and
// app scripts all inline. This script splits it into files Next.js serves:
//
//   app/globals.css                    every <style> block, fonts as files
//   public/fonts/<name>.<hash>.woff2   the inlined fonts
//   public/data/content.<hash>.json    the <script id="content"> JSON
//   public/js/<name>.<hash>.js         each inline <script>, in page order
//   public/manifest.json               from manifest.json, if present
//   generated/sources.json             file names the app loads, in order
//
// File names carry a content hash, so a new upload is never hidden behind a
// cached old copy. It runs before every `dev` and `build`, so replacing
// index.html and pushing to main is all it takes to update the live site.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Script } from "node:vm";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "index.html");
const fail = (msg) => { console.error("sync-from-html: " + msg); process.exit(1); };
if (!existsSync(src)) fail("index.html not found at the top of the repository.");

const html = readFileSync(src, "utf8");
const hash = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 8);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Start from clean output folders: everything in them is generated.
for (const d of ["public/js", "public/data", "public/fonts", "generated"]) {
  rmSync(join(root, d), { recursive: true, force: true });
  mkdirSync(join(root, d), { recursive: true });
}

// ---- CSS and fonts ----
const styles = [...html.matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)];
if (!styles.length) fail("no <style> block found in index.html.");
const fonts = [];
const fontFace = /@font-face\{([^}]*?)src:url\(data:font\/(woff2|woff|ttf|otf);base64,([A-Za-z0-9+/=]+)\)/g;
let css = styles.map((m) => m[2].replace(/^\n+|\n+$/g, "")).join("\n\n");
css = css.replace(fontFace, (whole, decl, ext, data) => {
  const fam = (decl.match(/font-family:\s*'?([^;']+)'?/) || [, "font"])[1];
  const style = (decl.match(/font-style:\s*([^;]+)/) || [, "normal"])[1];
  const weight = (decl.match(/font-weight:\s*([^;]+)/) || [, "400"])[1];
  const buf = Buffer.from(data, "base64");
  const name = `${slug(fam)}-${slug(style)}-${slug(weight)}.${hash(buf)}.${ext}`;
  writeFileSync(join(root, "public/fonts", name), buf);
  fonts.push(name);
  return whole.replace(`data:font/${ext};base64,${data}`, `/fonts/${name}`);
});
if (/url\(data:font\//.test(css)) fail("a font in index.html is in a format this script doesn't recognise.");
writeFileSync(join(root, "app/globals.css"), css + "\n");

// ---- Picture version ----
// The page refers to pictures as "img/...". Those references are pointed at
// /img-v/<version>/..., where <version> is a hash of every picture in
// public/img, and next.config.ts maps that back to /img. When any picture
// is added or changed, every picture gets a new address, so no browser keeps
// an old copy (or an old "not found") of it.
const imgRoot = join(root, "public/img");
const imgHash = createHash("sha256");
const walk = (dir, rel = "") => {
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) {
    if (e.name.startsWith(".")) continue;
    const r = rel ? rel + "/" + e.name : e.name;
    if (e.isDirectory()) walk(join(dir, e.name), r);
    else if (e.isFile()) { imgHash.update(r + "\0"); imgHash.update(readFileSync(join(dir, e.name))); }
  }
};
if (existsSync(imgRoot)) walk(imgRoot);
const imgVersion = imgHash.digest("hex").slice(0, 10);
const imgBase = `/img-v/${imgVersion}/`;
let imgRefs = 0;
const pointPictures = (code) => code.replace(/(["'])img\//g, (_, q) => { imgRefs++; return q + imgBase; });

// ---- Content JSON ----
const contentM = html.match(/<script[^>]*type="application\/json"[^>]*id="content"[^>]*>([\s\S]*?)<\/script>/)
  || html.match(/<script[^>]*id="content"[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/);
if (!contentM) fail('no <script type="application/json" id="content"> found in index.html.');
let content;
try { content = JSON.stringify(JSON.parse(contentM[1])); } catch (e) { fail("the content JSON in index.html doesn't parse: " + e.message); }
content = pointPictures(content);
const contentName = `content.${hash(content)}.json`;
writeFileSync(join(root, "public/data", contentName), content);

// ---- App scripts, in page order ----
const scripts = [];
const known = ["psydev-state", "psydev-drawings", "psydev-ui"];
let unnamed = 0;
for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
  const attrs = m[1];
  if (/type="application\/json"/.test(attrs)) continue;
  if (/\bsrc=/.test(attrs)) fail("index.html loads an external script (" + attrs.trim() + "); only inline scripts are supported.");
  const id = (attrs.match(/\bid="([^"]+)"/) || [])[1];
  const base = id ? slug(id) : (known[unnamed] || `script-${unnamed + 1}`);
  if (!id) unnamed++;
  const code = pointPictures(m[2].replace(/^\n/, ""));
  // Refuse to build a page whose script can't even be read: the live site
  // keeps its last good version instead of getting stuck on "Loading".
  try { new Script(code, { filename: `index.html <script${attrs}>` }); }
  catch (e) {
    const where = (e.stack || "").split("\n").slice(0, 3).join("\n");
    fail(`a script in index.html has a syntax error, so the build stopped.\n${where}`);
  }
  const name = `${base}.${hash(code)}.js`;
  writeFileSync(join(root, "public/js", name), code);
  scripts.push("/js/" + name);
}
if (!scripts.length) fail("no app scripts found in index.html.");

// ---- Loading placeholder ----
const loadingM = html.match(/<div id="app">([\s\S]*?)<\/div>/);
const loading = loadingM ? loadingM[1] : '<main class="ui-wrap" style="padding:40px 18px"><p>Loading…</p></main>';

// ---- Web app manifest ----
let manifest = false;
const manSrc = join(root, "manifest.json");
if (existsSync(manSrc)) {
  try {
    const man = JSON.parse(readFileSync(manSrc, "utf8"));
    if (typeof man.start_url !== "string" || /index\.html$/.test(man.start_url)) man.start_url = "/";
    writeFileSync(join(root, "public/manifest.json"), JSON.stringify(man, null, 2) + "\n");
    manifest = true;
  } catch (e) { fail("manifest.json doesn't parse: " + e.message); }
} else {
  rmSync(join(root, "public/manifest.json"), { force: true });
}

writeFileSync(join(root, "generated/sources.json"),
  JSON.stringify({ content: "/data/" + contentName, scripts, loading, manifest }, null, 2) + "\n");

console.log(`sync-from-html: ${styles.length} style blocks, ${fonts.length} fonts, ${scripts.length} scripts, content ${(content.length / 1024).toFixed(0)} KB${manifest ? ", manifest" : ""}, ${imgRefs} picture references -> ${imgBase}`);
for (const s of scripts) console.log("  " + s);
