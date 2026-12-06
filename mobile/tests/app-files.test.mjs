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

test("service worker updates itself: skipWaiting, claim, reload of old pages, and the app registers with updateViaCache none", () => {
  const sw = read("sw.js");
  assert.match(sw, /skipWaiting\(\)/);
  assert.match(sw, /clients\.claim\(\)/);
  assert.match(sw, /c\.navigate\(c\.url\)/);
  assert.ok(!/await c\.navigate/.test(sw), "awaiting navigate inside activate would deadlock");
  assert.match(sw, /const RELEASE = "0\.1\.1"/);
  const app = read("js/app.js");
  assert.match(app, /updateViaCache: "none"/);
  assert.match(app, /controllerchange/);
  assert.match(app, /swReg\?\.update\(\)/);
  assert.match(app, /export const APP_VERSION = "0\.1\.1"/);
  for (const ev of ["visibilitychange", "pageshow", "freeze", "pagehide"]) assert.ok(app.includes(`"${ev}"`), ev);
  assert.match(read("index.html"), /class="ver app-version"/);
});
