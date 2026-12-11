// Checks that the offline file list, manifest and HTML point at files that exist.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

test("sw.js file list is up to date and every file exists", () => {
  execFileSync(process.execPath, [new URL("scripts/precache.mjs", root).pathname, "--check"]);
  const sw = read("sw.js");
  const list = JSON.parse(sw.match(/const PRECACHE = (\[[\s\S]*?\]);/)[1]);
  for (const f of list.filter((f) => f !== "./")) assert.ok(existsSync(new URL(f, root)), f);
  for (const must of ["index.html", "js/app.js", "js/llm-worker.js", "vendor/web-llm/index.js", "vendor/pdfjs/pdf.worker.min.mjs", "vendor/katex/katex.min.js", "manifest.webmanifest", "icons/apple-touch-icon.png"]) {
    assert.ok(list.includes(must), `${must} must be saved for offline use`);
  }
});

test("manifest and index.html are set up for iPhone home screen", () => {
  const m = JSON.parse(read("manifest.webmanifest"));
  assert.equal(m.display, "standalone");
  assert.equal(m.start_url, "./");
  for (const i of m.icons) assert.ok(existsSync(new URL(i.src, root)), i.src);
  const html = read("index.html");
  for (const s of ["apple-mobile-web-app-capable", "apple-touch-icon", "viewport-fit=cover", 'rel="manifest"', "Content-Security-Policy"]) assert.ok(html.includes(s), s);
  assert.ok(!/https?:\/\/(?!huggingface|\*\.|raw\.githubusercontent)/.test(html.replace(/<meta http-equiv[^>]+>/, "")), "no external URLs in index.html");
});

test("no analytics, trackers or CDN code", () => {
  for (const f of ["index.html", "js/app.js", "js/llm.js", "sw.js"]) {
    assert.ok(!/google-analytics|gtag\(|googletagmanager|plausible|sentry|cdn\.jsdelivr|unpkg\.com/i.test(read(f)), f);
  }
});

test("service worker updates itself without reload loops; the app never starts the AI by itself; rescue page exists", () => {
  const sw = read("sw.js");
  assert.match(sw, /skipWaiting\(\)/);
  assert.match(sw, /clients\.claim\(\)/);
  // The worker reloads only pages that don't answer "who?" (v0.1.x / v0.2.0), only when it activates (never a loop).
  const nav = sw.indexOf("c.navigate(");
  assert.ok(nav > 0 && sw.slice(sw.lastIndexOf("async function refreshOldPages", nav), nav).includes("answered.has"), "only unanswered (old) pages are reloaded");
  assert.match(sw, /if \(upgrading\) await refreshOldPages\(\)/);
  assert.equal((sw.match(/refreshOldPages\(/g) || []).length, 2, "called from activate only");
  assert.match(read("js/app.js"), /type === "who"[\s\S]{0,80}type: "here"/);
  assert.match(sw, /safe\.html/);
  assert.match(sw, /type === "version"/);
  const app = read("js/app.js");
  assert.match(app, /updateViaCache: "none"/);
  assert.match(app, /controllerchange/);
  assert.match(app, /mayAutoReload\(\)/, "automatic reloads are rationed");
  assert.match(app, /export const APP_VERSION = "0\.7\.0"/);
  for (const ev of ["visibilitychange", "pageshow", "freeze", "pagehide"]) assert.ok(app.includes(`"${ev}"`), ev);
  const init = app.slice(app.indexOf("async function init()"));
  assert.ok(!/startModel\(/.test(init), "init() must not start the AI (crash loop on iPhone)");
  assert.match(init, /lastRunCrashed\(\)/, "safe mode after a crash");
  const life = app.slice(app.indexOf("function watchLifecycle()"), app.indexOf("// ---------- safe mode"));
  assert.ok(!/startModel|ensureEngine/.test(life), "coming back to the app must not load the AI");
  assert.match(read("index.html"), /class="ver app-version"/);
  assert.match(read("index.html"), /js\/boot\.js/);
  assert.match(read("js/boot.js"), /safe\.html/);
  assert.ok(existsSync(new URL("safe.html", root)));
  const llmSrc = read("js/llm.js");
  assert.match(llmSrc, /context_window_size: 4096/);
  assert.match(llmSrc, /prefill_chunk_size: 512/);
  assert.match(read("js/llm-worker.js"), /device-lost/);
});

test("the publish workflow copies every file the service worker saves at install", () => {
  const wf = readFileSync(new URL("../../.github/workflows/pages-mobile.yml", import.meta.url), "utf8");
  const cp = wf.split("\n").find((l) => /cp -r mobile\//.test(l));
  assert.ok(cp, "copy line found");
  const copied = [...cp.matchAll(/mobile\/([^\s]+)/g)].map((m) => m[1]);
  const sw = read("sw.js");
  const block = sw.slice(sw.indexOf("const PRECACHE = ["), sw.indexOf("/* PRECACHE-END */"));
  const list = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((f) => f !== "./");
  assert.ok(list.length > 20, "precache list read");
  for (const f of list) {
    const top = f.split("/")[0];
    assert.ok(copied.includes(top), `${f} is saved by sw.js but not copied by the publish workflow`);
  }
});

test("pages load every script/module with ?v=<build> (an in-place reload can never run yesterday's JS with today's page)", () => {
  const build = read("js/build.js").match(/BUILD = "([0-9a-f]+)"/)[1];
  for (const page of ["index.html", "safe.html"]) {
    const html = read(page);
    const map = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/)[1]).imports;
    assert.equal(map["./js/app.js"], `./js/app.js?v=${build}`);
    assert.equal(map["./js/pack/de.js"], `./js/pack/de.js?v=${build}`);
    for (const m of html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)) assert.ok(m[1].endsWith(`?v=${build}`), `${page}: ${m[1]}`);
    assert.ok(html.indexOf('type="importmap"') < html.indexOf('type="module"'), "import map before the first module");
  }
  assert.match(read("js/llm.js"), /llm-worker\.js\?v=\$\{BUILD\}/);
});

test("v0.5 icons: right PNG sizes, listed in the manifest", async () => {
  const { readFileSync } = await import("node:fs");
  const dim = (f) => { const b = readFileSync(new URL(`../icons/${f}`, import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
  assert.deepEqual(dim("icon-512.png"), [512, 512]);
  assert.deepEqual(dim("icon-192.png"), [192, 192]);
  assert.deepEqual(dim("apple-touch-icon.png"), [180, 180]);
  assert.deepEqual(dim("icon-maskable-512.png"), [512, 512]);
  const m = JSON.parse(readFileSync(new URL("../manifest.webmanifest", import.meta.url), "utf8"));
  assert.ok(m.icons.some((i) => /maskable/.test(i.purpose || "")));
});
