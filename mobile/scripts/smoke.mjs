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
  const dialogs = [];
  page.on("dialog", (d) => dialogs.push(d.message()));
  await page.locator(".model button").first().click();
  await page.waitForFunction(() => /ready/.test(document.querySelector("#status").textContent), null, { timeout: 20000 });
  check(true, "model “download” + start → status “AI ready”");
  check(!dialogs.some((m) => /15 Pro/.test(m)), "no memory warning for the small model");

  await tab(page, "lessons");
  await page.setInputFiles("#fileInput", [join(examples, "maths-linear-equations.md"), join(examples, "bio-photosynthese-fr.md")]);
  await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length === 2);
  await tab(page, "ask");
  await page.check("input[name=mode][value=steps]", { force: true });
  await page.fill("#question", "Solve 2x + 3 = 11 step by step");
  await page.click("#send");
  await page.waitForFunction(() => document.querySelector(".bubble.ai .answer-meta"), null, { timeout: 20000 });
  const mathHtml = await page.innerHTML(".bubble.ai");
  const mathTex = (await page.innerText(".bubble.ai")).replace(/\s+/g, " ");
  check(/class="katex/.test(mathHtml) && /Checked by the app/.test(mathTex) && /x ?= ?4/.test(mathTex.replace(/\s+/g, "")), `equation solved by the app's calculator (KaTeX, x = 4), no AI needed: ${mathTex.slice(0, 160)}`);
  await page.fill("#question", "Explique la photosynthèse");
  await page.click("#send");
  await page.waitForFunction(() => document.querySelectorAll(".bubble.ai .answer-meta").length === 2, null, { timeout: 20000 });
  const html = await page.locator(".bubble.ai").nth(1).innerHTML();
  check(/class="katex/.test(html), "AI answer maths drawn with KaTeX");
  check(/class="cite"/.test(html) && /From your lessons/.test(html), "answer has [1] citation + lesson sources");
  await page.locator(".bubble.ai .cite").first().click();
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
  await page.waitForTimeout(1200);
  check(/AI downloaded/.test(await page.textContent("#status")), `cached model + new session → pill says “AI downloaded”, not Ready (“${(await page.textContent("#status")).trim()}”)`);
  check(await page.evaluate(() => window.__schoolTest.hooks.loadCount) === 0, "the AI is NOT loaded at startup (no crash loop if iOS kills it)");
  check(/^v0\.2\.0 · [0-9a-f]{6}/.test((await page.textContent("#verBadge")).trim()), `app version + build shown in the header: ${(await page.textContent("#verBadge")).trim()}`);
  // a question sent while the AI is still loading must wait for it, then be answered
  await tab(page, "lessons");
  await page.setInputFiles("#fileInput", [join(examples, "maths-linear-equations.md")]);
  await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length === 1);
  await tab(page, "ask");
  await page.fill("#question", "Explain the golden rule of equations");
  await page.click("#send");
  await page.waitForFunction(() => /Loading AI/.test(document.querySelector("#status").textContent), null, { timeout: 4000, polling: 20 });
  check(true, "sending a question starts the AI (pill: Loading AI…)");
  await page.waitForFunction(() => document.querySelector(".bubble.ai .answer-meta"), null, { timeout: 20000 });
  check(/Mock answer/.test(await page.innerText(".bubble.ai")), "question sent while loading → answered once the AI is loaded");
  check(/ready/.test(await page.textContent("#status")), "after loading the pill says AI ready");
  const noRaw = async (what) => check(!/ModelNotLoadedError|Model not loaded before/.test(await page.innerText("#chat")), `no raw ModelNotLoadedError text in the chat (${what})`);
  await noRaw("after first answer");

  // iOS kills the worker: engine object is still there, pill must stop saying Ready; NO automatic reload (memory spike)
  const loads0 = await page.evaluate(() => window.__schoolTest.hooks.loadCount);
  await page.evaluate(() => window.__schoolTest.simulateWorkerCrash());
  await page.waitForFunction(() => !/ready/.test(document.querySelector("#status").textContent), null, { timeout: 5000 });
  check(true, "worker killed → pill leaves “AI ready” at once");
  await page.waitForTimeout(1500);
  check(await page.evaluate(() => window.__schoolTest.hooks.loadCount) === loads0, "…and the AI is not reloaded by itself (it waits for the next question)");

  // worker dies right before a request (engine claims to be loaded): reload + retry once, answer arrives
  await page.evaluate(() => window.__schoolTest.configureLlm({ failNext: 1 }));
  await page.fill("#question", "Explique la règle d'or des équations");
  await page.click("#send");
  await page.waitForFunction(() => document.querySelectorAll(".bubble.ai .answer-meta").length === 2, null, { timeout: 20000 });
  check(/Mock answer/.test(await page.locator(".bubble.ai").nth(1).innerText()), "ModelNotLoadedError on the request → silently reloaded and retried, real answer shown");
  await noRaw("after retry");

  // freeze / back from background longer than 3 s → suspect → reload
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  await page.waitForTimeout(3200);
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
  await page.waitForTimeout(800);
  check(!/ready|Loading/.test(await page.textContent("#status")), `app returns after >3 s in the background → not “Ready” any more, and nothing loads by itself (“${(await page.textContent("#status")).trim()}”)`);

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
  check(/ready/.test(await page.textContent("#status")), "after the background trip, the next question reloaded the AI and it answered");
  const answers = await page.locator(".bubble.ai").allInnerTexts();
  check(/First question/.test(answers.at(-2)) && /Second question/.test(answers.at(-1)), `both answered, in order${/First question/.test(answers.at(-2)) && /Second question/.test(answers.at(-1)) ? "" : " " + JSON.stringify(answers.map((a) => a.slice(0, 90)))}`);
  check(await page.locator(".bubble.note").count() === 0, "waiting note removed");
  await noRaw("end of lifecycle test");
  await ctx.close();
  await browser.close();
}

// ---------- 2d. v0.2: ARI's maths question, the repeat bug, safe mode, rescue page ----------
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const { ctx, page } = await newContext(browser, { locale: "fr-CH" });
  page.on("dialog", (d) => d.accept());
  const small16 = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
  await page.addInitScript((id) => { try { if (!localStorage.getItem("mock-ai-downloaded")) localStorage.setItem("mock-ai-downloaded", id); } catch { /* ignore */ } }, small16);
  await page.goto(`${url}?mock-ai&no-sw&mock-token-ms=4&mock-load-ms=20`);
  await ready(page);
  await page.check("input[name=mode][value=steps]", { force: true });
  const ask = async (q, n) => {
    await page.fill("#question", q);
    await page.click("#send");
    await page.waitForFunction((k) => document.querySelectorAll(".bubble.ai .answer-meta").length >= k, n, { timeout: 20000 });
    return page.locator(".bubble.ai").nth(n - 1);
  };
  const tex = async (b) => (await b.innerText()).replace(/[−–]/g, "-").replace(/\s+/g, "");
  const b1 = await ask("Du coup si j'ai (5-3)^2 c'est égale à quoi en utilisant les identités remarquables?", 1);
  const t1 = await tex(b1);
  check(/\(a-b\)2=a2-2ab\+b2/.test(t1) && /=25-30\+9=4/.test(t1), `(5-3)^2 → identity (a−b)², 25 − 30 + 9 = 4, checked by the app${/=25-30\+9=4/.test(t1) ? "" : " " + t1}`);
  check(/Calcul vérifié par l'app/.test(await b1.innerText()), "answer says it was checked by the app, in French");
  check(await page.evaluate(() => window.__schoolTest.hooks.loadCount) === 0, "maths answer needs no AI (instant, nothing loaded)");
  await shot(page, "18-maths-identite-remarquable.png");
  const b2 = await ask("J'ai demandé à mon prof de math et il m'a dit que c'était égal à 25-30+9", 2);
  const t2x = await tex(b2);
  check(/même résultat/.test(await b2.innerText()) && /25-30\+9=4/.test(t2x), `follow-up “my teacher says 25-30+9” → 4, same as (5-3)^2 (not the same text again)${/25-30\+9=4/.test(t2x) ? "" : " " + t2x + " " + (await b2.innerText()).slice(0, 200)}`);
  check((await b1.innerText()) !== (await b2.innerText()), "the second answer is different from the first");
  await shot(page, "19-maths-follow-up.png");
  // AI explanation of verified maths (mock); a contradicting explanation is hidden
  await b1.locator("button.explain").click();
  await page.waitForFunction(() => document.querySelector(".ai-explain h4, .ai-explain .warn"), null, { timeout: 20000 });
  check(/Explication de l'IA/.test(await b1.innerText()), "“Explique-moi la méthode (IA)” → short AI explanation under the verified steps");
  const sys = await page.evaluate(() => window.__lastMessages[0].content);
  check(/CALCUL VÉRIFIÉ/.test(sys) && /25 - 30 \+ 9 = 4/.test(sys), "the AI is given the verified result and told not to change it");
  await page.evaluate(() => window.__schoolTest.configureLlm({ mathWrong: true }));
  await b2.locator("button.explain").click();
  await page.waitForFunction(() => document.querySelectorAll(".ai-explain").length === 2 && /trompée/.test(document.querySelectorAll(".ai-explain")[1].textContent), null, { timeout: 20000 });
  check(true, "an AI explanation that contradicts the verified maths is hidden (“L'IA s'est trompée…”)");
  await page.evaluate(() => window.__schoolTest.configureLlm({ mathWrong: false }));
  await shot(page, "20-maths-ai-explanation.png");

  // The big model shows a memory warning before it is used
  const dialogs = [];
  page.on("dialog", (d) => { dialogs.push(d.message()); d.dismiss().catch(() => {}); });
  await tab(page, "ai");
  await page.locator(".model button").nth(1).click();
  await page.waitForTimeout(300);
  check(dialogs.some((m) => /iPhone 15 Pro/.test(m)), `smarter model → memory warning first: “${(dialogs[0] || "").slice(0, 80)}…”`);
  check(!/Loading/.test(await page.textContent("#status")), "…and saying no keeps the small model (nothing loads)");
  await tab(page, "ask");
  await shot(page, "22-model-choice.png");

  // The repeat bug: a model that copies its previous answer word for word (what the real 0.5B did)
  await page.evaluate(() => window.__schoolTest.configureLlm({ parrot: true }));
  const n0 = await page.locator(".bubble.ai .answer-meta").count();
  const r1 = await ask("Explique la règle d'or des équations", n0 + 1);
  const smallReq = await page.evaluate(() => window.__lastRequest);
  check(!smallReq.messages.some((m) => m.role === "assistant"), "small model: earlier answers are not sent (nothing to copy), earlier questions are");
  check(smallReq.messages.at(-1).content === "Explique la règle d'or des équations", "the latest question is the last message sent");
  check(smallReq.frequency_penalty > 0 && smallReq.temperature >= 0.5, `sampling with repetition penalties (temperature ${smallReq.temperature}, frequency ${smallReq.frequency_penalty})`);
  await page.evaluate(() => { window.__app.state.modelKey = "better"; window.__app.state.downloaded["Qwen2.5-1.5B-Instruct-q4f16_1-MLC"] = true; });
  const r2 = await ask("Et pourquoi on fait la même chose des deux côtés ?", n0 + 2);
  const t2 = await r2.innerText();
  const first = await r1.innerText();
  check(t2.split("On-device AI")[0].trim() !== first.split("On-device AI")[0].trim(), "bigger model copied its previous answer → detected, asked again, a different answer is shown");
  check(/🔁/.test(t2), "the retried answer is marked 🔁");
  const reqs = await page.evaluate(() => window.__schoolTest.hooks.requests.slice(-2).map((r) => ({ t: r.temperature, a: r.messages.some((m) => m.role === "assistant") })));
  check(reqs[0].a && !reqs[1].a && reqs[1].t > reqs[0].t, `retry without earlier answers and with more variety: ${JSON.stringify(reqs)}`);
  await page.evaluate(() => { window.__schoolTest.configureLlm({ parrot: false }); window.__app.state.modelKey = "small"; });
  await shot(page, "21-no-repeat.png");


  // iOS killed the app while the big model was loading: next open = safe mode, small model, nothing loaded
  // (a real iOS kill fires no pagehide, so the note is written after the app's own pagehide handler)
  await page.evaluate(() => addEventListener("pagehide", () => localStorage.setItem("school-ai-busy", JSON.stringify({ id: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC", phase: "load", t: Date.now() }))));
  await page.reload();
  await ready(page);
  await tab(page, "ask");
  check(await page.isVisible("#safeBox"), "crash note found → safe mode box shown");
  check(/petit modèle/.test(await page.innerText("#safeBox")), `safe mode text in French: “${(await page.innerText("#safeBox")).replace(/\s+/g, " ").slice(0, 90)}…”`);
  check(await page.evaluate(() => window.__app.state.modelKey) === "small" && await page.evaluate(() => window.__schoolTest.hooks.loadCount) === 0, "safe mode: back to the small model, nothing loaded");
  check(await page.evaluate(() => localStorage.getItem("school-ai-busy")) === null, "crash note cleared (safe mode shows once, no loop)");
  await shot(page, "23-safe-mode.png");
  await page.click("#safeRetry");
  await page.waitForFunction(() => /ready/.test(document.querySelector("#status").textContent), null, { timeout: 20000 });
  check(true, "“Try again with the small model” → AI ready");

  // Rescue page
  await page.goto(`${url}?safe=1`);
  await page.waitForSelector("body[data-done='1']", { timeout: 20000 });
  check(/safe\.html$/.test(page.url()), "?safe=1 → rescue page, which starts no AI");
  check(/page de secours/.test(await page.innerText("h1")), "rescue page in French");
  await shot(page, "24-rescue-page.png");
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
    const oldVer = await page.evaluate(() => (document.querySelector("#verBadge") || document.querySelector("#version"))?.textContent || "");
    check(/0\.1\./.test(oldVer), `old client shows version ${oldVer.trim()}`);
    await tab(page, "lessons");
    await page.setInputFiles("#fileInput", [join(examples, "maths-linear-equations.md")]);
    await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length === 1);
    await shot(page, "15-old-client-v0.1.0.png");
    dir = root; // "publish" the new release
    // ARI simply opens the installed app again: the old page loads from its cache, then must replace itself
    await page.reload();
    await page.waitForFunction(() => /^v0\.2\.0/.test(document.querySelector("#verBadge")?.textContent.trim() || ""), null, { timeout: 30000 });
    check(true, `after just opening the old app once with internet, it shows ${(await page.textContent("#verBadge")).trim()} (SW installed, took over and reloaded the page)`);
    await page.waitForTimeout(2500);
    check(/^v0\.2\.0/.test((await page.textContent("#verBadge")).trim()), "…and it stays there (no reload loop)");
    await page.waitForSelector("html[data-ready='1']");
    check((await page.locator("#lessons li .t").count()) === 1, "lessons survived the update (IndexedDB)");
    const caches2 = await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith("school-llm-app-")));
    check(caches2.length === 1, `old offline cache deleted, only the new one remains: ${caches2.join(", ")}`);
    await shot(page, "16-updated-to-v0.2.0.png");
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
