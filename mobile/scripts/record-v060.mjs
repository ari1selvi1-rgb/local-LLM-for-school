// Click-through video of v0.6.0 (📎 photo of a problem, Explain mode, PDF), with the FAKE AI. Usage: node scripts/record-v060.mjs <url> <outDir>
import { chromium } from "playwright-core";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fx = (n) => join(root, "tests", "fixtures", n);
const [url = "http://localhost:38993/", out = "/tmp/rec"] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome" });
const ctx = await browser.newContext({
  viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "fr-CH",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  recordVideo: { dir: out, size: { width: 393, height: 852 } },
});
await ctx.addInitScript(() => localStorage.setItem("mock-ai-downloaded", "Qwen2.5-0.5B-Instruct-q4f16_1-MLC"));
const page = await ctx.newPage();
page.on("dialog", (d) => d.accept());
const pause = (ms) => page.waitForTimeout(ms);
const lastExplained = () => page.waitForFunction(() => [...document.querySelectorAll(".bubble.ai")].pop()?.querySelector(".ai-explain .meta, .ai-explain .ai-off"), null, { timeout: 60000 });
const answers = () => page.locator(".bubble.ai .answer-meta").count();
const waitMore = (k) => page.waitForFunction((k) => document.querySelectorAll(".bubble.ai .answer-meta").length > k, k, { timeout: 60000 });
const type = async (t) => { await page.click("#question"); await page.keyboard.type(t, { delay: 45 }); };
await page.goto(`${url}?mock-ai&no-sw&mock-token-ms=18&mock-load-ms=600`);
await page.waitForSelector("html[data-ready='1']");
await pause(1500);
// 1. Choose the device on the AI tab
await page.click(".tab[data-tab='ai']"); await pause(1200);
await page.locator("#deviceBox").scrollIntoViewIfNeeded(); await pause(800);
await page.selectOption("#deviceSel", "ipadm"); await pause(1500);
await page.locator(".model").last().scrollIntoViewIfNeeded(); await pause(2000);
await page.locator("#deviceBox").scrollIntoViewIfNeeded(); await pause(600);
await page.selectOption("#deviceSel", "iphone16"); await pause(2200);
await page.locator(".model").first().scrollIntoViewIfNeeded(); await pause(2000);
await page.click(".tab[data-tab='ask']"); await pause(1000);
// 2. 📎 attach a photo of an exercise
await page.click("#attach").catch(() => {});
await page.setInputFiles("#chatFile", fx("exercice-photo.jpg"));
await page.waitForSelector("#attachChip:not(.hidden)"); await pause(1800);
let k = await answers();
await page.click("#send");
await waitMore(k); await pause(1500);
const last = () => page.locator(".bubble.ai").last();
await last().locator(".read-text summary").click().catch(() => {}); await pause(2000);
await last().scrollIntoViewIfNeeded(); await page.mouse.wheel(0, 400); await pause(2500);
// 3. Explain mode on → the AI explains the app's checked steps
await page.check("#explainMode", { force: true }); await pause(1200);
k = await answers();
await type("Résous 2x + 3 = 11");
await page.click("#send");
await waitMore(k); await lastExplained(); await pause(800);
for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 260); await pause(700); }
await pause(1500);
// 3b. a system of inequalities: solved by the app (intersection), then explained by the AI, labelled "peut se tromper"
k = await answers();
await type("Résous 2x-1>3 et x+4<=9");
await page.click("#send");
await waitMore(k); await lastExplained(); await pause(800);
for (let i = 0; i < 7; i++) { await page.mouse.wheel(0, 260); await pause(700); }
await pause(1500);
// 4. 📎 a PDF worksheet (physics) with a typed question
await page.setInputFiles("#chatFile", fx("exercice-physique.pdf"));
await page.waitForSelector("#attachChip:not(.hidden)"); await pause(800);
await type("Aide-moi pour cet exercice");
k = await answers();
await page.click("#send");
await waitMore(k); await lastExplained(); await pause(800);
for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 260); await pause(700); }
await pause(1500);
// 5. Feedback page (from the AI tab)
await page.click(".tab[data-tab='ai']"); await pause(800);
await page.locator("#openFeedback").scrollIntoViewIfNeeded(); await pause(1200);
await page.click("#openFeedback"); await pause(1000);
await page.click("#fbProblem"); await pause(600);
await page.click("#fbText");
await page.keyboard.type("L'IA s'arrête après deux questions.", { delay: 35 });
await page.check("#fbTech"); await pause(1500);
await page.locator("#fbSend").scrollIntoViewIfNeeded(); await pause(2000);
const video = page.video();
await ctx.close();
console.log(await video.path());
await browser.close();
