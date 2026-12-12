// v0.8.0 regression (ARI t198u): close + reopen the app, and update the app shell (new service worker version):
// the downloaded AI (WebLLM's Cache Storage) must stay, and the app's real cache check must still find it.
// Real Chrome, real service worker, real Cache Storage, a persistent profile (= the phone's storage between launches).
// Run: CHROME=/usr/bin/google-chrome node scripts/e2e-model-kept.mjs
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { join, dirname, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let swSuffix = ""; // a different suffix = a new app version (new VERSION -> new app cache -> activate cleans up)
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^\/+/, "") || "index.html";
  const file = join(root, path);
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    let body = await readFile(file);
    if (path === "sw.js" && swSuffix) body = Buffer.from(body.toString().replace(/const VERSION = "([^"]+)";/, `const VERSION = "$1${swSuffix}";`));
    res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream", "cache-control": "no-store" }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const url = `http://localhost:${server.address().port}/`;
const profile = await mkdtemp(join(tmpdir(), "model-kept-"));
const out = [];
const ok = (c, m) => out.push(`${c ? "PASS" : "FAIL"} ${m}`);
const ID = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
const MODEL = "https://huggingface.co/mlc-ai/Qwen2.5-0.5B-Instruct-q4f16_1-MLC/resolve/main/";

async function launch() {
  const ctx = await chromium.launchPersistentContext(profile, { executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, viewport: { width: 393, height: 852 } });
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto(url);
  await page.waitForSelector("html[data-ready='1']", { timeout: 60000 });
  await page.evaluate(() => navigator.serviceWorker.ready);
  return { ctx, page };
}
const state = (page, id, model) => page.evaluate(async ([id, model]) => {
  const keys = await caches.keys();
  const m = await caches.open("webllm/model");
  return { keys, model: (await m.keys()).map((r) => r.url.replace(model, "")).sort(), found: await window.__app.llm.isDownloaded(id), sw: !!navigator.serviceWorker.controller };
}, [id, model]);

// 1. First launch: the AI gets "downloaded" (WebLLM's cache layout: tensor-cache.json + shards in "webllm/model")
{
  const { ctx, page } = await launch();
  await page.evaluate(async (model) => {
    const c = await caches.open("webllm/model");
    await c.put(`${model}tensor-cache.json`, new Response(JSON.stringify({ metadata: {}, records: [{ dataPath: "params_shard_0.bin" }, { dataPath: "params_shard_1.bin" }] }), { headers: { "content-type": "application/json" } }));
    for (const s of ["params_shard_0.bin", "params_shard_1.bin"]) await c.put(`${model}${s}`, new Response(new Uint8Array(1024)));
    await (await caches.open("webllm/wasm")).put("https://raw.githubusercontent.com/x/Qwen2-0.5B-Instruct-q4f16_1_cs1k-webgpu.wasm", new Response(new Uint8Array(8)));
    await caches.open("school-llm-app-OLDVERSION"); // a leftover from an older app version
  }, MODEL);
  const s = await state(page, ID, MODEL);
  ok(s.found && s.model.length === 3, `downloaded once: WebLLM finds the model in Cache Storage (${s.model.join(", ")})`);
  await ctx.close();
}
// 2. Close + reopen, NO update
{
  const { ctx, page } = await launch();
  const s = await state(page, ID, MODEL);
  ok(s.found && s.model.length === 3 && s.keys.includes("webllm/wasm"), "closed and reopened (no update): model still on the phone, found without any download");
  await ctx.close();
}
// 3. Close, the app shell updates (new service worker version), reopen
{
  swSuffix = "-upd";
  const { ctx, page } = await launch();
  // the app's own update flow (tested in smoke 2c) installs the new worker and activates it when idle; here directly:
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg.update();
    // wait until the new worker is installed (waiting), then let it take over
    for (let i = 0; i < 300 && !reg.waiting && !(reg.active && !reg.installing && (await caches.keys()).some((k) => /-upd$/.test(k)) && !(await caches.keys()).includes("school-llm-app-OLDVERSION")); i++) await new Promise((r) => setTimeout(r, 100));
    reg.waiting?.postMessage("skip-waiting");
  });
  // Poll from here (the app reloads itself when the new worker takes over, which destroys in-page loops).
  const cleaned = async () => { try { const k = await page.evaluate(() => caches.keys()); return k.some((x) => /^school-llm-app-.*-upd$/.test(x)) && k.filter((x) => x.startsWith("school-llm-app-")).length === 1; } catch { return false; } };
  for (let i = 0; i < 120 && !(await cleaned()); i++) await new Promise((r) => setTimeout(r, 250));
  await ctx.close(); // close the updated app and open it again
  const again = await launch();
  let s = await state(again.page, ID, MODEL);
  for (let i = 0; i < 60 && !(s.keys.filter((k) => k.startsWith("school-llm-app-")).length === 1 && s.keys.some((k) => /-upd$/.test(k))); i++) {
    await new Promise((r) => setTimeout(r, 250));
    try { s = await state(again.page, ID, MODEL); } catch { /* the app reloaded itself */ }
  }
  if (!s.keys.some((k) => k.startsWith("school-llm-app-"))) {
    // The app's update watchdog can reset the service worker while the new one is still installing (seen on the unchanged
    // previous commit too). The next time the app is opened it installs its cache again: reopen once more and check that.
    await again.ctx.close();
    const third = await launch();
    s = await state(third.page, ID, MODEL);
    for (let i = 0; i < 80 && !s.keys.some((k) => /^school-llm-app-.*-upd$/.test(k)); i++) {
      await new Promise((r) => setTimeout(r, 250));
      try { s = await state(third.page, ID, MODEL); } catch { /* the app reloaded itself */ }
    }
    again.ctx = third.ctx;
  }
  const app = s.keys.filter((k) => k.startsWith("school-llm-app-"));
  ok(app.length === 1 && /-upd$/.test(app[0]), `app updated: only the new app cache is left (${app.join(", ")}), old app caches deleted`);
  ok(s.found && s.model.length === 3 && s.keys.includes("webllm/wasm") && s.keys.includes("webllm/model"), "after the update the model (and its WebGPU library) is still there: no new download");
  await again.ctx.close();
}
console.log(out.join("\n"));
console.log(`${out.filter((l) => l.startsWith("PASS")).length}/${out.length} PASS`);
server.close(); await rm(profile, { recursive: true, force: true });
process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
