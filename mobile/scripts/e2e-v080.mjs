// v0.8.0 Playwright end-to-end (real app, mock AI, synthetic content only — no book text from a real book):
// no Lessons tab, AI answer first with "Check the lesson" (EN / FR / DE), no-model fallback, credits line,
// and the v0.7.0 book reading, v0.7.1 character filter and v0.7.2 Asai names still working.
// Run: CHROME=/usr/bin/google-chrome node scripts/e2e-v080.mjs [shotsDir]
import { chromium } from "playwright-core";
import { startServer } from "./serve.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const shots = process.argv[2] || join(tmpdir(), "e2e-v080");
mkdirSync(shots, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome" });
const out = [];
const ok = (c, m) => { out.push(`${c ? "PASS" : "FAIL"} ${m}`); };
const iphone = { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1" };

// A synthetic 24-page "book": Lisbeth lives in Nantes, dreams of Mars (places, not characters — v0.7.1).
const para = (who, k) => `<p>${who} regardait l'écran de la classe à Nantes et pensait à son maître, moment ${k}. Il rêvait de Mars et en parlait à ses parents.</p>`;
const story = (title, who, n, start) => Array.from({ length: n }, (_, k) => `<section>${k === 0 ? `<h1>${title}</h1>` : ""}${Array.from({ length: 9 }, (_, j) => para(who, k * 9 + j)).join("")}<footer>${title} | ${start + k}</footer></section>`).join("");
const html = `<html><head><meta charset="utf-8"><style>section{page-break-after:always;font-size:12px} h1{font-size:28px} footer{font-size:8px;margin-top:20px}</style></head><body>
<section><h1>Recueil de test</h1></section><section><h2>Sommaire</h2><p>Nouvelle Vie</p><p>La classe de maitre Moda</p><p>Jour de noces</p><p>Ma main a couper</p></section>
${story("Nouvelle Vie", "Lisbeth", 5, 3)}${story("La classe de maitre Moda", "Emna", 6, 8)}${story("Jour de noces", "Julie", 5, 14)}${story("Ma main a couper", "Paul", 5, 19)}</body></html>`;
const pdf = join(shots, "synthetic-collection.pdf");
{ const p0 = await browser.newPage(); await p0.setContent(html); writeFileSync(pdf, await p0.pdf({ width: "4.7in", height: "7in" })); await p0.close(); }

const server = await startServer(0, "127.0.0.1");
const url = `http://localhost:${server.address().port}/`;
const errors = [];
async function open({ model, locale = "fr-CH" }) {
  const ctx = await browser.newContext({ ...iphone, locale });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message)); page.on("dialog", (d) => d.accept());
  if (model) await page.addInitScript(() => { try { localStorage.setItem("mock-ai-downloaded", "Qwen2.5-0.5B-Instruct-q4f16_1-MLC"); } catch { /* */ } });
  await page.goto(`${url}?mock-ai&no-sw&mock-load-ms=20`);
  await page.waitForSelector("html[data-ready='1']", { timeout: 60000 });
  await page.evaluate(() => {
    window.__reqs = [];
    window.__schoolTest.configureLlm({ instant: true, loadImpl: async (id) => ({ id, worker: null, engine: { mock: true, id, dead: false, interruptGenerate() {}, async unload() {}, async runtimeStatsText() { return ""; },
      chat: { completions: { async create(req) {
        const all = req.messages.map((m) => m.content).join("\n"); const u = req.messages.at(-1).content; window.__reqs.push(u);
        const text = /Phrases d'un livre/.test(u) ? "Emna trouve que la classe de maître Moda avance lentement. Elle en parle à ses parents."
          : /une seule phrase/.test(u) ? "Emna suit la classe de maître Moda à la maison. Elle avance lentement et en parle à ses parents."
          : /relative|Relativ/i.test(all) ? "1. A relative clause adds information about a noun.\n2. It starts after a comma with a relative pronoun such as der, die or das.\n3. The conjugated verb goes to the end: Das ist der Mann, der in Genf wohnt."
          : /Dativ|datif/i.test(all) ? "1. Der Dativ zeigt, wem etwas gegeben wird.\n2. Man fragt mit « Wem? ».\n3. Beispiel: Ich gebe dem Mann das Buch."
          : /identit/i.test(all) ? "1. Les identités remarquables sont trois formules : (a + b)² = a² + 2ab + b², (a − b)² = a² − 2ab + b² et (a + b)(a − b) = a² − b².\n2. On les utilise pour développer ou factoriser vite.\n3. Exemple : (x + 3)² = x² + 6x + 9."
          : "Emna regarde l'écran de la classe (p. 9).";
        return (async function* () { for (const p of text.match(/.{1,12}/gs)) yield { choices: [{ delta: { content: p } }] }; })();
      } } } } }) });
  });
  return { ctx, page };
}
const ask = async (page, q) => { await page.fill("#question", q); await page.click("#send"); };
async function cardFlow(page, q, lang, labels, shotName) {
  const n = await page.locator(".bubble.ai.card").count();
  await ask(page, q);
  await page.waitForFunction((k) => document.querySelectorAll(".bubble.ai.card").length > k, n, { timeout: 30000 });
  const b = page.locator(".bubble.ai.card").last();
  await page.waitForFunction(() => { const x = [...document.querySelectorAll(".bubble.ai.card")].pop(); return x.querySelector(".ai-explain h4, .ai-explain .ai-off, .ai-explain .no-model"); }, null, { timeout: 30000 });
  const first = await b.evaluate((el) => el.firstElementChild.className);
  const ai = (await b.locator(".ai-explain").innerText()).replace(/\s+/g, " ");
  const btn = b.locator(".check-lesson");
  ok(first === "ai-explain" && /(^|\s)(IA|AI|KI) \(/.test(ai) && !(await b.locator(".lesson-src").isVisible()), `[${lang}] “${q}” → AI answer first, lesson hidden: “${ai.slice(0, 80)}…”`);
  ok((await btn.innerText()).includes(labels[0]), `[${lang}] button “${await btn.innerText()}”`);
  if (shotName) { await b.scrollIntoViewIfNeeded(); await page.screenshot({ path: join(shots, `${shotName}.png`) }); }
  await btn.click();
  ok(await b.locator(".lesson-src").isVisible() && (await btn.innerText()).includes(labels[1]) && (await b.locator(".lesson-src").innerText()).length > 40, `[${lang}] tap → lesson shown inline, button “${await btn.innerText()}”`);
  if (shotName) { await btn.scrollIntoViewIfNeeded(); await page.screenshot({ path: join(shots, `${shotName}-expanded.png`) }); }
  await btn.click();
  ok(!(await b.locator(".lesson-src").isVisible()) && (await btn.innerText()).includes(labels[0]), `[${lang}] tap again → lesson hidden`);
}

// 1. With a model: tabs, AI first in EN / FR / DE, Asai names, credits
{
  const { ctx, page } = await open({ model: true });
  ok(await page.locator(".tabbar .tab").count() === 3 && !(await page.locator("[data-tab='lessons']").count()), `tabs: ${(await page.locator(".tabbar .tab").allInnerTexts()).map((t) => t.replace(/\s+/g, "")).join(" / ")}`);
  await cardFlow(page, "C'est quoi les identités remarquables ?", "fr", ["Vérifier le cours", "Masquer le cours"], "v080-iphone-ai-first-fr");
  await cardFlow(page, "How do you form a relative sentence in German?", "en", ["Check the lesson", "Hide lesson"], "v080-iphone-ai-first-en");
  await cardFlow(page, "Was ist der Dativ?", "de", ["Lektion prüfen", "Lektion ausblenden"]);
  ok(!(await page.locator(".bubble.ai.card .ai-explain").allInnerTexts()).some((t) => /Lessons tab|onglet Le/.test(t)), "no answer points to a Lessons tab");
  await page.click("[data-tab='ai']");
  const aiTab = await page.locator("#tab-ai").innerText();
  ok(/Asai p1/.test(aiTab) && /Asai p2/.test(aiTab) && !/Qwen/.test(aiTab.replace("Credits: Qwen models", "")), "v0.7.2 Asai names in the AI tab, no other Qwen text");
  const cr = await page.evaluate(() => { const el = document.getElementById("credits"); return { t: el.textContent, px: parseFloat(getComputedStyle(el).fontSize), last: el === el.parentElement.lastElementChild }; });
  ok(cr.t === "Credits: Qwen models" && cr.px <= 10 && cr.last, `credits footer “${cr.t}” ${cr.px}px at the bottom of the AI tab`);
  await page.locator("#credits").scrollIntoViewIfNeeded(); await page.screenshot({ path: join(shots, "v080-iphone-ai-tab-credits.png") });
  await ctx.close();
}
// 2. No model: short "load an Asai model" note + AI tab button + Check the lesson
{
  const { ctx, page } = await open({ model: false, locale: "en-GB" });
  await ask(page, "How do you form a relative sentence in German?");
  const b = page.locator(".bubble.ai.card").last(); await b.waitFor({ timeout: 30000 });
  const t = (await b.locator(".ai-explain").innerText()).replace(/\s+/g, " ");
  ok(/load an Asai model/.test(t) && !(await b.locator(".lesson-src").isVisible()) && (await b.locator(".check-lesson").innerText()).includes("Check the lesson"), `no model → “${t.slice(0, 90)}…”, lesson hidden, “Check the lesson” shown`);
  await page.screenshot({ path: join(shots, "v080-iphone-no-model.png") });
  await b.locator(".open-ai").click();
  ok(await page.isVisible("#tab-ai"), "“Open the AI tab” opens the AI tab");
  await ctx.close();
}
// 3. v0.7.0 book reading + v0.7.1 character filter, still intact
{
  const { ctx, page } = await open({ model: true });
  await page.setInputFiles("#chatFile", pdf);
  await ask(page, "résume La classe de maître moda");
  await page.waitForSelector(".bubble.book-loaded", { timeout: 60000 });
  const loaded = await page.locator(".bubble.book-loaded").innerText();
  ok(/Livre chargé/.test(loaded) && /4 récits/.test(loaded) && !/Lessons|Leçons/.test(loaded), `book loaded bubble (no Lessons tab mention): ${loaded.replace(/\s+/g, " ").slice(0, 140)}`);
  await page.waitForFunction(() => document.querySelector(".bubble.book-ai .ai-explain h4"), null, { timeout: 60000 });
  const sum = await page.locator(".bubble.book-ai").last().innerText();
  ok(/Résumé — La classe de maitre Moda/.test(sum) && /pages 8–13/.test(sum), `v0.7.0 summary of the right story: ${sum.replace(/\s+/g, " ").slice(0, 120)}`);
  const names = await page.evaluate(async () => { const m = await import("./js/bookmode.js"); return m.storyNames(Array.from({ length: 12 }, (_, k) => `Ce matin-là, Emna regardait l'écran de la classe à Nantes, moment ${k}. Le soir, elle rêvait de la planète Mars et en parlait avec Julie.`).join(" ")); });
  const flat = JSON.stringify(names);
  ok(/Emna/.test(flat) && !/Nantes|Mars/.test(flat), `v0.7.1 characters: ${flat.slice(0, 120)} (no Nantes / Mars)`);
  await ctx.close();
}
ok(!errors.length, `page errors: ${errors.join(" | ") || "none"}`);
console.log(out.join("\n"));
console.log(`${out.filter((l) => l.startsWith("PASS")).length}/${out.length} PASS · screenshots in ${shots}`);
await browser.close(); server.close();
process.exit(out.some((l) => l.startsWith("FAIL")) ? 1 : 0);
