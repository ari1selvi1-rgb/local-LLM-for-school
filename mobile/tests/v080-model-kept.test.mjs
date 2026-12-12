// v0.8.0 (ARI t198u–t199u): "each time I close the app … I have to redownload the AI" — download once, keep it.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const llm = await import("../js/llm.js");

test("an app update deletes only our own old app-shell / OCR caches, never WebLLM's model caches", () => {
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const fn = /const isOldAppCache = (\(key\) => [^;]+);/.exec(sw)[1];
  const APP_CACHE = "school-llm-app-NEW", LAZY_CACHE = "school-llm-lazy-NEW", PREFIX = "school-llm-app-";
  const isOld = eval(fn); // eslint-disable-line no-eval
  for (const k of ["webllm/model", "webllm/wasm", "webllm/config", "tvmjs", APP_CACHE, LAZY_CACHE]) assert.equal(isOld(k), false, k);
  for (const k of ["school-llm-app-OLD", "school-llm-lazy-OLD"]) assert.equal(isOld(k), true, k);
  assert.match(sw, /for \(const key of keys\) if \(isOldAppCache\(key\)\) await caches\.delete\(key\);/, "activate uses only this predicate");
  assert.equal((sw.match(/caches\.delete\(/g) || []).length, 1, "no other cache deletion in the service worker");
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  for (const m of app.matchAll(/caches\.delete\(/g)) assert.match(app.slice(Math.max(0, m.index - 120), m.index), /startsWith\("school-llm-app-"\)/, "app.js only deletes the app shell");
});

test("progress text: a model already on the phone is never called a download", () => {
  for (const t of ["Start to fetch params", "Loading model from cache[3/12]: 120MB loaded. 30% completed, 2 secs elapsed."]) {
    const s = llm.progressLabel(t, 0.3, true);
    assert.match(s, /from your phone \(no download\)/, s);
    assert.doesNotMatch(s, /Download|MB/, s);
  }
  assert.match(llm.progressLabel("Loading model from cache[1/12]: 20MB loaded.", 0.1, false), /from your phone/);
  assert.match(llm.progressLabel("Fetching param cache[2/12]: 40MB fetched. 10% completed", 0.1, false), /Downloading the AI \(only once\)… 10% \(40 MB\)/);
  assert.match(llm.progressLabel("Fetching param cache[2/12]: 40MB fetched.", 0.1, true), /no longer on this phone/, "honest when the phone really lost it");
  assert.match(llm.progressLabel("Loading GPU shader modules", 0.5, true), /Preparing/);
});

test("a model that loaded once is remembered (fallback only when the cache check fails), and forgotten on delete", async () => {
  const id = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
  assert.equal(llm.remembered(id), false);
  llm.rememberDownload(id);
  llm.rememberDownload(id);
  assert.equal(llm.remembered(id), true);
  assert.deepEqual(JSON.parse(store.get("school-ai-have")), [id]);
  llm.rememberDownload(id, false);
  assert.equal(llm.remembered(id), false);
  const src = readFileSync(new URL("../js/llm.js", import.meta.url), "utf8");
  assert.match(src, /hasModelInCache\(id, appConfigOf\(w\)\)/, "the real WebLLM Cache Storage check comes first");
  assert.match(src, /if \(attempt\) \{ console\.warn\("model cache check failed", e\); return remembered\(id\); \}/);
  assert.match(src, /rememberDownload\(id, false\); rememberDownload\(otherId\(id\), false\);/, "deleting the AI forgets it");
});

test("the app asks iOS to keep storage, and loads from the phone without the download prompt", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.match(app, /state\.loadFromDisk = !!\(state\.downloaded\[id\] \|\| await llm\.isDownloaded\(id\)\);\s*llm\.keepStorage\(\);/);
  assert.match(app, /some\(Boolean\)\) llm\.keepStorage\(\)/, "persist() at startup when a model is on the phone");
  assert.match(app, /llm\.rememberDownload\(state\.engineId \|\| id\)/);
  assert.match(app, /btn\.onclick = \(\) => userStartModel\(m\.key, !have\)/, "no download confirm when the model is on the phone");
  assert.match(readFileSync(new URL("../js/llm.js", import.meta.url), "utf8"), /navigator\.storage\?\.persist\?\.\(\)/);
});
