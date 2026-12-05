// Copy the browser libraries the app needs from node_modules into ./vendor.
// The app never loads code from a CDN at runtime; only the AI model weights are downloaded (once).
// Run: npm install && npm run vendor
import { cpSync, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const nm = join(root, "node_modules");
const out = join(root, "vendor");
const copy = (from, to) => {
  const src = join(nm, from);
  if (!existsSync(src)) throw new Error(`missing ${from} - run npm install first`);
  mkdirSync(dirname(join(out, to)), { recursive: true });
  cpSync(src, join(out, to), { recursive: true });
};

rmSync(out, { recursive: true, force: true });
copy("@mlc-ai/web-llm/lib/index.js", "web-llm/index.js");
copy("@mlc-ai/web-llm/LICENSE", "web-llm/LICENSE");
copy("pdfjs-dist/build/pdf.min.mjs", "pdfjs/pdf.min.mjs");
copy("pdfjs-dist/build/pdf.worker.min.mjs", "pdfjs/pdf.worker.min.mjs");
copy("pdfjs-dist/LICENSE", "pdfjs/LICENSE");
copy("mammoth/mammoth.browser.min.js", "mammoth/mammoth.browser.min.js");
copy("mammoth/LICENSE", "mammoth/LICENSE");
copy("tesseract.js/dist/tesseract.min.js", "tesseract/tesseract.min.js");
copy("tesseract.js/dist/worker.min.js", "tesseract/worker.min.js");
copy("tesseract.js/LICENSE.md", "tesseract/LICENSE.md");
for (const f of ["tesseract-core-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js", "tesseract-core-relaxedsimd-lstm.wasm.js"]) copy(`tesseract.js-core/${f}`, `tesseract/core/${f}`);
copy("tesseract.js-core/LICENSE", "tesseract/core/LICENSE");
for (const lang of ["eng", "fra", "deu"]) copy(`@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`, `tesseract/lang/${lang}.traineddata.gz`);
// KaTeX is shared with the desktop version
cpSync(join(root, "..", "static", "vendor", "katex"), join(out, "katex"), { recursive: true });
console.log("vendor/ ready:", readdirSync(out).join(", "));
