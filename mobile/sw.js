// Service worker: keeps the app working with no internet.
// The file lists below are written by `npm run precache` (scripts/precache.mjs). Do not edit them by hand.
/* PRECACHE-START */
const VERSION = "4d7ab44e58cd";
const LAZY_VERSION = "ec46770cf9de";
const PRECACHE = [
  "./",
  "css/app.css",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "index.html",
  "js/app.js",
  "js/chunking.js",
  "js/importers.js",
  "js/lang.js",
  "js/llm-worker.js",
  "js/llm.js",
  "js/markdown.js",
  "js/prompts.js",
  "js/quiz.js",
  "js/retrieval.js",
  "js/store.js",
  "manifest.webmanifest",
  "vendor/katex/fonts/KaTeX_AMS-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Main-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2",
  "vendor/katex/fonts/KaTeX_Main-Italic.woff2",
  "vendor/katex/fonts/KaTeX_Main-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2",
  "vendor/katex/fonts/KaTeX_Math-Italic.woff2",
  "vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2",
  "vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2",
  "vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Script-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size1-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size2-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size3-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size4-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2",
  "vendor/katex/katex.min.css",
  "vendor/katex/katex.min.js",
  "vendor/mammoth/mammoth.browser.min.js",
  "vendor/pdfjs/pdf.min.mjs",
  "vendor/pdfjs/pdf.worker.min.mjs",
  "vendor/tesseract/tesseract.min.js",
  "vendor/tesseract/worker.min.js",
  "vendor/web-llm/index.js"
];
const LAZY = [
  "vendor/tesseract/core/tesseract-core-lstm.wasm.js",
  "vendor/tesseract/core/tesseract-core-relaxedsimd-lstm.wasm.js",
  "vendor/tesseract/core/tesseract-core-simd-lstm.wasm.js",
  "vendor/tesseract/lang/deu.traineddata.gz",
  "vendor/tesseract/lang/eng.traineddata.gz",
  "vendor/tesseract/lang/fra.traineddata.gz"
];
/* PRECACHE-END */

const APP_CACHE = `school-llm-app-${VERSION}`;
const LAZY_CACHE = `school-llm-lazy-${LAZY_VERSION}`;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    await cache.addAll(PRECACHE.map((p) => new Request(p, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if ((key.startsWith("school-llm-app-") && key !== APP_CACHE) || (key.startsWith("school-llm-lazy-") && key !== LAZY_CACHE)) {
        await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});

const scopeUrl = new URL(self.registration.scope);
const lazySet = new Set(LAZY.map((p) => new URL(p, scopeUrl).href));

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  // Only our own files. The AI model download (Hugging Face) is cached by WebLLM itself.
  if (req.method !== "GET" || url.origin !== location.origin || !url.href.startsWith(scopeUrl.href)) return;

  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);
      const cached = await cache.match("./index.html") || await cache.match("./");
      if (cached) return cached;
      return fetch(req);
    })());
    return;
  }

  event.respondWith((async () => {
    const clean = url.origin + url.pathname;
    const hit = await caches.match(clean, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && lazySet.has(clean)) {
      const copy = res.clone();
      caches.open(LAZY_CACHE).then((c) => c.put(clean, copy));
    }
    return res;
  })());
});

// The app asks us to download the photo-reading (OCR) files while on Wi-Fi so they work offline later.
self.addEventListener("message", (event) => {
  if (event.data === "warm-lazy") {
    event.waitUntil((async () => {
      const cache = await caches.open(LAZY_CACHE);
      for (const href of lazySet) {
        if (!(await cache.match(href))) {
          try { const res = await fetch(href); if (res.ok) await cache.put(href, res); } catch { /* try again next time */ }
        }
      }
    })());
  }
});
