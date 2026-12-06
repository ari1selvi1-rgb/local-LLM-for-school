// End-to-end check in headless Chrome with an iPhone-sized screen.
//   npm run smoke                 fallback (no WebGPU) + mock AI + offline + screenshots
//   npm run smoke -- --real-ai    also downloads the real small model (~280 MB) and asks it a question
//                                 using Chrome's software WebGPU (SwiftShader). Slow, but it is the real thing.
// Needs Chrome: set CHROME=/path/to/chrome (default /usr/bin/google-chrome).
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { startServer } from "./serve.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "..", "docs", "mobile");
mkdirSync(shots, { recursive: true });
const fx = (n) => join(root, "tests", "fixtures", n);
const examples = join(root, "..", "examples");
const REAL = process.argv.includes("--real-ai");
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const iPhone = {
  viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1",
};

let failures = 0;
const check = (ok, what) => { console.log(`${ok ? "✔" : "✖"} ${what}`); if (!ok) failures++; };

const server = await startServer(0, "127.0.0.1");
const url = `http://localhost:${server.address().port}/`;

async function newContext(browser, opts = {}) {
  const ctx = await browser.newContext({ ...iPhone, ...opts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => { console.log("  page error:", e.message); failures++; });
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource.*404/.test(m.text())) console.log("  console error:", m.text()); });
  return { ctx, page };
}
const ready = (page) => page.waitForSelector("html[data-ready='1']", { timeout: 30000 });
const tab = (page, name) => page.click(`.tab[data-tab='${name}']`);
const shot = (page, name) => page.screenshot({ path: join(shots, name) });

// ---------- 1. No WebGPU: search-only fallback, imports, OCR, offline ----------
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const { ctx, page } = await newContext(browser);
  await page.goto(url);
  await ready(page);
  check((await page.textContent("#status")).includes("Search only"), "no WebGPU → status says “Search only”");
  check(await page.isVisible("#installTip"), "iPhone in Safari → “Add to Home Screen” tip shown");
  await shot(page, "01-first-open.png");

  await tab(page, "ai");
  check((await page.textContent("#gpuBox")).includes("iOS 26"), "AI tab explains to update to iOS 26");
  await shot(page, "02-no-webgpu.png");

  await tab(page, "lessons");
  await page.fill("#subject", "Sciences");
  await page.setInputFiles("#fileInput", [fx("lesson.pdf"), fx("lesson.docx"), join(examples, "maths-linear-equations.md"), join(examples, "bio-photosynthese-fr.md")]);
  await page.waitForFunction(() => /Added/.test(document.querySelector("#importMsg").textContent), null, { timeout: 60000 });
  const lessonCount = await page.locator("#lessons li .t").count();
  check(lessonCount === 4, `PDF + Word + 2 Markdown imported (${lessonCount} lessons): ${await page.textContent("#importMsg")}`);

  await page.click("#pasteOpen");
  await page.fill("#pasteTitle", "Dativ");
  await page.fill("#pasteText", "# Der Dativ\n\nDer Dativ antwortet auf die Frage „Wem?“. Nach den Präpositionen aus, bei, mit, nach, seit, von, zu steht immer der Dativ.");
  await page.click("#pasteAdd");
  await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length === 5);
  check(true, "pasted notes added");

  await page.selectOption("#ocrLangSel", "fra+eng");
  const t0 = Date.now();
  await page.setInputFiles("#photoInput", fx("notes-photo.png"));
  await page.waitForFunction(() => /Added|❌/.test(document.querySelector("#importMsg").textContent), null, { timeout: 180000 });
  const ocrMsg = await page.textContent("#importMsg");
  check(/Added/.test(ocrMsg), `photo of notes read with on-device OCR in ${((Date.now() - t0) / 1000).toFixed(1)}s: ${ocrMsg}`);
  const ocrText = await page.evaluate(async () => (await import("./js/store.js")).listLessons().then((l) => l.find((x) => x.source === "photo")?.text || ""));
  check(/Pythagore/i.test(ocrText) && /triangle/i.test(ocrText), `OCR text is right: “${ocrText.replace(/\s+/g, " ").slice(0, 80)}…”`);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("#tab-lessons").evaluate((el) => (el.scrollTop = 0));
  await shot(page, "03-lessons.png");

  await tab(page, "ask");
  await page.check("input[name=mode][value=steps]", { force: true });
  await page.fill("#question", "Explique la photosynthèse");
  await page.click("#send");
  await page.waitForSelector(".bubble.ai");
  const fallback = await page.innerHTML(".bubble.ai");
  check(/what your lessons say/.test(fallback) && /<mark>/.test(fallback), "question without AI → matching lesson passages with highlights");
  await shot(page, "04-search-only-answer.png");

  await tab(page, "quiz");
  await page.selectOption("#quizLesson", { label: "maths linear equations" });
  await page.click("#quizOffline");
  await page.waitForSelector(".flash");
  check(await page.isDisabled("#quizAi"), "AI quiz button disabled without AI");
  check((await page.locator(".flash").count()) > 0, "flashcards without AI");
  await page.locator(".flash").first().click();
  await page.waitForTimeout(400);
  await shot(page, "05-flashcards-no-ai.png");

  // offline: service worker must serve the app with the network gone
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await ready(page);
  const controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
  check(controlled, "service worker controls the page");
  await ctx.setOffline(true);
  await page.reload(); await ready(page);
  check((await page.locator("#lessons li .t").count()) === 6, "offline reload works and lessons are still there (IndexedDB)");
  await tab(page, "ask");
  await page.fill("#question", "Was ist der Dativ?");
  await page.click("#send");
  await page.waitForSelector(".bubble.ai");
  check(/Dativ/.test(await page.innerHTML(".bubble.ai")), "search works offline");
  await tab(page, "lessons");
  await page.setInputFiles("#photoInput", fx("notes-photo.png"));
  await page.waitForFunction(() => /Added|❌/.test(document.querySelector("#importMsg").textContent), null, { timeout: 120000 });
  check(/Added/.test(await page.textContent("#importMsg")), "photo OCR also works offline (files kept after first use)");
  await ctx.setOffline(false);
  await browser.close();
}

// ---------- 2. Mock AI (tests the whole AI path without a GPU) + dark mode ----------
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const { page } = await newContext(browser, { colorScheme: "dark" });
  page.on("dialog", (d) => d.accept());
  await page.goto(`${url}?mock-ai&no-sw`);
  await ready(page);
  await tab(page, "ai");
  check((await page.locator(".model").count()) === 2, "two model choices shown (small / better)");
  const sizes = await page.locator(".model .size").allTextContents();
  check(sizes.join("|") === "280 MB download|870 MB download", `download sizes shown: ${sizes.join(", ")}`);
  await shot(page, "06-model-choice-dark.png");
  await page.locator(".model button").first().click();
  await page.waitForFunction(() => /ready/.test(document.querySelector("#status").textContent), null, { timeout: 20000 });
  check(true, "model “download” + start → status “AI ready”");

  await tab(page, "lessons");
  await page.setInputFiles("#fileInput", [join(examples, "maths-linear-equations.md"), join(examples, "bio-photosynthese-fr.md")]);
  await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length === 2);
  await tab(page, "ask");
  await page.check("input[name=mode][value=steps]", { force: true });
  await page.fill("#question", "Solve 2x + 3 = 11 step by step");
  await page.click("#send");
  await page.waitForFunction(() => document.querySelector(".bubble.ai .answer-meta"), null, { timeout: 20000 });
  const html = await page.innerHTML(".bubble.ai");
  check(/class="katex/.test(html), "answer maths drawn with KaTeX");
  check(/class="cite"/.test(html) && /From your lessons/.test(html), "answer has [1] citation + lesson sources");
  await page.click(".bubble.ai .cite");
  await page.waitForTimeout(300);
  await shot(page, "07-ai-answer-dark.png");

  await tab(page, "quiz");
  await page.click("#quizAi");
  await page.waitForSelector(".q .choice");
  await page.locator(".q .choice").nth(1).click();
  check(await page.locator(".choice.right").count() === 1 && await page.locator(".choice.wrong").count() === 1, "AI quiz renders and marks right/wrong");
  await shot(page, "08-ai-quiz-dark.png");
  await browser.close();
}

// ---------- 2b. Phone lifecycle with the mock AI: iOS kills the worker, slow loads, two questions at once ----------
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const { ctx, page } = await newContext(browser);
  page.on("dialog", (d) => d.accept());
  const small16 = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
  // the model is "already downloaded" from an earlier visit: cached on disk, NOT loaded in memory
  await page.addInitScript((id) => { try { localStorage.setItem("mock-ai-downloaded", id); } catch { /* ignore */ } }, small16);
  await page.goto(`${url}?mock-ai&no-sw&mock-load-ms=250&mock-token-ms=8`);
  await page.waitForSelector("html[data-ready='1']");
  check(/Loading AI/.test(await page.textContent("#status")), `cached model + new session → pill says “Loading AI…” not Ready (“${(await page.textContent("#status")).trim()}”)`);
  check((await page.textContent("#verBadge")).trim() === "v0.1.1", `app version shown in the header: ${(await page.textContent("#verBadge")).trim()}`);
  // a question sent while the AI is still loading must wait for it, then be answered
  await tab(page, "lessons");
  await page.setInputFiles("#fileInput", [join(examples, "maths-linear-equations.md")]);
  await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length === 1);
  await tab(page, "ask");
  await page.fill("#question", "Solve 2x + 3 = 11 step by step");
  await page.click("#send");
  await page.waitForFunction(() => document.querySelector(".bubble.ai .answer-meta"), null, { timeout: 20000 });
  check(/Mock answer/.test(await page.innerText(".bubble.ai")), "question sent while loading → answered once the AI is loaded");
  check(/ready/.test(await page.textContent("#status")), "after loading the pill says AI ready");
  const noRaw = async (what) => check(!/ModelNotLoadedError|Model not loaded before/.test(await page.innerText("#chat")), `no raw ModelNotLoadedError text in the chat (${what})`);
  await noRaw("after first answer");

  // iOS kills the worker: engine object is still there, pill must stop saying Ready, the app reloads by itself
  await page.evaluate(() => window.__schoolTest.simulateWorkerCrash());
  await page.waitForFunction(() => !/ready/.test(document.querySelector("#status").textContent), null, { timeout: 5000 });
  check(true, "worker killed → pill leaves “AI ready” at once");
  await page.waitForFunction(() => /ready/.test(document.querySelector("#status").textContent), null, { timeout: 20000 });
  check(true, "…and the app reloads the AI by itself (pill is back to ready)");
  const loadsA = await page.evaluate(() => window.__schoolTest.hooks.loadCount);
  check(loadsA >= 2, `model was loaded again after the crash (${loadsA} loads in this session)`);

  // worker dies right before a request (engine claims to be loaded): reload + retry once, answer arrives
  await page.evaluate(() => window.__schoolTest.configureLlm({ failNext: 1 }));
  await page.fill("#question", "Explique 2x + 3 = 11");
  await page.click("#send");
  await page.waitForFunction(() => document.querySelectorAll(".bubble.ai .answer-meta").length === 2, null, { timeout: 20000 });
  check(/Mock answer/.test(await page.locator(".bubble.ai").nth(1).innerText()), "ModelNotLoadedError on the request → silently reloaded and retried, real answer shown");
  await noRaw("after retry");

  // freeze / back from background longer than 3 s → suspect → reload
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  await page.waitForTimeout(3200);
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
  await page.waitForFunction(() => /Loading AI/.test(document.querySelector("#status").textContent), null, { timeout: 4000, polling: 50 }).catch(async (e) => {
    console.log("  debug:", JSON.stringify(await page.evaluate(() => ({ pill: document.querySelector("#status").textContent, hidden: document.hidden, ar: window.__app.state.autoReloads, sess: (({ loaded, loading, suspect }) => ({ loaded, loading, suspect }))(window.__schoolTest.getSession()) }))));
    throw e;
  });
  await page.waitForFunction(() => /ready/.test(document.querySelector("#status").textContent), null, { timeout: 20000 });
  check(true, "app returns after >3 s in the background → shows Loading AI, then ready again");

  // two failures in a row: friendly message in the question's language, raw text only behind Details, retry works
  await page.evaluate(() => window.__schoolTest.configureLlm({ failNext: 2 }));
  await page.fill("#question", "Explique-moi la photosynthèse simplement");
  await page.click("#send");
  await page.waitForSelector(".retry", { timeout: 20000 });
  const errBubble = page.locator(".bubble.ai").last();
  const mainText = await errBubble.locator("p").first().innerText();
  check(/L'IA s'est arrêtée/.test(mainText) && !/ModelNotLoaded/.test(mainText), `friendly French error: “${mainText.slice(0, 70)}…”`);
  check(!(await errBubble.locator("pre").isVisible()), "technical details are hidden by default");
  await errBubble.locator("summary").click();
  check(/ModelNotLoadedError/.test(await errBubble.locator("pre").innerText()), "Details toggle shows the technical error");
  await shot(page, "13-friendly-error-fr.png");
  await errBubble.locator(".retry").click();
  await page.waitForFunction(() => document.querySelectorAll(".bubble.ai .answer-meta").length === 3, null, { timeout: 20000 });
  check(true, "Retry button → answered");
  await page.waitForSelector("#stop", { state: "hidden" });
  await page.locator(".err-details").evaluateAll((els) => els.forEach((e) => (e.open = false)));

  // second message while the first is still being answered: it waits, then is answered, in order
  await page.evaluate(() => window.__schoolTest.configureLlm({ failNext: 0, slowMs: 60 }));
  await page.fill("#question", "First question about equations");
  await page.click("#send");
  await page.waitForSelector("#stop:not(.hidden)");
  await page.fill("#question", "Second question about equations");
  await page.click("#send");
  check(await page.locator(".bubble.note").count() === 1, "second message while the first is pending → shown as waiting");
  await shot(page, "14-two-questions-queued.png");
  await page.waitForFunction(() => document.querySelectorAll(".bubble.ai .answer-meta").length === 5, null, { timeout: 30000 });
  const answers = await page.locator(".bubble.ai").allInnerTexts();
  check(/First question/.test(answers.at(-2)) && /Second question/.test(answers.at(-1)), `both answered, in order${/First question/.test(answers.at(-2)) && /Second question/.test(answers.at(-1)) ? "" : " " + JSON.stringify(answers.map((a) => a.slice(0, 90)))}`);
  check(await page.locator(".bubble.note").count() === 0, "waiting note removed");
  await noRaw("end of lifecycle test");
  await ctx.close();
  await browser.close();
}

// ---------- 2c. An installed OLD client (5f36231, v0.1.0) updates itself to this release ----------
{
  const oldDir = process.env.OLD_BUILD_DIR;
  if (!oldDir) console.log("• old-client update test skipped (set OLD_BUILD_DIR to an extracted old build; see README)");
  else {
    const { createServer } = await import("node:http");
    const { readFile, stat } = await import("node:fs/promises");
    const { extname } = await import("node:path");
    const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".webmanifest": "application/manifest+json", ".png": "image/png", ".wasm": "application/wasm", ".woff2": "font/woff2", ".gz": "application/gzip" };
    let dir = oldDir;
    const srv = createServer(async (req, res) => {
      try {
        let f = join(dir, decodeURIComponent(new URL(req.url, "http://x").pathname));
        if ((await stat(f).catch(() => null))?.isDirectory()) f = join(f, "index.html");
        res.writeHead(200, { "Content-Type": TYPES[extname(f)] || "application/octet-stream", "Cache-Control": "max-age=600" }).end(await readFile(f));
      } catch { res.writeHead(404).end("nf"); }
    });
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    const base2 = `http://localhost:${srv.address().port}/`;
    const browser = await chromium.launch({ executablePath: CHROME });
    const { ctx, page } = await newContext(browser);
    await page.goto(base2);
    await page.waitForSelector("html[data-ready='1']");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload(); await page.waitForSelector("html[data-ready='1']");
    check(await page.evaluate(() => !!navigator.serviceWorker.controller), "OLD build installed and controlling the page");
    await tab(page, "ai");
    const oldVer = (await page.textContent("#version").catch(() => "")) || "";
    check(oldVer.trim() === "0.1.0" && !(await page.$("#verBadge")), `old client shows version ${oldVer.trim()} and has no header badge`);
    await tab(page, "lessons");
    await page.setInputFiles("#fileInput", [join(examples, "maths-linear-equations.md")]);
    await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length === 1);
    await shot(page, "15-old-client-v0.1.0.png");
    dir = root; // "publish" the new release
    // ARI simply opens the installed app again: the old page loads from its cache, then must replace itself
    await page.reload();
    await page.waitForFunction(() => document.querySelector("#verBadge")?.textContent.trim() === "v0.1.1", null, { timeout: 30000 });
    check(true, "after just opening the old app once with internet, it shows v0.1.1 (SW installed, took over and reloaded the page)");
    await page.waitForSelector("html[data-ready='1']");
    check((await page.locator("#lessons li .t").count()) === 1, "lessons survived the update (IndexedDB)");
    const caches2 = await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith("school-llm-app-")));
    check(caches2.length === 1, `old offline cache deleted, only the new one remains: ${caches2.join(", ")}`);
    await shot(page, "16-updated-to-v0.1.1.png");
    await ctx.close(); await browser.close(); srv.close();
  }
}

// ---------- 3. Real model with software WebGPU (optional, slow) ----------
if (REAL) {
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--enable-unsafe-webgpu", "--use-webgpu-adapter=swiftshader", "--enable-features=Vulkan"] });
  const { page } = await newContext(browser);
  page.on("dialog", (d) => d.accept());
  await page.goto(url);
  await ready(page);
  await tab(page, "ai");
  check((await page.textContent("#gpuBox")).includes("can run the AI"), "WebGPU found (software adapter)");
  const t0 = Date.now();
  await page.locator(".model button").first().click();
  await page.waitForFunction(() => /loading/.test(document.querySelector("#status").textContent), null, { timeout: 30000 });
  let last = "";
  while (true) {
    const s = await page.textContent("#status");
    const lt = await page.textContent("#loadText");
    if (lt !== last && Math.random() < 0.1) { console.log("  ", lt); last = lt; }
    if (!/loading/.test(s)) break;
    if (Date.now() - t0 > 20 * 60 * 1000) break;
    await page.waitForTimeout(2000);
  }
  const loadText = await page.textContent("#loadText");
  check(/ready/.test(await page.textContent("#status")), `real model downloaded + started in ${((Date.now() - t0) / 1000).toFixed(0)}s: ${loadText}`);
  await shot(page, "09-real-model-ready.png");
  await tab(page, "lessons");
  await page.setInputFiles("#fileInput", [join(examples, "maths-linear-equations.md")]);
  await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length >= 1);
  await tab(page, "ask");
  await page.fill("#question", "Résous 2x + 3 = 11");
  const t1 = Date.now();
  await page.click("#send");
  await page.waitForFunction(() => document.querySelector(".bubble.ai .answer-meta"), null, { timeout: 15 * 60 * 1000 });
  const answer = await page.innerText(".bubble.ai");
  console.log("  real answer:", answer.replace(/\s+/g, " ").slice(0, 400));
  check(/On-device AI/.test(answer) && !/could not start|⚠️/.test(answer), `real on-device answer in ${((Date.now() - t1) / 1000).toFixed(0)}s`);
  await shot(page, "10-real-model-answer.png");
  // second load must come from the cache (no download)
  await page.reload(); await ready(page);
  check(/ready|loading/i.test(await page.textContent("#status")), "after reload the model is found in the cache and starts by itself");
  await browser.close();
}

server.close();
console.log(failures ? `\n${failures} problem(s)` : "\nAll smoke checks passed");
process.exit(failures ? 1 : 0);
