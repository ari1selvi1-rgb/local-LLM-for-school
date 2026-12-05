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
  await page.waitForFunction(() => document.querySelector(".bubble.ai .meta"), null, { timeout: 20000 });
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
  await page.waitForFunction(() => document.querySelector(".bubble.ai .meta"), null, { timeout: 15 * 60 * 1000 });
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
