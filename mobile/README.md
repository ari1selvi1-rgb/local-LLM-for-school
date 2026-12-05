# 📱 Local LLM for school — iPhone / phone version

The same study helper as the computer version, but as a web app you install on your iPhone
(no Mac, no App Store). **The AI runs on the phone itself**, on its graphics chip (WebGPU).
After the first download it works with no internet at all.

> ⚠️ **Do not trust the answers 100%.** The phone AI is even smaller than the computer one,
> so it makes more mistakes, especially in maths. Every answer shows the lesson passages it used: check them.

| First open | Lessons | AI answer (dark mode) | Quiz |
|---|---|---|---|
| ![](../docs/mobile/01-first-open.png) | ![](../docs/mobile/03-lessons.png) | ![](../docs/mobile/07-ai-answer-dark.png) | ![](../docs/mobile/08-ai-quiz-dark.png) |

<sub>Screenshots from automated tests in an iPhone-sized browser. The AI answer in them is a test stand-in (“mock”), not a real model answer.</sub>

## What it does

- 📥 **Add lessons**: PDF, Word (`.docx`), text / Markdown files, pasted text, or a **📷 photo of your notes** (the text is read on the phone with OCR; French, German, English).
- 💬 **Ask** with 4 modes: *Explain*, *Step by step*, *Simply*, *Check my work*. Answers cite `[1]`, `[2]`… and you can open the lesson passages they came from.
- 🌍 Answers in the language of your question (French, German or English).
- 🧮 Maths shown properly (KaTeX).
- 📝 **Quiz & flashcards** from a lesson, made by the AI, or fill-in-the-blank flashcards with no AI.
- 🔎 **No AI on this device?** You still get search: the matching parts of your lessons, highlighted.
- 🌙 Dark mode, iPhone notch / home-bar safe, works on iPad and computers too.

## Install on iPhone (once it is published)

1. Open the app link in **Safari** (not Chrome) on the iPhone.
2. Tap **Share** (the square with the arrow) → **Add to Home Screen** → **Add**.
3. Open **School LLM** from the home screen (important: the home-screen app has its own storage, separate from Safari).
4. Go to the **AI** tab, pick **Small & fast** (280 MB) or **Better answers** (870 MB) and tap **Download**, on Wi-Fi. Keep the app open until it says *The AI is ready*.
5. Add your lessons in the **Lessons** tab. From now on everything works in airplane mode.

### Requirements

- **iOS / iPadOS 26 or newer** (that is when Safari got WebGPU, which the AI needs). On older iOS the app still opens, but only in search-only mode.
- Free storage: about **0.5 GB** for the small AI, **1.2 GB** for the better one (plus your lessons and ~25 MB for the app and photo reading).
- Memory: the small AI needs ~1 GB while running (most iPhones from the last few years); the better one ~1.7 GB (best on iPhone 15 Pro, 16, 17 or an iPad with 8 GB).
- **Wi-Fi for the first AI download only.**

## The two AI models

| Choice | Model | Download | Memory while running |
|---|---|---|---|
| Small & fast | Qwen2.5-0.5B-Instruct (4-bit, MLC) | ~280 MB | ~0.95 GB |
| Better answers | Qwen2.5-1.5B-Instruct (4-bit, MLC) | ~870 MB | ~1.65 GB |

Both are open models from Alibaba's Qwen team (Apache-2.0), good at French and German for their size, run with
[WebLLM](https://github.com/mlc-ai/web-llm). If a device's GPU has no 16-bit float support, the app automatically uses
the 32-bit build of the same model (`q4f32_1`). The model files come from Hugging Face (`huggingface.co/mlc-ai`) and the
small model engine file from `raw.githubusercontent.com/mlc-ai/binary-mlc-llm-libs`, **the first time only**; WebLLM keeps
them in the browser cache. You can delete them in the **AI** tab.

## Privacy

- No account, no server, no tracking, no analytics, no ads.
- Lessons, questions and answers are stored only on the device (IndexedDB) and never sent anywhere.
- The only network requests are: the app files themselves, and the one-time AI model download from Hugging Face / GitHub.
- **AI tab → Delete all my data** removes lessons and settings; **Delete downloaded AI** removes the model.

## Known limits (honest list)

- **Not yet tested on a real iPhone.** Everything was tested in desktop Chrome with an iPhone-sized screen (see below). The first real-iPhone try may show problems, especially memory with the *Better* model.
- Phone answers are slower than on a computer: expect a few seconds before the first word and then reading-speed text on a recent iPhone; older ones are slower.
- iOS can close the app in the background, and then the AI has to be reloaded into memory (a few seconds, no new download).
- iOS may delete website data if the phone runs very low on storage or if the home-screen app is not opened for a long time; then the AI must be downloaded again. The app asks iOS to keep its data (“persistent storage”) but iOS decides.
- Scanned PDFs (pictures of pages, no text inside) can't be read: take photos and use *Photo of notes*.
- Photo reading (OCR) works best on clear, printed or neat handwriting; messy handwriting gives poor text.
- The phone models are small: they are fine for explanations and simple maths, weaker at long calculations.

## What has been tested

- 22 unit tests (`npm test`): chunking, BM25 search in FR/DE/EN, prompts and language detection, quiz cleaning,
  offline flashcards, Markdown/maths rendering, real PDF and Word files, text encodings, offline file list.
- 20 browser checks (`npm run smoke`, headless Chrome, iPhone screen size and iPhone user agent): no-WebGPU fallback,
  import of PDF + Word + Markdown + pasted text + a photo (real OCR, French), search-only answers, flashcards,
  offline reload with the service worker, offline OCR, and the full AI flow with a fake model (streaming, KaTeX, citations, AI quiz).
- The **real** small model (Qwen2.5-0.5B, `q4f32_1` build) was downloaded from Hugging Face, loaded on Chrome's
  *software* WebGPU (SwiftShader, no real graphics chip) and found again in the cache after a reload. Generating an answer
  on that CPU-emulated GPU did not finish (the emulated GPU gave up after ~6 minutes), so **real answers have not yet been
  produced on any real GPU or iPhone**.

## For developers

Everything is plain HTML/CSS/JavaScript (ES modules), no build step. Libraries are copied into `vendor/` and committed, so the
folder can be served as-is by any static host.

```bash
cd mobile
npm ci                 # only needed for tests / re-vendoring
npm test               # unit tests: chunking, search, prompts, quiz, PDF/Word/text import, offline file list
npm run serve          # http://localhost:8080/  (WebGPU + service workers need localhost or https)
npm run smoke          # headless Chrome, iPhone screen: no-WebGPU fallback, imports, OCR, offline, mock AI, screenshots
npm run smoke -- --real-ai   # also downloads the real small model and runs it on Chrome's software GPU (slow)
npm run vendor         # after updating a library in package.json: copy it into vendor/
npm run precache       # after changing ANY app file: update the offline file list in sw.js (tests check this)
```

| File | What it does |
|---|---|
| `index.html`, `css/app.css` | Mobile-first UI, 4 tabs, safe-area/notch handling, dark mode |
| `js/app.js` | UI logic, imports, ask / quiz / AI tabs |
| `js/llm.js`, `js/llm-worker.js` | WebLLM engine in a Web Worker, model list, WebGPU check, `?mock-ai` test mode |
| `js/chunking.js`, `js/retrieval.js` | Same chunking + BM25 search as the computer version, in JavaScript |
| `js/prompts.js`, `js/lang.js` | Prompts (shorter for phones) + FR/DE/EN detection so the AI answers in the right language |
| `js/importers.js` | PDF (pdf.js), Word (mammoth), text; OCR is Tesseract.js in `app.js` |
| `js/store.js` | IndexedDB storage of lessons and passages |
| `sw.js` | Service worker: saves ~10 MB of app files at install; the ~17 MB OCR files on first use or right after the AI download |
| `manifest.webmanifest`, `icons/` | Home-screen app name, icons |

`?mock-ai` in the address replaces the AI by a fake one (used by the automated tests). `?no-sw` disables the service worker.

### Publishing (GitHub Pages) — prepared, NOT switched on

`.github/workflows/pages-mobile.yml` can publish this folder to
`https://ari1selvi1-rgb.github.io/local-LLM-for-school/` (base path `/local-LLM-for-school/`; the app uses only relative
paths so it works there). It does nothing by itself: it only runs when started by hand in the **Actions** tab with
the word `PUBLISH`, and only after **Settings → Pages → Source: GitHub Actions** has been switched on. Publishing makes
the app public (anyone with the link can open it; their lessons stay on their own phone).

## Licenses of included libraries

WebLLM (Apache-2.0), pdf.js (Apache-2.0), mammoth (BSD-2-Clause), Tesseract.js + core (Apache-2.0),
Tesseract language data (Apache-2.0 data, packaged by @tesseract.js-data under MIT), KaTeX (MIT). Their license files are in `vendor/`. Models: Qwen2.5 (Apache-2.0).
