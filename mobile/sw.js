// Service worker: keeps the app working with no internet, and replaces itself when a new version is published.
// release 0.2.0: maths checked by the app, no AI at startup, safe mode, rescue page (?safe=1), guarded updates.
// The file lists below are written by `npm run precache` (scripts/precache.mjs). Do not edit them by hand.
/* PRECACHE-START */
const VERSION = "64a5057d91b2";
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
  "js/boot.js",
  "js/build.js",
  "js/chunking.js",
  "js/errors.js",
  "js/importers.js",
  "js/lang.js",
  "js/llm-worker.js",
  "js/llm.js",
  "js/markdown.js",
  "js/mathengine.js",
  "js/prompts.js",
  "js/quiz.js",
  "js/retrieval.js",
  "js/safe.js",
  "js/store.js",
  "manifest.webmanifest",
  "safe.html",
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

const PREFIX = "school-llm-app-";
const APP_CACHE = `${PREFIX}${VERSION}`;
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
      if ((key.startsWith(PREFIX) && key !== APP_CACHE) || (key.startsWith("school-llm-lazy-") && key !== LAZY_CACHE)) await caches.delete(key);
    }
    await self.clients.claim();
    // We do NOT reload open windows from here. The page decides (at most once per build, never in a loop):
    // two reloaders at once is how reload ping-pong starts. Old copies pick the update up on their next open.
  })());
});

const scopeUrl = new URL(self.registration.scope);
const lazySet = new Set(LAZY.map((p) => new URL(p, scopeUrl).href));

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  // Only our own files. The AI model download (Hugging Face) is cached by WebLLM itself.
  if (req.method !== "GET" || url.origin !== location.origin || !url.href.startsWith(scopeUrl.href)) return;

  // Rescue page (and ?safe=1): always from the network when possible, never the cached app.
  if (req.mode === "navigate" && (url.pathname.endsWith("/safe.html") || /[?&]safe(=|&|$)/.test(url.search))) {
    event.respondWith((async () => {
      try { return await fetch(new URL("safe.html", self.registration.scope), { cache: "no-store" }); } catch {
        return (await caches.match(new URL("safe.html", self.registration.scope).href)) || Response.error();
      }
    })());
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const cache = (await caches.has(APP_CACHE)) ? await caches.open(APP_CACHE) : null; // never re-create a cache the rescue page deleted
      const cached = cache && (await cache.match("./index.html") || await cache.match("./"));
      if (cached) return cached;
      return fetch(req);
    })());
    return;
  }

  event.respondWith((async () => {
    const clean = url.origin + url.pathname;
    // Only this version's cache (and the OCR cache): a file from an older version must never be served.
    const cache = (await caches.has(APP_CACHE)) ? await caches.open(APP_CACHE) : null;
    const hit = (cache && await cache.match(clean, { ignoreSearch: true }))
      || (lazySet.has(clean) && await (await caches.open(LAZY_CACHE)).match(clean));
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && lazySet.has(clean)) {
      const copy = res.clone();
      caches.open(LAZY_CACHE).then((c) => c.put(clean, copy));
    }
    return res;
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "version") event.ports?.[0]?.postMessage({ version: VERSION });
  if (event.data === "skip-waiting") self.skipWaiting();
  // The app asks us to download the photo-reading (OCR) files while on Wi-Fi so they work offline later.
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
