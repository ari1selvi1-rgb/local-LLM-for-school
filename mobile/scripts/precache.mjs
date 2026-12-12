// Write the service worker's file lists (what is saved for offline use), the build id and js/build.js.
// Run after changing any app file: npm run precache   (npm run check-precache fails if they are out of date)
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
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

const buildPath = join(root, "js/build.js");
if (!existsSync(buildPath)) writeFileSync(buildPath, 'export const BUILD = "x";\n');
const files = ["index.html", "safe.html", "manifest.webmanifest", ...["css", "js", "icons", "fonts", "vendor"].flatMap((d) => walk(join(root, d)).map(rel))]
  .filter((r) => !skip(r)).sort();
const precache = files.filter((r) => !isLazy(r));
const lazy = files.filter(isLazy);
// The HTML pages carry the build id (?v=… on scripts/styles + an import map), so they are hashed without it.
const HTML = ["index.html", "safe.html"];
const MAP_RE = /\n?\s*<!-- IMPORTMAP-START -->[\s\S]*?<!-- IMPORTMAP-END -->/;
const stripBuild = (html) => html.replace(MAP_RE, "").replace(/\?v=[0-9a-f]{12}/g, "").replace(/ 'sha256-[A-Za-z0-9+/=]+'/g, "");
const content = (r) => (HTML.includes(r) ? Buffer.from(stripBuild(readFileSync(join(root, r), "utf8"))) : readFileSync(join(root, r)));
const hash = (list) => {
  const h = createHash("sha256");
  for (const r of list) { h.update(r); h.update(content(r)); }
  return h.digest("hex").slice(0, 12);
};
// The build id is the hash of every app file except js/build.js itself (which only holds the id).
// It is also the service worker's cache version, so the page and the worker can check they match.
const build = hash(precache.filter((f) => f !== "js/build.js"));
const buildJs = `// Written by scripts/precache.mjs. The id of this build of the app (shown next to the version).\nexport const BUILD = "${build}";\n`;

const block = `/* PRECACHE-START */
const VERSION = "${build}";
const LAZY_VERSION = "${hash(lazy)}";
const PRECACHE = ${JSON.stringify(["./", ...precache], null, 2)};
const LAZY = ${JSON.stringify(lazy, null, 2)};
/* PRECACHE-END */`;

// Every module URL gets ?v=<build>: a phone (or a browser's memory cache) can never mix files from two versions,
// e.g. a new index.html running yesterday's app.js after an in-place reload.
const jsFiles = precache.filter((r) => r.startsWith("js/") && r.endsWith(".js"));
function withBuild(html) {
  let out = stripBuild(html);
  const json = JSON.stringify({ imports: Object.fromEntries(jsFiles.map((r) => [`./${r}`, `./${r}?v=${build}`])) });
  const map = `\n  <!-- IMPORTMAP-START -->\n  <script type="importmap">${json}</script>\n  <!-- IMPORTMAP-END -->`;
  // The page's Content-Security-Policy forbids inline scripts: allow exactly this import map by its hash.
  const sha = createHash("sha256").update(json).digest("base64");
  out = out.replace(/(script-src 'self')/, `$1 'sha256-${sha}'`);
  out = out.replace(/(\n\s*<link rel="stylesheet" href="css\/app\.css">)/, `${map}$1`);
  out = out.replace(/(href="css\/app\.css)"/g, `$1?v=${build}"`).replace(/(src="js\/[\w/-]+\.js)"/g, `$1?v=${build}"`);
  return out;
}
const htmlOut = Object.fromEntries(HTML.map((r) => [r, withBuild(readFileSync(join(root, r), "utf8"))]));

const swPath = join(root, "sw.js");
const sw = readFileSync(swPath, "utf8");
const next = sw.replace(/\/\* PRECACHE-START \*\/[\s\S]*?\/\* PRECACHE-END \*\//, block);
if (process.argv.includes("--check")) {
  if (next !== sw || readFileSync(buildPath, "utf8") !== buildJs || HTML.some((r) => readFileSync(join(root, r), "utf8") !== htmlOut[r])) { console.error("sw.js / js/build.js / page build ids are out of date: run npm run precache"); process.exit(1); }
  console.log("sw.js file list and build id are up to date");
} else {
  writeFileSync(swPath, next);
  writeFileSync(buildPath, buildJs);
  for (const r of HTML) writeFileSync(join(root, r), htmlOut[r]);
  const size = (list) => (list.reduce((a, r) => a + statSync(join(root, r)).size, 0) / 1e6).toFixed(1);
  console.log(`sw.js: build ${build}, ${precache.length} files (${size(precache)} MB) saved at install, ${lazy.length} OCR files (${size(lazy)} MB) on first use`);
}
