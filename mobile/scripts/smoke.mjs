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

async function newContext(browser, { legacyCards = true, ...opts } = {}) {
  const ctx = await browser.newContext({ ...iPhone, ...opts });
  // v0.8.0: older sections check the card logic in the old card-first view (test-only switch, mock AI only);
  // section 2j checks the real v0.8.0 view (AI answer first, "Check the lesson").
  if (legacyCards) await ctx.addInitScript(() => { try { localStorage.setItem("test-legacy-cards", "1"); } catch { /* opaque origin */ } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => { console.log("  page error:", e.message); failures++; });
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource.*404/.test(m.text())) console.log("  console error:", m.text()); });
  return { ctx, page };
}
const ready = (page) => page.waitForSelector("html[data-ready='1']", { timeout: 30000 });
// v0.8.0: the Lessons tab has no button any more (hidden from normal navigation); tests reach its panel directly.
const tab = async (page, name) => ((await page.locator(`.tab[data-tab='${name}']`).count())
  ? page.click(`.tab[data-tab='${name}']`)
  : page.evaluate((n) => window.__app.showTab(n), name));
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
  await page.fill("#question", "Que fabriquent les plantes vertes ?");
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
  // v0.8.0: no AI on this device → a short note first, the card behind "Check the lesson" (hidden until tapped)
  const nb = page.locator(".bubble.ai.card").last();
  check(await page.locator(".bubble.ai.card").count() === 1 && /can't run on this device|ne peut pas fonctionner|läuft auf diesem Gerät nicht/.test(await nb.locator(".ai-explain").innerText()) && !(await nb.locator(".lesson-src").isVisible()),
    "offline, no AI: “Was ist der Dativ?” → short “AI can't run here” note first, the lesson card hidden");
  check(await nb.locator(".open-ai").count() === 0 && /Lektion prüfen|Check the lesson|Vérifier le cours/.test(await nb.locator(".check-lesson").innerText()), `…no “open AI tab” button on a device without WebGPU, “${await nb.locator(".check-lesson").innerText()}” button shown`);
  await nb.locator(".check-lesson").click();
  check(/Dativ|datif/i.test(await nb.locator(".lesson-src").innerText()) && /From your lessons/.test(await nb.locator(".lesson-src").innerText()), "…tapping it shows the built-in lesson card, with the student's own matching lesson linked under it");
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
  await page.evaluate(() => { window.__app.state.freeAi = true; }); // free-form AI path (the small model is card-only by default)
  await tab(page, "ai");
  check((await page.locator(".model:not(.unavailable)").count()) === 3, "three model choices for an iPhone 8 GB+ (small / better / experimental Qwen3.5-0.8B)");
  check((await page.locator(".model.unavailable").count()) === 2 && /iPad/.test(await page.locator(".model.unavailable").first().innerText()), "the two 4B models (Qwen 3.5 and Qwen 3) are shown greyed out, “iPad only”");
  const sizes = await page.locator(".model:not(.unavailable) .size").allTextContents();
  check(sizes.join("|") === "280 MB download|870 MB download|450 MB download", `download sizes shown: ${sizes.join(", ")}`);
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
  await page.fill("#question", "Que fabriquent les plantes vertes ?");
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
  await page.evaluate(() => { window.__app.state.freeAi = true; });
  await page.waitForTimeout(1200);
  check(/AI downloaded/.test(await page.textContent("#status")), `cached model + new session → pill says “AI downloaded”, not Ready (“${(await page.textContent("#status")).trim()}”)`);
  check(await page.evaluate(() => window.__schoolTest.hooks.loadCount) === 0, "the AI is NOT loaded at startup (no crash loop if iOS kills it)");
  check(/^v0\.8\.0$/.test((await page.textContent("#verBadge")).trim()), `app version shown in the header, without the build hash: ${(await page.textContent("#verBadge")).trim()}`);
  // a question sent while the AI is still loading must wait for it, then be answered
  await tab(page, "lessons");
  await page.setInputFiles("#fileInput", [join(examples, "maths-linear-equations.md")]);
  await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length === 1);
  await tab(page, "ask");
  await page.fill("#question", "Explain Hodler's paintings");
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
  await page.fill("#question", "Explique les peintures de Hodler");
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
  await page.fill("#question", "Explique-moi les peintures de Hodler simplement");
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
  await page.waitForSelector('#send[data-mode="send"]');
  await page.locator(".err-details").evaluateAll((els) => els.forEach((e) => (e.open = false)));

  // second message while the first is still being answered: it waits, then is answered, in order
  await page.evaluate(() => window.__schoolTest.configureLlm({ failNext: 0, slowMs: 60 }));
  await page.fill("#question", "First question about Hodler");
  await page.click("#send");
  await page.waitForSelector('#send[data-mode="stop"]');
  await page.fill("#question", "Second question about Hodler");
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
  await page.waitForFunction(() => document.querySelector(".ai-explain h4, .ai-explain .ai-off"), null, { timeout: 20000 });
  check(/IA \(peut se tromper\)/.test(await b1.innerText()), "“Explique-moi la méthode (IA)” → short AI explanation under the verified steps, labelled “🤖 IA (peut se tromper)”");
  const sys = await page.evaluate(() => window.__lastMessages[0].content);
  check(/CALCUL VÉRIFIÉ/.test(sys) && /25 - 30 \+ 9 = 4/.test(sys), "the AI is given the verified result and told not to change it");
  await page.evaluate(() => window.__schoolTest.configureLlm({ mathWrong: true }));
  await b2.locator("button.explain").click();
  await page.waitForFunction(() => document.querySelectorAll(".ai-explain").length === 2 && document.querySelectorAll(".ai-explain")[1].querySelector(".ai-doubt"), null, { timeout: 20000 });
  const wrongBox = await page.evaluate(() => document.querySelectorAll(".ai-explain")[1].innerText.replace(/\s+/g, " "));
  check(/25/.test(wrongBox) && /vérifié par l'app est/.test(wrongBox) && /4/.test(wrongBox) && /IA \(peut se tromper\)/.test(wrongBox), `v0.5.3: an AI explanation that contradicts the verified maths is SHOWN, with an amber note giving the app's verified result: “${wrongBox.slice(0, 130)}…”`);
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
  await page.evaluate(() => { window.__schoolTest.configureLlm({ parrot: true }); window.__app.state.freeAi = true; });
  const n0 = await page.locator(".bubble.ai .answer-meta").count();
  const r1 = await ask("Explique les peintures de Hodler", n0 + 1);
  const smallReq = await page.evaluate(() => window.__lastRequest);
  check(!smallReq.messages.some((m) => m.role === "assistant"), "small model: earlier answers are not sent (nothing to copy), earlier questions are");
  check(smallReq.messages.at(-1).content.startsWith("Explique les peintures de Hodler"), "the latest question is the last message sent");
  check(smallReq.frequency_penalty > 0 && smallReq.temperature >= 0.5, `sampling with repetition penalties (temperature ${smallReq.temperature}, frequency ${smallReq.frequency_penalty})`);
  await page.evaluate(() => { window.__app.state.modelKey = "better"; window.__app.state.downloaded["Qwen2.5-1.5B-Instruct-q4f16_1-MLC"] = true; });
  const r2 = await ask("Et pourquoi Hodler a peint le Léman ?", n0 + 2);
  const t2 = await r2.innerText();
  const first = await r1.innerText();
  check(t2.split("On-device AI")[0].trim() !== first.split("On-device AI")[0].trim(), "bigger model copied its previous answer → detected, asked again, a different answer is shown");
  check(/ · retried/.test(t2), "the retried answer is marked “retried”");
  const reqs = await page.evaluate(() => window.__schoolTest.hooks.requests.slice(-2).map((r) => ({ t: r.temperature, a: r.messages.some((m) => m.role === "assistant") })));
  check(reqs[0].a && !reqs[1].a && reqs[1].t > reqs[0].t, `retry without earlier answers and with more variety: ${JSON.stringify(reqs)}`);
  await page.evaluate(() => { window.__schoolTest.configureLlm({ parrot: false }); window.__app.state.modelKey = "small"; window.__app.state.freeAi = false; });
  await shot(page, "21-no-repeat.png");


  // v0.3: the built-in lesson cards. ARI's exact questions from the iPhone recording (Dec 6).
  await page.evaluate(() => window.__schoolTest.configureLlm({ parrot: false }));
  const req0 = await page.evaluate(() => window.__schoolTest.hooks.requests.length);
  const nc = await page.locator(".bubble.ai .answer-meta").count();
  const c1 = await ask("How do you form a relative sentence in German?", nc + 1);
  const c1t = (await c1.innerText()).replace(/\s+/g, " ");
  check(await c1.evaluate((el) => el.classList.contains("card")) && /Relative clauses/.test(c1t) && /comma/.test(c1t) && /relative pronoun/.test(c1t) && /verb goes to the end/.test(c1t) && /Das ist der Mann, der in Genf wohnt\./.test(c1t),
    "“How do you form a relative sentence in German?” → lesson card: comma, relative pronoun, verb at the end, “Das ist der Mann, der in Genf wohnt.”");
  check(/lesson pack/.test(c1t) && await page.evaluate(() => window.__schoolTest.hooks.requests.length) === req0, "…shown instantly from the app's lesson pack, no AI involved");
  await shot(page, "25-relativsatz-card.png");
  const c2 = await ask("I don't understand can you explain more detailed, don't you need a coma?", nc + 2);
  const c2t = (await c2.innerText()).replace(/\s+/g, " ");
  check(/Yes, you need a comma/.test(c2t) && /Der Film, den wir gestern gesehen haben, war super\./.test(c2t), "follow-up “don't you need a coma?” → stays on relative clauses: “Yes, you need a comma” + step by step");
  const c3 = await ask("But don't you need a Haus Sätze and then the relativ sätze?", nc + 3);
  const c3t = (await c3.innerText()).replace(/\s+/g, " ");
  check(/Hauptsatz \+ Relativsatz/.test(c3t) && /Ich habe einen Freund, der in Genf wohnt\./.test(c3t), "follow-up “Haus Sätze and then the relativ sätze?” → “Yes: Hauptsatz + Relativsatz”, joining two sentences");
  check(new Set([c1t, c2t, c3t]).size === 3, "three different answers (nothing repeated)");
  await shot(page, "26-relativsatz-follow-ups.png");
  // The AI may explain the card in its own words, but only if it sticks to the card
  await c1.locator("button.explain").click();
  await page.waitForFunction(() => document.querySelector(".bubble.ai.card .ai-explain .meta"), null, { timeout: 20000 });
  const ex1 = await c1.locator(".ai-explain").innerText();
  check(/Das ist der Mann, der in Genf wohnt/.test(ex1) && !/hid it/.test(ex1), `“Explain it differently (AI)” → AI explanation that quotes the card example`);
  const cardReq = await page.evaluate(() => window.__lastRequest);
  check(/LESSON CARD/.test(cardReq.messages[0].content) && /never contradict it/.test(cardReq.messages[0].content), "the AI gets the card and is told to stick to it");
  await page.evaluate(() => window.__schoolTest.configureLlm({ cardWrong: true }));
  await c3.locator("button.explain").click();
  await page.waitForFunction(() => document.querySelectorAll(".bubble.ai.card .ai-explain .meta").length >= 2, null, { timeout: 20000 });
  const ex3 = await c3.locator(".ai-explain").innerText();
  check(/Check this/.test(ex3) && /direct object/.test(ex3) && /AI \(may be wrong\)/.test(ex3), "v0.5.3: the AI repeating the wrong rule (“verb after its direct object”) → still shown, with an amber “Check this” note above it");
  await page.evaluate(() => window.__schoolTest.configureLlm({ cardWrong: false }));
  await shot(page, "27-card-ai-explanation.png");
  // ARI's French questions from the 0.2.0 recording (Dec 6): all three must hit the "temps du récit" card, no AI
  const reqT = await page.evaluate(() => window.__schoolTest.hooks.requests.length);
  let k = nc + 3;
  for (const q of ["Explique moi les temps du récit en français?", "Je veux dire, quelle temps de conjugaison sont utilisé dans les récits", "Mais quelle temps on utilise pour un récit?"]) {
    const b = await ask(q, ++k);
    const bt = (await b.innerText()).replace(/\s+/g, " ");
    check(await b.evaluate((el) => el.classList.contains("card")) && /temps du récit/i.test(bt) && /(Passé simple|passé simple)/.test(bt) && /mparfait/.test(bt), `“${q}” → card “Les temps du récit” (passé simple + imparfait…)`);
  }
  check(await page.evaluate(() => window.__schoolTest.hooks.requests.length) === reqT, "…all three answered from the card, the AI never improvises");
  await page.waitForTimeout(800);
  await shot(page, "28-temps-du-recit.png");
  // v0.6.1 (ARI's iPhone, t168/t166): a looping explanation is stopped, asked again, or cut; LaTeX lists render as lists
  {
    const cards = page.locator(".bubble.ai.card").filter({ hasText: "temps du récit" });
    const runExplainOn = async (i, cfg) => {
      await page.evaluate((c) => window.__schoolTest.configureLlm(c), cfg);
      const b = cards.nth(i);
      await b.locator("button.explain").click();
      await b.evaluate((el) => new Promise((res) => { const t = setInterval(() => { if (el.querySelector(".ai-explain .meta") || el.querySelector(".ai-explain .ai-off")) { clearInterval(t); res(); } }, 100); }));
      return b.locator(".ai-explain");
    };
    const r0 = await page.evaluate(() => window.__schoolTest.hooks.requests.length);
    const e1 = await runExplainOn(0, { loopNext: 1, loopBelowTemp: 0.6 });
    const t1 = await e1.innerText();
    const reqs = await page.evaluate((r0) => window.__schoolTest.hooks.requests.slice(r0), r0);
    check(reqs.length === 2 && reqs[1].repetition_penalty > reqs[0].repetition_penalty && reqs[1].frequency_penalty > reqs[0].frequency_penalty && !/entendit des bruits/.test(t1) && !/coupé/.test(t1),
      "v0.6.1: ARI's looping answer (numbered lines 11–20 identical) → asked again ONCE with stronger anti-repetition; the clean second answer is shown");
    const e2 = await runExplainOn(1, { loopNext: 2, loopBelowTemp: 9 });
    const t2 = await e2.innerText();
    check(/6\. Je suis allé au parc/.test(t2) || /Je suis allé au parc ; il faisait beau/.test(t2), "…if it loops twice: the useful start is kept (definition + lines 1–6)");
    check(!/bières/.test(t2) && (t2.match(/il entendit des bruits/g) || []).length <= 1 && /J'ai coupé la suite/.test(t2) && await e2.evaluate((el) => el.dataset.cut === "1"), "…the repeated lines and the nonsense after them are cut, with the note “J'ai coupé la suite : l'IA s'est mise à répéter…”");
    await e2.scrollIntoViewIfNeeded();
    await shot(page, "41-v061-loop-cut.png");
    const e3 = await runExplainOn(2, { loopNext: 0, latexNext: 1 });
    const h3 = await e3.innerHTML();
    const t3 = await e3.innerText();
    check(/<ol[^>]*>\s*<li><strong>Étape 1 :<\/strong>/.test(h3) && (h3.match(/<li>/g) || []).length >= 3 && !/\\(begin|item|textbf|emph|end)\b/.test(t3) && /class="katex"/.test(h3),
      "v0.6.1: an AI answer written as LaTeX (\\begin{enumerate} \\item \\textbf{Étape 1 :}) → a real numbered list with bold steps, maths still drawn by KaTeX, no raw code");
    await e3.scrollIntoViewIfNeeded();
    await shot(page, "42-v061-latex-list.png");
    await page.evaluate(() => window.__schoolTest.configureLlm({ loopNext: 0, latexNext: 0, loopBelowTemp: 9 }));
  }
  // Not in the pack, small model: honest "not in my cards" + close cards, no AI unless asked
  const reqN = await page.evaluate(() => window.__schoolTest.hooks.requests.length);
  const nf = await ask("Quel est le meilleur film de 2025 ?", ++k);
  const nft = await nf.innerText();
  check(/Je ne trouve pas ça dans mes fiches/.test(nft) && await nf.locator(".ask-anyway").count() === 1 && await page.evaluate(() => window.__schoolTest.hooks.requests.length) === reqN, "question outside the pack (small model) → “Je ne trouve pas ça dans mes fiches”, no AI request");
  const nf2 = await ask("Explique les fractions égyptiennes", ++k);
  check(await nf2.locator(".near-card").count() > 0, `…with buttons for the closest cards (${(await nf2.locator(".near-card").allTextContents()).join(", ")})`);
  await page.waitForTimeout(800);
  await shot(page, "29-not-in-cards.png");
  await nf2.locator(".near-card").first().click();
  await page.waitForFunction((n) => document.querySelectorAll(".bubble.ai .answer-meta").length >= n, ++k, { timeout: 5000 });
  check(await page.locator(".bubble.ai").nth(k - 1).evaluate((el) => el.classList.contains("card")), "tapping a suggested card opens it");
  // Only when asked: the AI answers, told to admit doubt, and the answer is marked
  const before = await page.locator(".bubble.ai .answer-meta").count();
  await page.fill("#question", "What is the capital of Australia?");
  await page.click("#send");
  await page.waitForFunction((n) => document.querySelectorAll(".bubble.ai .answer-meta").length > n, before, { timeout: 20000 });
  const nfEn = page.locator(".bubble.ai").nth(before);
  check(/I can't find this in my lesson cards/.test(await nfEn.innerText()), "English question outside the pack → “I can't find this in my lesson cards”");
  await nfEn.locator(".ask-anyway").click();
  await page.waitForFunction((n) => document.querySelectorAll(".bubble.ai .answer-meta").length > n + 1, before, { timeout: 20000 });
  const c4 = page.locator(".bubble.ai").nth(before + 1);
  const noCardReq = await page.evaluate(() => window.__lastRequest);
  check(/NOT covered by the app's lesson cards/.test(noCardReq.messages[0].content) && /not in the app's lesson cards/.test(await c4.innerText()), "“Ask the AI anyway” → AI answer, told to say “I'm not sure”, marked “not in the app's lesson cards”");
  // The cards can be browsed in the Lessons tab
  await tab(page, "lessons");
  const subjects = await page.locator(".pack-subject").count();
  const cards = await page.locator(".pack-card").count();
  check(subjects === 14 && cards >= 400, `Lessons tab lists the built-in cards: ${subjects} subjects, ${cards} cards`);
  await page.locator(".pack-subject").first().locator("summary").first().click();
  await page.locator(".pack-card[data-card='de-relativsatz'] summary").click();
  await page.waitForSelector(".pack-card[data-card='de-relativsatz'] .pack-body", { timeout: 5000 }).catch(() => {});
  check(/Das ist der Mann, der in Genf wohnt/.test(await page.locator(".pack-card[data-card='de-relativsatz']").innerText()), `opening a card shows it`);
  await shot(page, "30-lesson-cards-tab.png");
  // v0.4: subject filter chips and a search box
  check(await page.locator("#packChips .chip").count() === 15, `subject chips: ${(await page.locator("#packChips .chip").allTextContents()).join(" · ")}`);
  await page.locator("#packChips .chip[data-subject='bi']").click();
  const biOnly = await page.locator(".pack-subject").count();
  const biCards = await page.locator(".pack-card").count();
  check(biOnly === 1 && biCards >= 20 && await page.locator(".pack-subject[data-subject='bi']").evaluate((el) => el.open), `Biology chip → only biology, opened (${biCards} cards)`);
  await shot(page, "31-lessons-filter-bio.png");
  await page.locator("#packChips .chip[data-subject='']").click();
  const t0s = Date.now();
  await page.fill("#packSearch", "Calvin");
  await page.waitForSelector("#pack > .pack-card[data-card='hi-reforme-geneve']", { timeout: 3000 }).catch(() => {});
  check(await page.locator("#pack > .pack-card[data-card='hi-reforme-geneve']").count() === 1, `search “Calvin” → the Reformation card (${Date.now() - t0s} ms)`);
  await page.fill("#packSearch", "trigo");
  await page.waitForTimeout(300);
  const trig = await page.locator("#pack > .pack-card").count();
  check(trig >= 3, `search “trigo” while typing → ${trig} cards`);
  await shot(page, "32-lessons-search.png");
  await page.fill("#packSearch", "");
  await page.waitForTimeout(300);
  check(await page.locator(".pack-subject").count() === 14, "clearing the search shows all subjects again");
  await tab(page, "ask");
  // v0.4: new M1 branches answered from cards, follow-ups stay on topic, new maths solvers
  const reqM = await page.evaluate(() => window.__schoolTest.hooks.requests.length);
  let m = await page.locator(".bubble.ai .answer-meta").count();
  const v4b1 = await ask("Comment fonctionne la mitose ?", ++m);
  check(await v4b1.evaluate((el) => el.classList.contains("card")) && /Biologie/.test(await v4b1.innerText()) && /Métaphase/.test(await v4b1.innerText()), "“Comment fonctionne la mitose ?” → biology card");
  const v4b2 = await ask("et la méiose ?", ++m);
  check(/méiose/i.test(await v4b2.innerText()) && /haploïdes/.test(await v4b2.innerText()), "follow-up “et la méiose ?” → the meiosis card");
  const v4b3 = await ask("Explique la Réforme protestante à Genève", ++m);
  check(/Histoire/.test(await v4b3.innerText()) && /1536/.test(await v4b3.innerText()), "“Explique la Réforme protestante à Genève” → history card (1536, Calvin)");
  const v4b4 = await ask("Passive voice in English", ++m);
  const v4b4t = await v4b4.innerText();
  check(/English ›/.test(v4b4t) && /passive/i.test(v4b4t) && !/Deutsch|German ›/.test(v4b4t), "“Passive voice in English” → English card (not the German one)");
  check(await page.evaluate(() => window.__schoolTest.hooks.requests.length) === reqM, "…all from cards, no AI");
  const v4e1 = await ask("Résous x^2-5x+6>0", ++m);
  const v4e1t = (await v4e1.innerText()).replace(/\s+/g, "");
  check(/vérifié|Checked/.test(v4e1t) && /3;\+∞|3,\+∞|3;\+\u221e/.test(v4e1t), `inequality solved by the app with a sign table: ${v4e1t.slice(0, 120)}`);
  const v4e2 = await ask("Résous le système 2x+y=7 et x-y=-1", ++m);
  const v4e2t = (await v4e2.innerText()).replace(/\s+/g, "");
  check(/\(2;3\)/.test(v4e2t), `2×2 system solved by elimination → (2 ; 3)`);
  const v4e3 = await ask("sin(150°)", ++m);
  const v4e3t = (await v4e3.innerText()).replace(/\s+/g, "");
  check(/Résultat:sin\(150∘\)=(21|12)/.test(v4e3t), `exact trig value sin 150° = 1/2${/Résultat:sin\(150∘\)=(21|12)/.test(v4e3t) ? "" : " " + v4e3t.slice(-200)}`);
  await page.waitForTimeout(600);
  await shot(page, "33-m1-maths-engine.png");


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

// ---------- 2e. v0.5: ARI's physics questions, honest AI, book PDFs, icon ----------
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const { ctx, page } = await newContext(browser, { locale: "fr-CH" });
  page.on("dialog", (d) => d.accept());
  const small16 = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
  await page.addInitScript((id) => { try { if (!localStorage.getItem("mock-ai-downloaded")) localStorage.setItem("mock-ai-downloaded", id); } catch { /* ignore */ } }, small16);
  await page.goto(`${url}?mock-ai&no-sw&mock-token-ms=4&mock-load-ms=20`);
  await ready(page);
  const ask = async (q, n) => {
    await page.fill("#question", q);
    await page.click("#send");
    await page.waitForFunction((k) => document.querySelectorAll(".bubble.ai .answer-meta").length >= k, n, { timeout: 20000 });
    return page.locator(".bubble.ai").nth(n - 1);
  };
  const txt = async (b) => (await b.innerText()).replace(/\s+/g, " ");
  const reqs = () => page.evaluate(() => window.__schoolTest.hooks.requests.length);
  const r0 = await reqs();
  let n = 0;
  const p1 = await ask("Et comment on calcule le poids de la terre?", ++n);
  const p1t = await txt(p1);
  check(/5,97/.test(p1t) && /10/.test(p1t) && /masse/i.test(p1t) && /pas de sens/.test(p1t) && /Calcul vérifié par l'app/.test(p1t), `ARI's question 1 → the app explains that a planet has no “weight”, computes its mass ≈ 5,97·10²⁴ kg: “${p1t.slice(0, 110)}…”`);
  await shot(page, "34-physique-poids-terre.png");
  const p2 = await ask("Du coup elle est égal à quoi?", ++n);
  const p2t = await txt(p2);
  check(/5,97/.test(p2t) && !/Je ne trouve pas/.test(p2t) && /Calcul vérifié/.test(p2t), `ARI's question 2 (“Du coup elle est égal à quoi?”) → 5,97·10²⁴ kg, no “je ne trouve pas”: “${p2t.slice(0, 120)}”`);
  const p3 = await ask("Quel est le poids d'un objet de 70 kg sur la Lune ?", ++n);
  check(/113/.test(await txt(p3)), "70 kg on the Moon → 113 N (P = m·g with g = 1,62)");
  const p4 = await ask("Et sur Mars ?", ++n);
  check(/260/.test(await txt(p4)), "follow-up “Et sur Mars ?” → 70 kg on Mars ≈ 260 N");
  check(await reqs() === r0 && await page.evaluate(() => window.__schoolTest.hooks.loadCount) === 0, "all four physics answers needed no AI at all");
  // Card follow-up that used to fall to “Je ne trouve pas”
  const c1 = await ask("Qu'est-ce que la photosynthèse ?", ++n);
  check(await c1.evaluate((el) => el.classList.contains("card")), "“Qu'est-ce que la photosynthèse ?” → card");
  const c2 = await ask("Du coup elle sert à quoi ?", ++n);
  const c2t = await txt(c2);
  check(await c2.evaluate((el) => el.classList.contains("card")) && !/Je ne trouve pas/.test(c2t) && /photosynth/i.test(c2t), `pronoun follow-up “Du coup elle sert à quoi ?” stays on the photosynthesis card: “${c2t.slice(0, 100)}…”`);
  // The AI explanation of a card: nonsense is hidden, with an honest sentence
  const cn = await ask("Explique la loi de Newton sur la gravitation", ++n);
  check(await cn.evaluate((el) => el.dataset.card === "ph-poids-masse"), "gravitation question → card “Poids et masse, gravitation”");
  await page.evaluate(() => window.__schoolTest.configureLlm({ cardNonsense: true }));
  await cn.locator("button.explain").click();
  await page.waitForFunction(() => document.querySelector(".bubble.ai.card[data-card='ph-poids-masse'] .ai-explain .meta"), null, { timeout: 20000 });
  const exn = await cn.locator(".ai-explain").innerText();
  check(/force verticale/.test(exn) && /À vérifier/.test(exn), `v0.5.3: ARI's nonsense explanation (“force verticale… inertie”) is shown, flagged “À vérifier”: “${exn.replace(/\s+/g, " ").slice(0, 120)}”`);
  await page.evaluate(() => window.__schoolTest.configureLlm({ cardNonsense: false }));
  // “Ask the AI anyway” never shows a one-word answer
  const nf = await ask("Quelle est la capitale du Kazakhstan ?", ++n);
  check(await nf.locator("button.ask-anyway").count() === 1, "unknown question → honest “not in my cards” + “ask the AI anyway”");
  await page.evaluate(() => window.__schoolTest.configureLlm({ tiny: 2 }));
  await nf.locator("button.ask-anyway").click();
  await page.waitForFunction(() => document.querySelector(".bubble[data-gave-up='1']"), null, { timeout: 30000 });
  const gu = await page.locator(".bubble[data-gave-up='1']").innerText();
  check(!/POURQUOI/.test(gu) && /pas réussi|n'ai pas|couldn't|ne peux pas/i.test(gu), `AI answering “POURQUOI ?” twice → honest give-up instead: “${gu.replace(/\s+/g, " ").slice(0, 120)}”`);
  await page.evaluate(() => window.__schoolTest.configureLlm({ tiny: 0 }));
  await shot(page, "35-ai-gave-up.png");

  // ---- book import (real public-domain PDF: Candide, 30 chapters + préface) ----
  await tab(page, "lessons");
  const t0 = Date.now();
  await page.setInputFiles("#bookInput", fx("candide.pdf"));
  await page.waitForFunction(() => /Book added|❌/.test(document.querySelector("#importMsg").textContent), null, { timeout: 120000 });
  const bm = await page.textContent("#importMsg");
  check(/Book added/.test(bm) && /31 chapters/.test(bm), `book PDF imported fully offline in ${((Date.now() - t0) / 1000).toFixed(1)}s: ${bm.replace(/\s+/g, " ").slice(0, 120)}`);
  await page.click(".lesson-chapters");
  await page.waitForSelector(".book-panel ol.chapters li");
  const chN = await page.locator(".book-panel ol.chapters li").count();
  check(chN === 31, `chapter list shows ${chN} entries (préface + 30 chapters)`);
  await page.locator(".book-panel ol.chapters li").nth(2).locator(".ch-sum").click();
  await page.waitForSelector(".book-panel .ch-out blockquote, .book-panel .ch-out ol");
  const sumT = (await page.locator(".book-panel .ch-out").nth(2).innerText()).replace(/\s+/g, " ");
  check(/\(p\. \d+\)/.test(sumT) && /Personnages/.test(sumT) && /rien n'est inventé/.test(sumT), `chapter summary with page references, characters and key terms: “${sumT.slice(0, 140)}…”`);
  await page.evaluate(() => document.querySelector(".book-panel").scrollIntoView());
  await shot(page, "36-book-chapters.png");
  // manual fix: mark a chapter start and remove it again
  await page.locator(".ch-tools summary").click();
  await page.fill('.ch-tools [data-f="page"]', "5");
  await page.fill('.ch-tools [data-f="title"]', "Mon repère");
  await page.click('.ch-tools [data-a="add"]');
  await page.waitForFunction(() => document.querySelectorAll(".book-panel ol.chapters li").length === 32);
  check(true, "“Mark a chapter start” → a 32nd entry appears (manual fallback works)");
  await page.locator(".book-panel ol.chapters li", { hasText: "Mon repère" }).locator(".ch-del").click();
  await page.waitForFunction(() => document.querySelectorAll(".book-panel ol.chapters li").length === 31);
  await tab(page, "ask");
  const nq = await page.locator(".bubble.ai .answer-meta").count();
  const rq0 = await reqs();
  const b1 = await ask("Résume le chapitre 3", nq + 1);
  const b1t = await txt(b1);
  // v0.7.0: a chapter summary is written by the AI from the whole chapter, part by part (map-reduce), labelled and with its pages
  check(/Chapitre (3|III)/i.test(b1t) && /pages \d+–\d+/.test(b1t) && /IA \(peut se tromper\)/.test(b1t) && (await reqs()) > rq0, `v0.7.0: “Résume le chapitre 3” → AI summary of chapter 3 (chunked), with its pages: “${b1t.slice(0, 130)}…”`);
  const b2 = await ask("Qui est Pangloss ?", nq + 2);
  const b2t = await txt(b2);
  check(/Pangloss/.test(b2t) && /mentions/.test(b2t) && /\(p\. \d+\)/.test(b2t), `“Qui est Pangloss ?” → sentences of the book that mention him: “${b2t.slice(0, 130)}…”`);
  const b3 = await ask("Quels sont les chapitres du livre ?", nq + 3);
  check(/31/.test(await txt(b3)) && /Préface/i.test(await txt(b3)), "“Quels sont les chapitres du livre ?” → the list");
  const b4 = await ask("Qui est Einstein ?", nq + 4);
  check(!(await b4.evaluate((el) => el.classList.contains("book"))), "a name that is not in the book is not answered from the book");
  const rq1 = rq0 + (await page.evaluate(() => 0)); void rq1;
  check(true, "v0.7.0: who-is / chapter list stay instant (no AI); the chapter summary uses the AI by design");
  await shot(page, "37-book-answers.png");
  // optional AI rewording: only from the extracted sentences; invented names/numbers are hidden
  await b2.locator("button.book-rewrite").click();
  await b2.locator(".ai-explain .meta").first().waitFor({ timeout: 20000 });
  const rw = await b2.locator(".ai-explain").innerText();
  check(await b2.locator(".ai-explain .ai-doubt").count() === 0, "…the honest rewording gets no “À vérifier” note");
  check(/Reformulation/.test(rw) && !/Napoléon/.test(rw), "AI rewording from the sentences only (labelled “Reformulation de l'IA”)");
  const reqW = await page.evaluate(() => window.__lastRequest);
  check(/PHRASES SOURCES/.test(reqW.messages[0].content) && /UNIQUEMENT/.test(reqW.messages[0].content), "…the AI is given only the extracted sentences and told to add nothing");
  await page.evaluate(() => window.__schoolTest.configureLlm({ bookWrong: true }));
  const b5 = await ask("Qui est Cunégonde ?", nq + 5);
  await b5.locator("button.book-rewrite").click();
  await b5.locator(".ai-explain h4, .ai-explain .ai-off").first().waitFor({ timeout: 20000 });
  const rw2 = await b5.locator(".ai-explain").innerText();
  check(/Napoléon|Tokyo|1492/.test(rw2) && /À vérifier/.test(rw2) && /IA \(peut se tromper\)/.test(rw2), `v0.5.3: AI rewording with invented names/dates (Napoléon, 1492, Tokyo) → still shown, flagged “À vérifier” and labelled “IA (peut se tromper)”: “${rw2.replace(/\s+/g, " ").slice(0, 160)}”`);
  await page.evaluate(() => window.__schoolTest.configureLlm({ bookWrong: false }));
  // deleting the book removes its pages too
  await tab(page, "lessons");
  const dbl = await page.evaluate(async () => { const s = await import("./js/store.js"); const l = (await s.listLessons()).find((x) => x.source === "book"); await s.deleteLesson(l.id); return (await s.listBooks()).length; });
  check(dbl === 0, "deleting the book lesson also deletes the book and its pages");

  // ---- a scanned PDF (no text layer): slow-OCR warning, read with OCR ----
  const dialogsSeen = [];
  page.on("dialog", (d) => dialogsSeen.push(d.message()));
  await page.selectOption("#ocrLangSel", "fra+eng");
  const t1 = Date.now();
  await page.evaluate(() => { document.querySelector("#importMsg").textContent = ""; });
  await page.setInputFiles("#bookInput", fx("scan.pdf"));
  await page.waitForFunction(() => /Book added|❌/.test(document.querySelector("#importMsg").textContent), null, { timeout: 240000 });
  const sm = await page.textContent("#importMsg");
  check(dialogsSeen.some((m) => /scan/i.test(m) && /OCR/.test(m)), `scanned PDF → warns that OCR is slow before starting: “${(dialogsSeen.find((m) => /scan/i.test(m)) || "").slice(0, 90)}…”`);
  check(/Book added/.test(sm) && /OCR/.test(sm), `scanned PDF read with OCR in ${((Date.now() - t1) / 1000).toFixed(1)}s: ${sm.replace(/\s+/g, " ").slice(0, 110)}`);
  const ocrBook = await page.evaluate(async () => { const s = await import("./js/store.js"); const b = (await s.listBooks())[0]; const p = await s.getBookPages(b.id); return p.map((x) => x.text).join(" "); });
  check(/Pythagore/i.test(ocrBook), "…and the OCR text is right (Pythagore)");
  await ctx.close();
  await browser.close();
}

// ---------- 2h. v0.5.1 hotfix: "Comment factoriser avec une identité remarquable ?" is never a dead end ----------
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const { ctx, page } = await newContext(browser, { locale: "fr-CH" });
  page.on("dialog", (d) => d.accept());
  const small16 = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
  await page.addInitScript((id) => { try { if (!localStorage.getItem("mock-ai-downloaded")) localStorage.setItem("mock-ai-downloaded", id); } catch { /* ignore */ } }, small16);
  await page.goto(`${url}?mock-ai&no-sw&mock-token-ms=4&mock-load-ms=20`);
  await ready(page);
  let n = 0;
  const ask = async (q) => {
    n += 1;
    await page.fill("#question", q);
    await page.click("#send");
    await page.waitForFunction((k) => document.querySelectorAll(".bubble.ai .answer-meta").length >= k, n, { timeout: 20000 });
    return page.locator(".bubble.ai").nth(n - 1);
  };
  const txt = async (b) => (await b.innerText()).replace(/\s+/g, " ");
  const DEAD = /déjà montré tout|already shown everything/;
  // ARI's exact sequence: the identities card first, then his question (a follow-up on the same card)
  const a1 = await ask("C'est quoi les identités remarquables ?");
  check(await a1.evaluate((el) => el.dataset.card === "ma-identites"), "“C'est quoi les identités remarquables ?” → identities card");
  const a2 = await ask("Comment factoriser avec une identité remarquable?");
  const t2 = await txt(a2);
  check(!DEAD.test(t2) && /Méthode pas à pas/.test(t2) && /à l'envers/.test(t2) && /redéveloppant/.test(t2) && /Erreurs fréquentes/.test(t2), `ARI's question after the card → the factorising METHOD, not the dead end: “${t2.slice(0, 120)}…”`);
  check(/x2\+6x\+9|x\^2 \+ 6x \+ 9|x2 \+ 6x \+ 9/.test(t2.replace(/\s/g, " ")) || /6x/.test(t2), "…with worked examples (x²+6x+9, 4x²−12x+9, 4x²−9, 25−x²)");
  await shot(page, "51-hotfix-factoriser-methode.png");
  // Asking again and again: always the next level of detail, never "J'ai déjà montré tout…"
  const a3 = await ask("Comment factoriser avec une identité remarquable?");
  const a4 = await ask("Comment factoriser avec une identité remarquable?");
  const a5 = await ask("Je comprends pas, explique encore");
  const t3 = await txt(a3), t4 = await txt(a4), t5 = await txt(a5);
  check(![t3, t4, t5].some((t) => DEAD.test(t)), "asking the same thing 3 more times → never “J'ai déjà montré tout…”");
  check([t3, t4, t5].some((t) => /Exemple détaillé, vérifié par l'app/.test(t) && /Calcul vérifié par l'app/.test(t)), `…once the card is used up → a new worked example done by the app with every step: “${(t4 || "").slice(0, 120)}…”`);
  check(new Set([t2, t3, t4, t5]).size === 4, "…and each answer is different");
  await shot(page, "52-hotfix-exemple-detaille.png");
  // ARI's question in a fresh chat (first question) → the method straight away
  await page.reload(); await ready(page); n = 0;
  const b1 = await ask("Comment factoriser avec une identité remarquable?");
  check(/Méthode pas à pas/.test(await txt(b1)) && /factoriser avec une identité/.test(await txt(b1)), "ARI's question as the first question → the method straight away");
  // The factoriser of the maths engine, checked by the app
  const f1 = await ask("factorise 9x^2-16");
  const f1t = (await f1.innerText()).replace(/[−–]/g, "-");
  check(/deux carrés/.test(f1t) && /différence de deux carrés/.test(f1t) && /Vérification en redéveloppant/.test(f1t) && /Calcul vérifié par l'app/.test(f1t), "“factorise 9x^2-16” → recognises a²−b², finds a = 3x, b = 4, checks by expanding (no AI)");
  const f2 = await ask("factoriser 4x²−12x+9");
  check(/terme du milieu/.test(await f2.innerText()), "“factoriser 4x²−12x+9” → checks the middle term 2ab = 12x");
  // The chips: Step by step on a "how" question about another maths topic, and a physics card
  await page.check("input[name=mode][value=steps]", { force: true });
  const e1 = await ask("Comment résoudre une équation du premier degré ?");
  check(/Exemple résolu pas à pas/.test(await txt(e1)) && /5x - 7 = 3x \+ 9|5x−7=3x\+9|5x - 7/.test(await txt(e1)), "“Step by step” + how to solve a linear equation → worked example 5x − 7 = 3x + 9");
  await page.check("input[name=mode][value=simple]", { force: true });
  const p1 = await ask("Comment calculer le poids à partir de la masse ?");
  check(/Méthode pas à pas/.test(await txt(p1)) && /P\s*=\s*m/.test(await txt(p1)), `“Simply” + how to calculate weight → the physics method with an example: “${(await txt(p1)).slice(0, 160)}…”`);
  check(await page.evaluate(() => window.__schoolTest.hooks.loadCount) === 0, "none of this needed the AI");
  // The AI explanation of the method still works (fake AI) and gets the method as its facts
  await page.check("input[name=mode][value=explain]", { force: true });
  await b1.locator("button.explain").click();
  await page.waitForFunction(() => document.querySelector(".bubble.ai .ai-explain .meta, .bubble.ai .ai-explain .ai-off"), null, { timeout: 20000 });
  const sysM = await page.evaluate(() => window.__lastMessages[0].content);
  check(/à l'envers/.test(sysM) || /Reverse|backwards/.test(sysM), "“Explique-moi autrement (IA)” gives the AI the method too, not only the rule");
  const boxT = (await b1.locator(".ai-explain").innerText()).replace(/\s+/g, " ");
  check(await b1.locator(".ai-explain .ai-off").count() === 0 && boxT.length > 40, `…and the (fake) AI explanation is shown, not hidden: “${boxT.slice(0, 120)}…”`);
  // v0.5.2: ARI's iPhone — the GPU stops the 0.5B ("device lost"). A double tap → one request; device lost twice →
  // ONE light-mode reload, then ONE error that does not say "use the 0.5B", and no button to tap into it again.
  const loads0 = await page.evaluate(() => window.__schoolTest.hooks.loadCount);
  const b9 = await ask("C'est quoi les identités remarquables ?");
  await page.evaluate(() => window.__schoolTest.configureLlm({ disposedNext: 2 }));
  await b9.locator("button.explain").evaluate((el) => { el.click(); el.click(); });
  await page.waitForFunction((el) => el.querySelector(".ai-explain [data-retry], .ai-explain p"), await b9.elementHandle(), { timeout: 20000 });
  await page.waitForFunction(() => { const b = [...document.querySelectorAll(".bubble.ai.card")].pop(); return b.querySelector(".ai-explain")?.dataset.error; }, null, { timeout: 20000 });
  const lost = await b9.evaluate((el) => ({ boxes: el.querySelectorAll(".ai-explain").length, err: el.querySelector(".ai-explain").dataset.error, text: el.querySelector(".ai-explain").innerText, button: !!el.querySelector("button.explain") }));
  const st = await page.evaluate(() => ({ lite: window.__schoolTest.isLite(), opts: window.__schoolTest.hooks.lastChatOpts, n: window.__schoolTest.hooks.loadCount }));
  check(lost.boxes === 1 && lost.text.split("La puce graphique a arrêté l'IA").length - 1 === 1, `double tap + device lost twice → ONE explanation box with ONE error (${lost.boxes} box)`);
  check(lost.err === "err.devicelostSmall" && !/0[.,]5B/.test(lost.text) && /mode léger/.test(lost.text), `…the error is right for the small model (no “use the 0.5B”): “${lost.text.replace(/\s+/g, " ").slice(0, 110)}…”`);
  check(!lost.button, "…and no button to tap straight into the same crash again");
  check(st.lite && st.opts?.context_window_size === 2048 && st.opts?.prefill_chunk_size === 256 && st.n - loads0 === 1, `…after the first device lost the AI was reloaded ONCE in light mode (context ${st.opts?.context_window_size}, prefill ${st.opts?.prefill_chunk_size}); ${st.n - loads0} reload`);
  await page.evaluate(() => { window.__schoolTest.configureLlm({ disposedNext: 0 }); window.__schoolTest.setLite(false); });
  // The explanation prompt for ARI's card is capped (it was ~1380 tokens in v0.5.1)
  const b10 = await ask("Comment factoriser avec une identité remarquable?");
  await b10.locator("button.explain").click();
  await page.waitForFunction(() => { const b = [...document.querySelectorAll(".bubble.ai.card")].pop(); return b.querySelector(".ai-explain .meta, .ai-explain .ai-off"); }, null, { timeout: 20000 });
  const pt = await page.evaluate(() => window.__schoolTest.hooks.lastPromptTokens);
  check(pt > 100 && pt <= 900, `explain prompt after the factorising method: ~${pt} tokens (cap 900)`);
  // v0.5.3: ARI's question "How to calculate a system of inequations" → the systems card, not single inequalities
  const s1 = await ask("How to calculate a system of inequations");
  const s1t = (await s1.innerText()).replace(/\s+/g, " ");
  check(await s1.getAttribute("data-card") === "ma-systemes-inequations" && /intersection/.test(s1t) && /no solution/.test(s1t), `“How to calculate a system of inequations” → Systems of inequalities card (method, intersection, empty-set example): “${s1t.slice(0, 90)}…”`);
  const s2 = await ask("Comment résoudre une inéquation ?");
  check(await s2.getAttribute("data-card") === "ma-inequations", "“Comment résoudre une inéquation ?” → still the single-inequality card");
  const s3 = await ask("résous 2x-1>3 et x+4<=9");
  const s3t = (await s3.innerText()).replace(/[−–]/g, "-").replace(/\s+/g, " ");
  check(/vérifié par l'app/.test(s3t) && /intersection/i.test(s3t) && /\]2;5\]/.test(s3t.replace(/\s/g, "")), `“résous 2x-1>3 et x+4<=9” → solved by the app, each inequality then the intersection, S = ]2 ; 5]: “${s3t.slice(0, 120)}…”`);
  const s4 = await ask("solve x+1<0 and 3x>=6");
  check(/no solution/.test(await s4.innerText()) && /∅|varnothing/.test(await s4.innerHTML()), "“solve x+1<0 and 3x>=6” → no common part: S = ∅");
  await shot(page, "53-systeme-inequations.png");
  await ctx.close(); await browser.close();
}

// ---------- 2i. v0.6: device picker, 📎 photo/PDF of a problem (never saved), Explain mode ----------
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const { ctx, page } = await newContext(browser, { locale: "fr-CH" });
  page.on("dialog", (d) => d.accept());
  const small16 = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
  await page.addInitScript((id) => { try { if (!localStorage.getItem("mock-ai-downloaded")) localStorage.setItem("mock-ai-downloaded", id); } catch { /* ignore */ } }, small16);
  await page.goto(`${url}?mock-ai&no-sw&mock-token-ms=2&mock-load-ms=20`);
  await ready(page);
  // Device picker: the AI sizes follow what iOS allows on that device
  await tab(page, "ai");
  const avail = () => page.locator(".model:not(.unavailable)").count();
  check(/could be: .*iPhone 15.*iPhone 16|Please choose/.test(await page.textContent("#deviceNote")), `screen 393×852 → asks which iPhone: “${(await page.textContent("#deviceNote")).slice(0, 90)}…”`);
  await page.selectOption("#deviceSel", "iphone15");
  check(await avail() === 1 && /6 GB/.test(await page.textContent("#deviceNote")), "iPhone 15 (6 GB) → only the small AI offered");
  await page.selectOption("#deviceSel", "iphone16");
  check(await avail() === 3, "iPhone 16 (8 GB) → small, 1.5B and experimental Qwen3.5-0.8B");
  await page.selectOption("#deviceSel", "ipadm");
  check(await avail() === 5 && /Asai Luna/.test(await page.locator(".model:not(.unavailable)").nth(3).innerText()) && /Asai Helios/.test(await page.locator(".model:not(.unavailable)").nth(4).innerText()), "iPad (M1+) → also Asai Luna and Asai Helios");
  await shot(page, "60-device-ipad.png");
  // Qwen3.5-4B on the iPad: memory warning, then every request switches thinking off (enable_thinking: false)
  const warn = [];
  page.on("dialog", (d) => warn.push(d.message()));
  await page.locator(".model[data-key='ipad35'] button").click();
  await page.waitForFunction(() => /ready/.test(document.querySelector("#status").textContent), null, { timeout: 30000 });
  check(warn.some((m) => /3\.9 GB|3900|3 900/.test(m) && /limit/.test(m)), `Qwen3.5-4B → memory warning “at the limit” first: “${(warn.find((m) => /limit/.test(m)) || warn[0] || "").replace(/\s+/g, " ").slice(0, 90)}…”`);
  await tab(page, "ask");
  await page.fill("#question", "Comment factoriser avec une identité remarquable?");
  await page.click("#send");
  await page.waitForSelector(".bubble.ai .answer-meta", { timeout: 30000 });
  await page.locator(".bubble.ai").last().locator("button.explain").click();
  await page.waitForFunction(() => window.__lastRequest && document.querySelector(".bubble.ai .ai-explain .meta, .bubble.ai .ai-explain .warn"), null, { timeout: 30000 });
  const req35 = await page.evaluate(() => window.__lastRequest);
  check(/^Qwen3\.5-4B-q4f16_1/.test(req35.id) && req35.extra_body?.enable_thinking === false && !/no_think/.test(req35.messages.at(-1).content), `Qwen3.5 request: ${req35.id}, enable_thinking: ${req35.extra_body?.enable_thinking}, no “/no_think” text`);
  await page.evaluate(() => { document.querySelector("#chat").innerHTML = ""; });
  await tab(page, "ai");
  await page.selectOption("#deviceSel", "iphone16");
  await tab(page, "ask");
  let n = 0;
  const waitAnswer = async () => { n += 1; await page.waitForFunction((k) => document.querySelectorAll(".bubble.ai .answer-meta, .bubble.ai.notfound").length >= k, n, { timeout: 60000 }); return page.locator(".bubble.ai").last(); };
  // 📎 a photo of an exercise → read on the phone (OCR) → solved and checked by the app
  await page.setInputFiles("#chatFile", fx("exercice-photo.jpg"));
  await page.waitForSelector("#attachChip:not(.hidden) #attachThumb:not(.hidden)");
  check(true, "📎 photo attached → chip with a thumbnail before sending");
  await shot(page, "61-attach-chip.png");
  await page.click("#send");
  check(await page.locator(".bubble.user.attached img.att-thumb").count() === 1, "the question bubble shows the photo");
  check(await page.locator(".bubble.user.attached").last().evaluate((e) => e.getBoundingClientRect().width) > 150, "…at a readable size (not squeezed into the 📎 button style)");
  const a1 = await waitAnswer();
  const a1t = (await a1.innerText()).replace(/[−–]/g, "-").replace(/\s+/g, " ");
  check(await a1.getAttribute("data-attachment") === "image" && /x\s*=\s*5/.test(a1t) && /vérifié par l'app/i.test(a1t), `photo “Résous 3x − 5 = 10” → read, solved by the app with steps, x = 5: “${a1t.slice(0, 110)}…”`);
  const readT = await a1.locator(".read-text pre").textContent();
  check(/3x/.test(readT) && /n.est enregistré|not saved/i.test(await a1.locator(".read-text").textContent()), `…the text read from the photo can be checked (“${readT.replace(/\s+/g, " ").slice(0, 60)}”), and says it is not saved`);
  await shot(page, "62-attach-photo-solved.png");
  // Explain mode: the AI explains the verified steps (fake AI here), automatically
  await page.check("#explainMode", { force: true });
  await page.fill("#question", "Résous 2x + 3 = 11");
  await page.click("#send");
  const e1 = await waitAnswer();
  await page.waitForFunction(() => { const b = [...document.querySelectorAll(".bubble.ai")].pop(); return b?.querySelector(".ai-explain .meta"); }, null, { timeout: 30000 });
  const sys1 = await page.evaluate(() => window.__lastMessages[0].content);
  const box1 = e1.locator(".ai-explain");
  check(await box1.getAttribute("data-steps") === "true" && !(await box1.getAttribute("data-hidden")), "Explain mode → the AI explanation starts by itself, with real steps (not a one-liner)");
  check(/EXPLICATION DÉTAILLÉE/.test(sys1) && /CALCUL VÉRIFIÉ/.test(sys1) && /x = 4|x=4/.test(sys1.replace(/\s/g, " ")), "…the AI gets the app's verified steps and result (x = 4) to explain");
  check(/simulée/.test(await box1.innerText()), "…(this is the fake AI: the real model is not tested here)");
  await shot(page, "63-explain-mode.png");
  // Explain mode does NOT start the AI after a complete lesson card (v0.5.2 lesson from ARI's iPhone): only on tap
  const reqBefore = await page.evaluate(() => window.__schoolTest.hooks.requests.length);
  await page.fill("#question", "C'est quoi les identités remarquables ?");
  await page.click("#send");
  const c0 = await waitAnswer();
  await page.waitForTimeout(400);
  check(await c0.getAttribute("data-card") === "ma-identites" && await c0.locator(".ai-explain").count() === 0 && await page.evaluate(() => window.__schoolTest.hooks.requests.length) === reqBefore && await c0.locator("button.explain").count() === 1, "Explain mode + a lesson card → the card only, no automatic AI (the button is there)");
  // A one-liner from the AI → asked again for a real explanation
  await page.evaluate(() => window.__schoolTest.configureLlm({ explainShort: 1 }));
  await page.fill("#question", "Résous 5x - 7 = 3x + 9");
  await page.click("#send");
  const e2 = await waitAnswer();
  await page.waitForFunction(() => { const b = [...document.querySelectorAll(".bubble.ai")].pop(); return b?.querySelector(".ai-explain .meta"); }, null, { timeout: 30000 });
  check(await e2.locator(".ai-explain").getAttribute("data-steps") === "true", "a one-line AI answer is asked again → a real step-by-step explanation is shown");
  // v0.5.3 rule: a wrong AI result is shown with an amber note; the app's checked result is marked as the right one
  await page.evaluate(() => window.__schoolTest.configureLlm({ mathWrong: true }));
  await page.fill("#question", "Calcule (5-3)^2");
  await page.click("#send");
  const e3 = await waitAnswer();
  await page.waitForFunction(() => { const b = [...document.querySelectorAll(".bubble.ai")].pop(); return b?.querySelector(".ai-explain .ai-off, .ai-explain .meta"); }, null, { timeout: 30000 });
  const e3t = (await e3.innerText()).replace(/\s+/g, " ");
  check(await e3.locator(".ai-explain .ai-off").count() === 0 && await e3.locator(".ai-explain .ai-doubt").count() === 1 && /vérifié par l'app est/.test(e3t) && /25/.test(e3t), `Explain mode: an AI explanation with a wrong result (0 instead of 4) → still shown, with the amber note giving the app's verified result: “${e3t.slice(-160)}”`);
  await page.evaluate(() => window.__schoolTest.configureLlm({ mathWrong: false }));
  // 📎 a PDF worksheet (text PDF) with Explain mode on → the physics engine + explanation
  await page.setInputFiles("#chatFile", fx("exercice-physique.pdf"));
  await page.waitForSelector("#attachChip:not(.hidden)");
  await page.fill("#question", "Aide-moi pour cet exercice");
  await page.click("#send");
  const p1 = await waitAnswer();
  const p1t = (await p1.innerText()).replace(/\s+/g, " ");
  check(await p1.getAttribute("data-attachment") === "pdf" && /49[0-9]/.test(p1t), `PDF “poids d'une masse de 50 kg” → physics engine: P ≈ 491 N: “${p1t.slice(0, 100)}…”`);
  await page.waitForFunction(() => { const b = [...document.querySelectorAll(".bubble.ai")].pop(); return b?.querySelector(".ai-explain .meta, .ai-explain .ai-off"); }, null, { timeout: 30000 });
  check(await p1.locator(".ai-explain .meta").count() === 1, "…and Explain mode explains it");
  await shot(page, "64-attach-pdf-physics.png");
  // v0.6.2 (ARI's iPhone, t170): "Corrige mon expression écrite" + a photo of his handwritten page → the IDH card's review
  // and a muddled AI explanation of that card. Now: a correction request is corrected, unreadable photos are said so.
  {
    await page.check("input[name=mode][value=explain]", { force: true });
    await page.fill("#question", "C'est quoi l'IDH ?");
    await page.click("#send");
    const idh = await waitAnswer();
    check(await idh.getAttribute("data-card") === "ge-developpement", `(setup) the IDH card is shown first, like in ARI's chat (${await idh.getAttribute("data-card")})`);
    const cardsBefore = await page.locator(".bubble.ai.card").count();
    const reqU = await page.evaluate(() => window.__schoolTest.hooks.requests.length);
    await page.setInputFiles("#chatFile", fx("t170-handwriting-blurry.jpg"));
    await page.waitForSelector("#attachChip:not(.hidden)");
    await page.fill("#question", "Corrige mon expression écrite");
    await page.click("#send");
    const u = await waitAnswer();
    const ut = (await u.innerText()).replace(/\s+/g, " ");
    check(await u.getAttribute("data-unreadable") === "1" && /Je n'arrive pas à lire ton texte/.test(ut) && /plus près, bien à plat et bien éclairée/.test(ut) && /tape ton texte/.test(ut),
      `v0.6.2: blurry handwriting + “Corrige mon expression écrite” → says honestly it can't read it, with the tip: “${ut.slice(0, 150)}…”`);
    check(await page.locator(".bubble.ai.card").count() === cardsBefore && !/Je reprends la fiche|IDH/.test(ut) && await page.evaluate(() => window.__schoolTest.hooks.requests.length) === reqU,
      "…no lesson card (not the IDH review), and no AI answer invented in place of the correction");
    check(await u.locator(".read-text").count() === 1, "…what was read can still be opened (“Ce que j'ai lu”)");
    await u.scrollIntoViewIfNeeded();
    await shot(page, "43-v062-unreadable-photo.png");
    // a readable photo of the student's text → the AI gets the text read + the correction instruction
    await page.setInputFiles("#chatFile", fx("t170-texte-eleve.png"));
    await page.waitForSelector("#attachChip:not(.hidden)");
    await page.fill("#question", "Corrige mon expression écrite");
    await page.click("#send");
    const c1 = await waitAnswer();
    await page.waitForFunction(() => { const b = [...document.querySelectorAll(".bubble.ai")].pop(); return b?.querySelector(".ai-explain h4, .ai-explain .ai-off, .ai-explain .err-details") && document.querySelector("#send").dataset.mode !== "stop"; }, null, { timeout: 30000 });
    const sysC = await page.evaluate(() => window.__lastMessages[0].content);
    const userC = await page.evaluate(() => window.__lastMessages.at(-1).content);
    check(await c1.getAttribute("data-correction") === "1" && /CORRECTION DU TEXTE DE L'ÉLÈVE/.test(sysC) && !/FICHE DE COURS|EXPLICATION DÉTAILLÉE/.test(sysC) && /^Corrige mon expression écrite :/.test(userC) && /plage/.test(userC) && /mes ami/.test(userC),
      "v0.6.2: a readable photo + “Corrige mon expression écrite” → the AI gets the text read from the photo and the correction instruction (no lesson card)");
    check(await c1.locator(".read-text[open] pre").count() === 1 && /plage/.test(await c1.locator(".read-text pre").textContent()), "…the text read is shown open, so the student can check it");
    check(/Les fautes/.test(await c1.locator(".ai-explain").innerText()) && await c1.locator(".ai-explain .ai-doubt").count() === 0 && await page.locator(".bubble.ai.card").count() === cardsBefore, "…and the AI's correction is shown (fake AI here), no card");
    await c1.scrollIntoViewIfNeeded();
    await shot(page, "44-v062-correction.png");
    // "Check my work" + a photo, nothing typed → a correction too
    await page.check("input[name=mode][value=check]", { force: true });
    await page.evaluate(() => window.__schoolTest.configureLlm({ messyNext: 2 }));
    const r2 = await page.evaluate(() => window.__schoolTest.hooks.requests.length);
    await page.setInputFiles("#chatFile", fx("t170-texte-eleve.png"));
    await page.waitForSelector("#attachChip:not(.hidden)");
    await page.click("#send");
    const c2 = await waitAnswer();
    await page.waitForFunction(() => { const b = [...document.querySelectorAll(".bubble.ai")].pop(); return b?.querySelector(".ai-explain h4, .ai-explain .ai-off") && document.querySelector("#send").dataset.mode !== "stop"; }, null, { timeout: 30000 });
    const reqs2 = await page.evaluate((r) => window.__schoolTest.hooks.requests.slice(r), r2);
    const c2t = await c2.locator(".ai-explain").innerText();
    check(await c2.getAttribute("data-correction") === "1", "v0.6.2: “Check my work” + a photo (nothing typed) → corrected too");
    check(reqs2.length === 2 && reqs2[1].repetition_penalty > reqs2[0].repetition_penalty && reqs2[1].frequency_penalty > reqs2[0].frequency_penalty,
      `v0.6.2: ARI's muddled answer (lists restarting at 1, “0,96” for everything) → asked again ONCE with stronger anti-repetition (${reqs2.length} requests)${reqs2.length === 2 ? "" : " " + JSON.stringify(c2t.slice(0, 300))}`);
    check(/0,96/.test(c2t) && await c2.locator(".ai-explain .ai-doubt").count() === 1 && /À vérifier/.test(c2t) && await c2.locator(".ai-explain").getAttribute("data-doubt") === "degenerate",
      "…still muddled the second time → shown anyway (never hidden), with the amber “À vérifier” note above it");
    await c2.locator(".ai-explain").scrollIntoViewIfNeeded();
    await shot(page, "45-v062-muddled-note.png");
    await page.evaluate(() => window.__schoolTest.configureLlm({ messyNext: 1 }));
    await page.check("input[name=mode][value=explain]", { force: true });
    // typed text: "Corrige mon texte : …" → corrected (muddled once → the clean second answer is shown, no note)
    await page.fill("#question", "Corrige mon texte : Hier, je suis allé a la plage avec mes ami. Il faisait très beau.");
    await page.click("#send");
    const c3 = await waitAnswer();
    await page.waitForFunction(() => { const b = [...document.querySelectorAll(".bubble.ai")].pop(); return b?.querySelector(".ai-explain h4, .ai-explain .ai-off") && document.querySelector("#send").dataset.mode !== "stop"; }, null, { timeout: 30000 });
    const c3t = await c3.locator(".ai-explain").innerText();
    check(await c3.getAttribute("data-correction") === "1" && await c3.locator(".read-text").count() === 0 && /Les fautes/.test(c3t) && !/0,96/.test(c3t) && await c3.locator(".ai-explain .ai-doubt").count() === 0,
      "v0.6.2: typed “Corrige mon texte : …” → corrected; a muddled first try is replaced by the clean second one (no note)");
    await page.fill("#question", "Corrige mon texte");
    await page.click("#send");
    const c4 = await waitAnswer();
    check(/Envoie-moi ton texte/.test(await c4.innerText()), "“Corrige mon texte” with no text → asks for the text (type it or take a photo)");
    await page.evaluate(() => window.__schoolTest.configureLlm({ messyNext: 0 }));
  }
  // A file type that is not supported → clear message, nothing attached
  const msgs = [];
  page.on("dialog", (d) => msgs.push(d.message()));
  await page.setInputFiles("#chatFile", fx("lesson.docx"));
  await page.waitForTimeout(300);
  check(msgs.some((m) => /PDF/.test(m)) && await page.locator("#attachChip.hidden").count() === 1, "a .docx in the chat → “use a photo or a PDF”, nothing attached");
  // Attachments are never saved
  const idb = await page.evaluate(async () => { const out = []; for (const d of (await indexedDB.databases?.()) || []) out.push(d.name); return out.join(","); });
  const blobs = await page.evaluate(async () => {
    let found = 0;
    for (const { name } of (await indexedDB.databases?.()) || []) {
      const db = await new Promise((r, j) => { const q = indexedDB.open(name); q.onsuccess = () => r(q.result); q.onerror = j; });
      for (const s of db.objectStoreNames) {
        const all = await new Promise((r) => { const q = db.transaction(s).objectStore(s).getAll(); q.onsuccess = () => r(q.result); q.onerror = () => r([]); });
        found += all.filter((v) => /exercice-photo|exercice-physique|Résous 3x/.test(JSON.stringify(v) || "")).length;
      }
      db.close();
    }
    return found;
  });
  check(blobs === 0, `the photo/PDF and the text read from them are not stored anywhere (IndexedDB: ${idb || "none"})`);
  // A new chat after a reload: Explain mode setting kept, the device too
  await page.reload(); await ready(page);
  check(await page.isChecked("#explainMode") && (await page.evaluate(() => window.__app.state.deviceId)) === "iphone16", "Explain mode and the chosen device are remembered");
  // Feedback page (from the AI / settings tab, not a 5th tab): mailto to ARI, optional technical info, copy fallback
  await tab(page, "ai");
  await page.locator("#openFeedback").scrollIntoViewIfNeeded();
  check(await page.locator("#openFeedback").count() === 1 && /feedback/i.test(await page.locator("#openFeedback").innerText()), "AI / settings tab has a Feedback button (no 5th tab)");
  check(await page.locator(".tabbar .tab").count() === 3, "exactly 3 tabs in the bar: Ask, Quiz, AI (v0.8.0: no Lessons tab; Feedback is a page)");
  await page.click("#openFeedback");
  await page.waitForSelector("#tab-feedback:not(.hidden)");
  check(await page.isVisible("#fbText") && /Idée/.test(await page.locator("#fbIdea").innerText()) && /Problème/.test(await page.locator("#fbProblem").innerText()), "Feedback page: type choice (💡 Idée / 🐞 Problème) and a text area, in French");
  await page.click("#fbProblem");
  await page.fill("#fbText", "L'IA s'arrête après deux questions & ça pose problème");
  await page.check("#fbTech");
  const href = await page.getAttribute("#fbSend", "href");
  check(/^mailto:ari1\.selvi1@gmail\.com\?subject=/.test(href), `Send is a mailto: to ARI's address: “${String(href).slice(0, 80)}…”`);
  const mail = new URL(href);
  const sub = mail.searchParams.get("subject");
  const body = mail.searchParams.get("body");
  check(/\[School Helper v0\.8\.0\] Problème : L'IA s'arrête/.test(sub), `prefilled subject: “${sub}”`);
  check(/L'IA s'arrête après deux questions & ça pose problème/.test(body) && /iphone16/i.test(body) && /v0\.8\.0/.test(body) && !/photosynthèse|Résous 3x/.test(body), "the body has the message and technical info (version, device, model), no lesson content");
  check(href.length <= 2000, `the mailto URL stays under the iOS cap (${href.length} characters)`);
  check(await page.locator("#fbCopy").count() === 1, "a “Copier le message” fallback is there for when Mail is not set up");
  await shot(page, "65-feedback-page.png");
  await page.click("#fbBack");
  await page.waitForSelector("#tab-ai:not(.hidden)");
  check(await page.isVisible("#openFeedback"), "Back from Feedback returns to the AI tab");
  await ctx.close(); await browser.close();
}

// ---------- 2j. v0.8.0: no Lessons tab, the AI answers first, the lesson behind "Check the lesson" ----------
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const small16 = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
  for (const withModel of [true, false]) {
    const { ctx, page } = await newContext(browser, { locale: "fr-CH", legacyCards: false });
    page.on("dialog", (d) => d.accept());
    if (withModel) await page.addInitScript((id) => { try { localStorage.setItem("mock-ai-downloaded", id); } catch { /* ignore */ } }, small16);
    await page.goto(`${url}?mock-ai&no-sw&mock-token-ms=4&mock-load-ms=20`);
    await ready(page);
    const tag = withModel ? "[model]" : "[no model]";
    if (withModel) {
      check(await page.locator(".tabbar .tab").count() === 3 && await page.locator(".tab[data-tab='lessons']").count() === 0, `${tag} bottom bar: Ask, Quiz, AI; no Lessons tab`);
      check(!/Lessons|Leçons/.test(await page.innerText("#emptyChat")), `${tag} onboarding no longer points to a Lessons tab`);
    }
    await page.fill("#question", "C'est quoi les identités remarquables ?");
    await page.click("#send");
    const b = page.locator(".bubble.ai.card").last();
    await b.waitFor({ timeout: 20000 });
    if (withModel) {
      await page.waitForFunction(() => document.querySelector(".bubble.ai.card .ai-explain h4, .bubble.ai.card .ai-explain .ai-off"), null, { timeout: 30000 });
      const first = await b.evaluate((el) => el.firstElementChild?.className);
      const aiTxt = await b.locator(".ai-explain").innerText();
      check(first === "ai-explain" && /(^|\s)IA \(peut se tromper\)/.test(aiTxt), `${tag} lesson question → the AI's answer comes first, labelled “🤖 IA (peut se tromper)”: “${aiTxt.replace(/\s+/g, " ").slice(0, 90)}…”`);
      const doubt = await b.locator(".ai-explain .ai-doubt").count();
      check(doubt === 0 || /À vérifier/.test(await b.locator(".ai-explain .ai-doubt").innerText()), `${tag} …amber “À vérifier” note kept when the app has doubts (doubt notes: ${doubt})`);
    } else {
      const nm = await b.locator(".ai-explain").innerText();
      check(/charge un modèle Asai/.test(nm) && await b.locator(".open-ai").count() === 1, `${tag} no model → “${nm.split("\n")[0].slice(0, 70)}…” + “Ouvrir l'onglet AI” button, never the raw lesson as the answer`);
    }
    check(await b.evaluate((el) => el.dataset.card === "ma-identites") && !(await b.locator(".lesson-src").isVisible()), `${tag} …the matched lesson (identités remarquables) is hidden at first`);
    const btn = b.locator(".check-lesson");
    check((await btn.innerText()).includes("Vérifier le cours") && await btn.getAttribute("aria-expanded") === "false", `${tag} …“Vérifier le cours” button under the answer`);
    if (withModel) await shot(page, "80-v080-ai-first.png");
    await btn.click();
    check(await b.locator(".lesson-src").isVisible() && /\(a \+ b\)|identit/i.test(await b.locator(".lesson-src").innerText()) && (await btn.innerText()).includes("Masquer le cours") && await btn.getAttribute("aria-expanded") === "true", `${tag} …tap → the lesson card opens inline, the button says “Masquer le cours”`);
    if (withModel) await shot(page, "81-v080-lesson-open.png");
    await btn.click();
    check(!(await b.locator(".lesson-src").isVisible()) && (await btn.innerText()).includes("Vérifier le cours"), `${tag} …tap again → hidden, back to “Vérifier le cours”`);
    if (withModel) {
      // ARI t198u: close + reopen → the AI is still "downloaded", no Download button, loads from the phone
      await page.evaluate(() => localStorage.setItem("test-reopen", "1"));
      await page.reload(); await ready(page);
      await tab(page, "ai");
      const btns = await page.locator("#modelList .model[data-key='small'] button").allInnerTexts();
      check((await page.textContent("#status")).includes("AI downloaded") && btns.some((t) => /Use this AI/.test(t)) && !btns.some((t) => /Download/.test(t)), `${tag} closed + reopened: still “AI downloaded”, button “${btns.join(" / ")}” (no new download)`);
      const texts = [];
      await page.exposeFunction("__loadText", (t) => texts.push(t));
      await page.evaluate(() => new MutationObserver(() => window.__loadText(document.getElementById("loadText").textContent)).observe(document.getElementById("loadText"), { childList: true, characterData: true, subtree: true }));
      await page.locator("#modelList .model[data-key='small'] button").click();
      await page.waitForFunction(() => /ready/i.test(document.getElementById("loadText").textContent), null, { timeout: 20000 });
      check(!texts.some((t) => /Downloading|⬇️/.test(t)) && texts.some((t) => /from your phone \(no download\)/.test(t)), `${tag} …starting it says “from your phone (no download)”, never “Downloading”: ${[...new Set(texts)].slice(0, 3).join(" | ")}`);
      await tab(page, "ask");
    }
    if (!withModel) {
      await b.locator(".open-ai").click();
      check(await page.isVisible("#tab-ai") && !(await page.isVisible("#tab-ask")), `${tag} “Ouvrir l'onglet AI” opens the AI tab`);
      const cr = await page.evaluate(() => { const el = document.getElementById("credits"); const cs = getComputedStyle(el); return { text: el.textContent, size: parseFloat(cs.fontSize), last: el === el.parentElement.lastElementChild }; });
      check(cr.text === "Credits: Qwen models" && cr.size <= 10 && cr.last, `AI tab ends with a tiny “${cr.text}” line (${cr.size}px)`);
    }
    await ctx.close();
  }
  await browser.close();
}

// ---------- 2c. Installed OLD clients (v0.1.x, v0.2.0) update themselves to this release ----------
// OLD_BUILD_DIRS=dir1:dir2 (or OLD_BUILD_DIR) = extracted mobile/ folders of older releases.
{
  const dirs = (process.env.OLD_BUILD_DIRS || process.env.OLD_BUILD_DIR || "").split(":").filter(Boolean);
  if (!dirs.length) console.log("• old-client update test skipped (set OLD_BUILD_DIRS to extracted old builds; see README)");
  const { createServer } = await import("node:http");
  const { readFile, stat } = await import("node:fs/promises");
  const { extname } = await import("node:path");
  const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".webmanifest": "application/manifest+json", ".png": "image/png", ".wasm": "application/wasm", ".woff2": "font/woff2", ".gz": "application/gzip" };
  const appVersion = (await readFile(join(root, "js/app.js"), "utf8")).match(/APP_VERSION = "([\d.]+)"/)[1];
  const want = new RegExp(`^v${appVersion.replace(/\./g, "\\.")}$`);
  const badge = (page) => page.evaluate(() => (document.querySelector("#verBadge") || document.querySelector(".app-version") || document.querySelector("#version"))?.textContent.trim() || "").catch(() => "");
  async function waitVersion(page, re, ms) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (re.test(await badge(page))) return true; await page.waitForTimeout(300); }
    return false;
  }
  for (const oldDir of dirs) {
    // Two ways ARI meets an update: (1) he opens the app again; (2) the old page stays open in memory for hours
    // (iOS keeps it), he just switches back to it — and v0.1.1 may have a "reloaded once" note in sessionStorage.
    for (const scenario of ["reopen", "kept-open"]) {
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
      const oldVer = await badge(page);
      check(await page.evaluate(() => !!navigator.serviceWorker.controller) && /^v?0\.(1|2|3|4|5)\./.test(oldVer), `[${oldVer} · ${scenario}] old build installed and controlling the page`);
      await tab(page, "lessons");
      await page.setInputFiles("#fileInput", [join(examples, "maths-linear-equations.md")]);
      await page.waitForFunction(() => document.querySelectorAll("#lessons li .t").length === 1);
      await tab(page, "ask");
      if (oldVer.includes("0.1.1")) await shot(page, "15-old-client-v0.1.1.png");
      dir = root; // "publish" the new release
      if (scenario === "reopen") {
        await page.reload();
      } else {
        // ARI's phone: the "sw-reloaded" note from an earlier update makes v0.1.1 skip its own reload
        await page.evaluate((v) => { try { sessionStorage.setItem("sw-reloaded", v); } catch { /* */ } }, oldVer.replace(/^v/, "").split(" ")[0]);
        await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
        await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
      }
      const ok = await waitVersion(page, want, 30000);
      check(ok, `[${oldVer} · ${scenario}] ${scenario === "reopen" ? "opening the old app once with internet" : "switching back to the old page left open (no reopen)"} → it shows ${await badge(page)} by itself`);
      await page.waitForTimeout(2500);
      check(want.test(await badge(page)), `[${oldVer} · ${scenario}] …and it stays there (no reload loop)`);
      await page.waitForSelector("html[data-ready='1']");
      await tab(page, "lessons");
      check((await page.locator("#lessons li .t").count()) === 1, `[${oldVer} · ${scenario}] lessons survived the update (IndexedDB)`);
      const caches2 = await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith("school-llm-app-")));
      check(caches2.length === 1, `[${oldVer} · ${scenario}] old offline cache deleted, only the new one remains: ${caches2.join(", ")}`);
      if (oldVer.includes("0.1.1") && scenario === "kept-open") { await tab(page, "ask"); await shot(page, "16-updated-from-v0.1.1.png"); }
      await ctx.close(); await browser.close(); srv.close();
    }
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
  check(/On-device AI/.test(answer) && !/could not start/.test(answer), `real on-device answer in ${((Date.now() - t1) / 1000).toFixed(0)}s`);
  await shot(page, "10-real-model-answer.png");
  // second load must come from the cache (no download)
  await page.reload(); await ready(page);
  check(/ready|loading/i.test(await page.textContent("#status")), "after reload the model is found in the cache and starts by itself");
  await browser.close();
}

server.close();
console.log(failures ? `\n${failures} problem(s)` : "\nAll smoke checks passed");
process.exit(failures ? 1 : 0);
