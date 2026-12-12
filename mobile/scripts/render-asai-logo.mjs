import { chromium } from "/workspace/school-v070/mobile/node_modules/playwright-core/index.mjs";
import { readFileSync } from "node:fs";
const jobs = JSON.parse(readFileSync("/tmp/asai-png-jobs.json", "utf8"));
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
for (const [svg, px, out] of jobs) {
  const pg = await b.newPage({ viewport: { width: px, height: px }, deviceScaleFactor: 1 });
  const s = svg.replace('width="1024" height="1024"', `width="${px}" height="${px}"`);
  await pg.setContent(`<html><body style="margin:0;background:#161920"><div style="width:${px}px;height:${px}px">${s}</div></body></html>`);
  await pg.screenshot({ path: out });
  await pg.close();
}
await b.close();
