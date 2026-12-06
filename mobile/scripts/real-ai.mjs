// REAL-model test: the real Qwen2.5-0.5B model, real WebLLM, real WebGPU, in Chrome (no mock anywhere).
//   node scripts/real-ai.mjs
// It: downloads the model through the app (AI tab) -> imports a lesson -> asks a question -> checks a real
// answer arrives -> kills the AI worker -> asks again -> checks the app reloads the model and answers again.
// On a computer without a graphics chip Chrome can only use a software GPU (SwiftShader) that needs
// many minutes per answer; on a real GPU or iPhone it takes seconds. Settings (environment variables):
//   CHROME=/usr/bin/google-chrome       REAL_PROFILE=/tmp/real-ai-profile (keeps the model cache between runs)
//   REAL_HEADLESS=1 (default) | 0 (needs a display, e.g. xvfb-run)    REAL_FLAGS="--flag1 --flag2"
//   HF_MIRROR=/path/to/folder   serve huggingface.co/mlc-ai/* from a local copy (avoids Hugging Face rate limits)
//   ANSWER_TIMEOUT_MIN=25       REAL_SHOTS=../docs/mobile
import { chromium } from "playwright-core";
import { mkdirSync, existsSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { startServer } from "./serve.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = process.env.REAL_SHOTS || join(root, "..", "docs", "mobile");
mkdirSync(shots, { recursive: true });
const profile = process.env.REAL_PROFILE || "/tmp/school-llm-real-ai-profile";
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const FLAGS = (process.env.REAL_FLAGS || "--use-webgpu-adapter=swiftshader --enable-features=Vulkan --disable-gpu-watchdog").split(/\s+/).filter(Boolean);
const ANSWER_MS = (Number(process.env.ANSWER_TIMEOUT_MIN) || 25) * 60_000;
const LOG = process.env.REAL_LOG || join(root, "..", "docs", "mobile", "real-ai-transcript.txt");
writeFileSync(LOG, `Real-model test ${new Date().toISOString()}\nChrome flags: ${FLAGS.join(" ")}\n\n`);
const say = (...a) => { const line = a.join(" "); console.log(line); appendFileSync(LOG, line + "\n"); };

let failures = 0;
const check = (ok, what) => { say(`${ok ? "✔" : "✖"} ${what}`); if (!ok) failures++; };

const server = await startServer(0, "127.0.0.1");
const url = `http://localhost:${server.address().port}/`;
const ctx = await chromium.launchPersistentContext(profile, {
  executablePath: CHROME, headless: process.env.REAL_HEADLESS !== "0",
  args: ["--enable-unsafe-webgpu", "--no-first-run", ...FLAGS],
  viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
});
if (process.env.HF_MIRROR) {
  const { stat } = await import("node:fs/promises");
  let hits = 0;
  await ctx.route(/^https:\/\/huggingface\.co\/mlc-ai\//, async (route) => {
    const file = join(process.env.HF_MIRROR, decodeURIComponent(new URL(route.request().url()).pathname));
    try { await stat(file); const body = await readFile(file); hits++; await route.fulfill({ status: 200, body, headers: { "content-type": file.endsWith(".json") ? "application/json" : "application/octet-stream", "access-control-allow-origin": "*" } }); }
    catch { await route.fulfill({ status: 404, body: "not in mirror" }); }
  });
  say(`(model files come from the local copy ${process.env.HF_MIRROR}, itself downloaded from huggingface.co)`);
}
const page = ctx.pages()[0] || (await ctx.newPage());
page.on("dialog", (d) => d.accept());
page.on("pageerror", (e) => say("  page error:", e.message));
page.on("console", (m) => { const t = m.text(); if (m.type() === "error" && !/dbus|404/.test(t)) say("  console error:", t.slice(0, 200)); });
const shot = (name) => page.screenshot({ path: join(shots, name) });
const tab = (n) => page.click(`.tab[data-tab='${n}']`);
const pill = async () => (await page.textContent("#status")).trim();
const t00 = Date.now();
const mins = () => `${((Date.now() - t00) / 60000).toFixed(1)} min`;

await page.goto(url);
await page.waitForSelector("html[data-ready='1']", { timeout: 60000 });
const gpu = await page.evaluate(async () => { const a = await navigator.gpu?.requestAdapter(); return a ? { f16: a.features.has("shader-f16"), arch: a.info?.architecture || "?", vendor: a.info?.vendor || "?" } : null; });
say("WebGPU adapter:", JSON.stringify(gpu));
if (!gpu) { say("No WebGPU adapter in this Chrome: cannot run the real model."); process.exit(2); }
const cachedAtStart = /Loading AI|ready|downloaded/.test(await pill());
say("Pill at start:", await pill(), cachedAtStart ? "(model already cached from an earlier run)" : "");
await tab("ai");
if (!cachedAtStart) {
  await page.locator(".model button").first().click(); // “Download (280 MB)” (Small & fast)
  say("Clicked Download on the small model (Qwen2.5-0.5B)");
}
// wait for the AI to be ready (retry through the app's own “Try again” button if the download fails, e.g. HTTP 429)
let tries = 0;
for (;;) {
  const st = await pill();
  if (/ready/.test(st)) break;
  if (!/Loading AI/.test(st) && (await page.locator("#aiMsg .err-details").count())) {
    const detail = await page.locator("#aiMsg pre").innerText().catch(() => "");
    say(`  load failed (${detail.slice(0, 120).replace(/\s+/g, " ")}), retry ${++tries} after backoff`);
    if (tries > 6) break;
    await page.waitForTimeout(Math.min(120, 10 * 2 ** tries) * 1000);
    await page.locator("#aiMsg button").click();
  }
  if (Date.now() - t00 > ANSWER_MS) break;
  await page.waitForTimeout(1500);
}
check(/ready/.test(await pill()), `real model downloaded/loaded in this session → pill “${await pill()}” (${mins()})`);
say("Load text:", (await page.textContent("#loadText")).trim());
await shot("17-real-model-ready.png");
if (!/ready/.test(await pill())) { await ctx.close(); server.close(); say("\nNo real model → no real answers."); process.exit(1); }

await tab("lessons");
await page.setInputFiles("#fileInput", [join(root, "..", "examples", "maths-linear-equations.md")]);
await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length >= 1);
await tab("ask");

async function askReal(q, label) {
  const before = await page.locator(".bubble.ai").count();
  const t0 = Date.now();
  await page.fill("#question", q);
  await page.click("#send");
  say(`\n[${label}] USER: ${q}`);
  await page.waitForFunction((n) => { const b = document.querySelectorAll(".bubble.ai")[n]; return b && !b.classList.contains("typing"); }, before, { timeout: ANSWER_MS, polling: 2000 });
  const bubble = page.locator(".bubble.ai").nth(before);
  const text = (await bubble.innerText()).trim();
  say(`[${label}] AI (${((Date.now() - t0) / 1000).toFixed(0)} s):\n${text.replace(/^/gm, "    ")}`);
  return { text, ok: await bubble.locator(".answer-meta").count() === 1 };
}

const q1 = process.env.REAL_Q1 || "Résous 2x + 3 = 11 étape par étape.";
const a1 = await askReal(q1, "1");
check(a1.ok && a1.text.length > 30 && !/⚠️|ModelNotLoaded/.test(a1.text), "real on-device answer received (no error, not the search-only fallback)");
await shot("18-real-answer-1.png");

// What iOS does: the worker dies while the page lives on. (a) emptied-but-alive worker = the real ModelNotLoadedError
say("\n--- simulating iOS: the AI worker loses the model (real engine.unload() inside the live worker) ---");
await page.evaluate(() => window.__app.llm.debugUnloadInPlace());
const rawErr = await page.evaluate(async () => {
  try { const e = window.__app.llm.getSession().engine; await e.chat.completions.create({ messages: [{ role: "user", content: "hi" }], max_tokens: 1 }); return "no error"; }
  catch (e) { return `${e.name}: ${String(e.message).slice(0, 110)}`; }
});
say("A direct request on that engine now fails with:", rawErr);
check(/ModelNotLoaded/.test(rawErr), "reproduced ARI's real error (ModelNotLoadedError) on the real engine");
const q2 = process.env.REAL_Q2 || "Und jetzt 3x - 5 = 10?";
const a2 = await askReal(q2, "2 after model lost");
check(a2.ok && a2.text.length > 30 && !/ModelNotLoaded/.test(a2.text), "next question after the loss: app reloaded the model by itself and gave a real answer (no raw error)");
await shot("19-real-answer-after-model-lost.png");

// (b) the worker thread itself is killed (iOS terminating it): requests would hang forever without the liveness probe
say("\n--- simulating iOS: the AI worker is KILLED (worker.terminate()) ---");
await page.evaluate(() => window.__app.llm.debugKillWorker());
const q3 = process.env.REAL_Q3 || "Explain x + 4 = 9 simply.";
const a3 = await askReal(q3, "3 after worker killed");
check(a3.ok && a3.text.length > 30 && !/ModelNotLoaded|⚠️/.test(a3.text), "next question after the worker was killed: app noticed, reloaded, answered");
await shot("20-real-answer-after-worker-killed.png");
await page.evaluate(() => window.__app.llm.getSession());

say(`\n${failures ? failures + " problem(s)" : "All real-model checks passed"} (${mins()})`);
await ctx.close(); server.close();
process.exit(failures ? 1 : 0);
