// Write the service worker's file lists (what is saved for offline use) and version hashes.
// Run after changing any app file: npm run precache
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const rel = (p) => relative(root, p).split(sep).join("/");

// Big files only needed for "Photo of notes": downloaded on first use (or in the background after the AI download).
const isLazy = (r) => r.startsWith("vendor/tesseract/core/") || r.startsWith("vendor/tesseract/lang/");
const skip = (r) => /(^|\/)(LICENSE|README)/i.test(r) || r.endsWith(".map")
  || (r.startsWith("vendor/katex/fonts/") && !r.endsWith(".woff2"))
  || r.startsWith("vendor/katex/contrib/");

const files = ["index.html", "manifest.webmanifest", ...["css", "js", "icons", "vendor"].flatMap((d) => walk(join(root, d)).map(rel))]
  .filter((r) => !skip(r)).sort();
const precache = files.filter((r) => !isLazy(r));
const lazy = files.filter(isLazy);
const hash = (list) => {
  const h = createHash("sha256");
  for (const r of list) { h.update(r); h.update(readFileSync(join(root, r))); }
  return h.digest("hex").slice(0, 12);
};

const block = `/* PRECACHE-START */
const VERSION = "${hash(precache)}";
const LAZY_VERSION = "${hash(lazy)}";
const PRECACHE = ${JSON.stringify(["./", ...precache], null, 2)};
const LAZY = ${JSON.stringify(lazy, null, 2)};
/* PRECACHE-END */`;

const swPath = join(root, "sw.js");
const sw = readFileSync(swPath, "utf8");
const next = sw.replace(/\/\* PRECACHE-START \*\/[\s\S]*?\/\* PRECACHE-END \*\//, block);
if (process.argv.includes("--check")) {
  if (next !== sw) { console.error("sw.js file list is out of date: run npm run precache"); process.exit(1); }
  console.log("sw.js file list is up to date");
} else {
  writeFileSync(swPath, next);
  const size = (list) => (list.reduce((a, r) => a + statSync(join(root, r)).size, 0) / 1e6).toFixed(1);
  console.log(`sw.js: ${precache.length} files (${size(precache)} MB) saved at install, ${lazy.length} OCR files (${size(lazy)} MB) on first use`);
}
