// Quick check of the published app (iPhone screen size, real GitHub Pages URL). Usage: node scripts/live-smoke.mjs [url] [expectedBuild6]
import { chromium } from "playwright-core";
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const url = process.argv[2] || "https://ari1selvi1-rgb.github.io/local-LLM-for-school/";
const want = process.argv[3] || "";
const iPhone = { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: "fr-CH",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1" };
let failures = 0;
const check = (ok, what) => { console.log(`${ok ? "✔" : "✖"} ${what}`); if (!ok) failures++; };
const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext(iPhone);
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const ready = () => page.waitForSelector("html[data-ready='1']", { timeout: 30000 });
await page.goto(url); await ready();
const ver = (await page.textContent(".app-version")).trim();
check(new RegExp(`^v0\\.5\\.1 · ${want || "[0-9a-f]{6}"}$`).test(ver), `live header shows ${ver}`);
await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 }).catch(() => {});
check(await page.evaluate(() => !!navigator.serviceWorker.controller), "service worker installed and controls the page");
await page.fill("#question", "Du coup si j'ai (5-3)^2 c'est égale à quoi en utilisant les identités remarquables?");
await page.click("#send");
await page.waitForSelector(".bubble.ai.math", { timeout: 15000 });
const t = (await page.innerText(".bubble.ai.math")).replace(/[−–]/g, "-").replace(/\s+/g, "");
check(/25-30\+9=4/.test(t) && /Calculvérifiéparl'app/.test(t), "(5-3)^2 answered on the live site: 25 − 30 + 9 = 4, checked by the app (no AI)");
await page.screenshot({ path: process.env.SHOT || "/tmp/live-maths.png" });
for (const [q, re, id] of [
  ["How do you form a relative sentence in German?", /Das ist der Mann, der in Genf wohnt/, "Relativsatz card"],
  ["Explique moi les temps du récit en français?", /Passé simple[\s\S]*Imparfait/, "temps du récit card"],
  ["Mais quelle temps on utilise pour un récit?", /(imparfait|Imparfait)/, "temps du récit card (3rd phrasing)"],
]) {
  const n = await page.locator(".bubble.ai").count();
  await page.fill("#question", q);
  await page.click("#send");
  await page.waitForFunction((k) => document.querySelectorAll(".bubble.ai").length > k, n, { timeout: 15000 });
  const b = page.locator(".bubble.ai").nth(n);
  check(await b.evaluate((el) => el.classList.contains("card")) && re.test(await b.innerText()), `“${q}” → ${id} on the live site`);
}
for (const name of ["lessons", "quiz", "ai", "ask"]) {
  await page.click(`.tab[data-tab='${name}']`);
  check(await page.isVisible(`#tab-${name}`), `tab ${name} opens`);
}
check(await page.locator("input[name=mode]").count() >= 4, "mode chips present");
await ctx.setOffline(true);
await page.reload(); await ready();
check(/v0\.5\.0/.test(await page.textContent(".app-version")), "offline reload works (served by the service worker)");
await ctx.setOffline(false);
const p2 = await ctx.newPage();
await p2.goto(url + "?safe=1");
await p2.waitForTimeout(2500);
check(/rescue page/i.test(await p2.innerText("body")), `?safe=1 → rescue page (${p2.url().split("/").pop()})`);
check(errors.length === 0, `no page errors${errors.length ? ": " + errors.join(" | ") : ""}`);
await browser.close();
console.log(failures ? `\n${failures} problem(s)` : "\nall live checks passed");
process.exit(failures ? 1 : 0);
