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

## The AI models

| Choice | Model | Download | Memory while running | Where |
|---|---|---|---|---|
| Small & safe (default) | Qwen2.5-0.5B-Instruct (4-bit, MLC) | ~280 MB | ~0.95 GB | every iPhone with WebGPU |
| Smarter (big), recommended on 8 GB iPhones | Qwen2.5-1.5B-Instruct | ~870 MB | ~1.65 GB | iPhone 15 Pro / 16 / 17, iPad |
| Qwen 3.5 light (0.8B, new) | Qwen3.5-0.8B | ~450 MB | ~1.65 GB | iPhone 15 Pro / 16 / 17, iPad |
| Smartest (iPad only) | Qwen3.5-4B | ~2.4 GB | ~3.9 GB (16-bit GPUs only) | iPad with M1 or newer |
| Strong (iPad only) | Qwen3-4B | ~2.3 GB | ~3.45 GB (16-bit GPUs only) | iPad with M1 or newer |

The *Smarter* model asks for confirmation first: only on an iPhone with 8 GB of memory (iPhone 15 Pro, 16 or 17).
If iOS closes the app while it is working, the next open shows a safe-mode box and goes back to the small model.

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
- Scanned *lesson* PDFs (pictures of pages) can't be read: take photos and use *Photo of notes*. (Scanned *books* are read with OCR, slowly: see 0.5.0.)
- Photo reading (OCR) works best on clear, printed or neat handwriting; messy handwriting gives poor text.
- The phone models are small: they are fine for explanations and simple maths, weaker at long calculations.

## Version 0.6.0 — 📎 photo/PDF in the chat, Explain mode, device picker, Qwen 3.5 (local build, not published yet)

- **📎 Attach a photo or a PDF of an exercise in the chat.** It is read on the device (OCR for photos, the PDF text layer, or OCR for scanned PDFs), shown in "Ce que j'ai lu (vérifie)", and **never saved**. Then the same order as typed questions: (1) the app's own checker (maths, physics, systems of inequalities, even when written on several lines), with every step; (2) a lesson card; (3) only then the AI, with the text that was read. A .docx is refused with a hint (use a photo or a PDF).
- **🧠 Explain mode** (remembered): after a calculation the app checked, the AI explanation starts by itself and must give real steps (a one-liner is asked again once). After a complete lesson card it does **not** start by itself (the button is there).
- **The AI is never hidden** (from 0.5.3): always labelled "🤖 IA (peut se tromper)", with an amber "⚠️ À vérifier" note when the app has doubts, and the app's verified result named when the AI gives another one. Only blank or garbage output is left out, with the reason.
- **Device picker** (AI tab): choose your iPhone/iPad; the app shows only the models that fit its memory. iPhones with 8 GB: small, 1.5B and Qwen3.5-0.8B. iPads with M1 or newer also get Qwen3.5-4B and Qwen3-4B (with a memory warning first; refused on GPUs without 16-bit floats, where the 32-bit build would need ~4.3–4.7 GB of the ~5 GB iPadOS allows).
- **Why the 1.5B stays the recommended iPhone model, not Qwen3.5-0.8B:** Qwen's published scores for the 1.5B are higher (MMLU-Pro 32.4 vs 29.7, MMLU-Redux 50.7 vs 48.5, and much higher in maths, GSM8K 73.2 vs about 35). The 0.8B is offered as a lighter download (~450 MB instead of ~870 MB). On iPad, Qwen3.5-4B is recommended (MMLU-Pro 79.1 vs 74.0 for Qwen3-4B-2507) and Qwen3-4B is the fallback with 0.45 GB more headroom.
- **Qwen 3 / 3.5 support in the bundled WebLLM:** the models use the ChatML ("qwen2") template; "thinking" is switched off with `enable_thinking: false` (Qwen3.5 does not understand the `/no_think` text; Qwen3 gets both). Thinking tags are stripped if they appear anyway.
- The 0.5.2 safety caps apply to every model: prompt ≤ 900 tokens (2000 for the 4B models on iPad), small prefill steps, one AI job at a time, one automatic light-mode reload after a GPU "device lost".
- **✉️ Feedback** (from the AI / settings tab, not a 5th tab): the student picks 💡 Idée or 🐞 Problème, writes a message, and can attach technical info (app version and build, chosen model, device, system, last AI error). Send opens a `mailto:` to the address set in one constant in `js/feedback.js` (currently ari1.selvi1@gmail.com). Nothing is sent by the app itself — no server, no form service. If Mail is not set up, “Copier le message” copies the text. The mailto URL is kept under 2 000 characters so it still opens on iOS. FR default, with EN and DE.
- **Longer, more detailed answers on the bigger models** (ARI, 8 Dec): the answer size follows the model. Qwen2.5 1.5B / Qwen3.5 0.8B: 120–250 words in chat with a fixed plan (**L'idée principale**, **Explication** with the why, **Exemple**, **À retenir**), 180–300 words in Explain mode, steps with the calculation written out; the 4B models (iPad/computer): 250–450 words plus **Erreur fréquente**. Answer limits: 1000 / 1200 tokens (1.5B), 1400 / 1600 (4B). **The 0.5B keeps its previous prompts and limits word for word** (600 / 900): asked for more, the real 0.5B got shorter and more wrong. Measured on the real Qwen2.5 1.5B (4-bit, 3 seeds): chat answers about 127 → 233 words, verified-maths explanations about 180 → 207 words; the app's checks flagged 5/30 before and 4/30 after. Answers to questions with no lesson card are still often wrong in their facts, before and after: they keep the amber “pas dans les fiches de l'app : vérifie dans ton cours”.
- Memory: only the answer grows, not the prompt (the 900 / 2000 / 650-token caps stay). WebLLM reserves the KV cache for the whole context window at load, so a longer answer needs no extra GPU memory; `answerBudget()` keeps prompt + answer inside the window, and light mode (after a GPU crash) caps answers at 900 tokens.
- A doubtful free answer (twice a non-answer) is now shown with the amber note instead of “nothing shown”; only empty or garbage output is left out. The card check no longer mistakes the plan's bold headings (“**La règle, étape par étape** :”) for invented examples.
- **Not tested on a real iPhone or iPad yet**, in particular the Qwen3.5 models: they were tested with the fake AI and the request format only.

## Version 0.5.2 — hotfix: the small AI on iPhone (GPU stops, explanations always hidden)

- **ARI's iPhone (v0.5.1, Qwen2.5-0.5B):** after the factorising method, “Explique-moi autrement (IA)” showed the
  “puce graphique a arrêté l'IA” error, twice; on other cards the AI was nearly always hidden (orange warning).
- **Cause 1 — prompt too long:** v0.5.1 sent the card *plus every section shown* (the new method with 4 worked examples)
  to the AI: ~1380 tokens for the identities card, 46 % more than the biggest prompt that ever ran in 0.5.0 (~940).
  Now the AI gets the rule + only the last section shown, within a token budget: every card's explain prompt is
  ≤ 900 (estimated; real Qwen tokenizer max ≈ 760). All prompts are capped centrally too (`js/budget.js`).
- **Cause 2 — twice:** after an error the button came back and a second tap added a *second* box. Now one box per
  answer, a double tap does nothing, and one generation runs at a time.
- **Device lost:** the AI is reloaded ONCE in a light mode (context 2048, prefill 256, prompts ≤ 650 tokens), then
  if it fails again ONE error is shown — and it no longer tells someone already on the 0.5B to “use the 0.5B”.
- **Cause 3 — always hidden:** the “foreign concept” check treated ordinary words (valeur, méthode, opération,
  solution, résultat…) as concepts from other cards. On 50 real Qwen2.5-0.5B answers (run on a computer,
  `tests/fixtures/qwen05-card-explanations.json`) the 0.5.1 rules showed 13, 0.5.2 shows 37; wrong German / wrong tense
  examples stay hidden. When an explanation is not shown after a complete card or calculation, a small grey line
  “IA indisponible pour cette question” replaces the big orange warning (the reason is under “Pourquoi ?”).
- The AI never runs by itself after a card: only when you tap the button.

## Version 0.5.1 — hotfix: real methods instead of dead ends

- **ARI's bug (iPhone, v0.5.0 · 44382b):** “Comment factoriser avec une identité remarquable ?” got the card's
  “J'ai déjà montré tout ce que ma fiche dit…” plus a hidden AI explanation: a dead end. Now a *how* question
  (comment, méthode, factoriser, développer, étapes… or the *Step by step* chip) shows the card's **step-by-step method**:
  how to read the identities backwards, find $a$ and $b$, check the middle term $2ab$, check by expanding, 4 worked
  examples ($x^2+6x+9$, $4x^2-12x+9$, $4x^2-9$, $25-x^2$) and the common mistakes.
- **Factoriser with steps** (maths engine, no AI): “factorise 9x^2-16” → spot the two squares, $a = 3x$, $b = 4$, difference
  of squares, result, check by expanding. $25 - x^2$ now gives $(5-x)(5+x)$.
- **Never a dead end:** asking again after everything was shown gives a **new worked example solved by the app** (with every
  step, “checked by the app”), or the card again point by point — never “J'ai déjà montré tout…”.
- **Audit:** only 4 of the 404 cards had extra sections, so a follow-up on almost any card hit the dead end. Methods with worked
  examples were added for the main maths cards (identités, développer/factoriser, équations 1er/2e degré, systèmes, fractions,
  Pythagore, puissances) and physics cards (poids/masse, MRU, MRUA, masse volumique, lois de Newton), in `js/pack/methods.js`.
  They are added after the search index is built, so they never change which card a question finds.
- Still not tested with the real AI model on an iPhone: everything above is deterministic (no AI) and tested with the fake AI.

## Version 0.5.0 — the app checks physics itself, honest AI, book PDFs, new icon

- **Physics solver with no AI** (`js/physics.js`): weight P = m·g on Earth, Moon and the planets, universal gravitation, planet mass from g and R
  (Earth ≈ 5,97·10²⁴ kg), g at altitude, density, speed, MRUA / free fall, F = m·a. French/English steps, labelled “checked by the app, no AI”.
  “Le poids de la Terre” explains that a planet's weight isn't defined on its own, then computes its mass (and the Sun's pull on Earth ≈ 3,5·10²² N).
  New card *Masse de la Terre / des planètes* (now 404 cards).
- **Follow-ups stay on the topic**: “Du coup elle est égal à quoi ?” stays on the previous card/answer and shows the part that answers it.
- **AI quality filter** (`js/aicheck.js`): too short, only a question, an echo, concepts that aren't on the card, wrong numbers → hidden, with an honest sentence.
  “Ask the AI anyway” retries once and then says it couldn't answer (never shows “POURQUOI ?”).
- **Book PDF import** (`js/book.js`, `js/bookui.js`, fully offline): chapters from the PDF bookmarks, else from headings (Chapitre/Chapter/Kapitel, roman numerals, numbered, big fonts),
  chapter list you can fix by hand (mark a start, remove, split every 10 pages), per-chapter extractive summary quoted from the book with page numbers,
  characters, places and key terms, optional labelled AI rewording from those sentences only, questions in the chat (“résume le chapitre 3”, “qui est Pangloss ?”, “quels sont les chapitres ?”).
  Pages are stored page by page in IndexedDB (big books don't sit in memory). Scanned books use the OCR (slow, warned first, stoppable).
  Tested on real public-domain PDFs (Candide: 30 chapters + préface; Alice: 12; Effi Briest in German: 36).
- **New icon** (`scripts/make-icon.py`): white M on blue crossed out in red crayon, “School can't reach this”. iPhone keeps the old Home Screen icon until the app is removed and added again.

## Version 0.4.0 — M1 maturité level, all subjects

- **403 built-in lesson cards** (was 115) at Geneva M1 maturité level, French + English text:
  Maths 92 (niveau avancé: functions, polynomials, inequalities, systems, trigonometry, vectors, sequences, probability, logic, sets…),
  Allemand 51, Français 46, Chimie 40, Physique 26, Anglais 25, Biologie 24, Histoire 21, Géographie 17,
  Latin 14, Italien 13, Informatique 13, Économie & droit 12, Philosophie 9.
  Sources: École Moser “Programme des cours de maturité 11e à M3” (2021) and the Collège de Genève plan d'études (MA1/MA2).
- **Maths engine (checked by the app, no AI):** inequalities with a sign table, 2×2 and 3×3 systems (incl. no / infinitely many solutions),
  absolute-value equations, exact trig values (sin 150° = ½), degree ↔ radian conversion, factoring ax²+bx+c with a ≠ 1 via Δ — all with French steps.
- **Lessons tab:** subject chips (with counts) and an instant search box.
- **Better retrieval:** FR/EN/DE/IT synonyms, subject words (“en bio”, “in physics”…), follow-ups stay on the same subject,
  off-topic questions (“who won the world cup?”) are not forced onto a card.

## Version 0.3.0 — real lesson knowledge

- **Built-in lesson pack: 115 checked cards** for GE 11 at École Moser (French and English text):
  German 35 (Hauptsatz/Nebensatz, Relativsätze, Akkusativ/Dativ, Perfekt/Präteritum, Modalverben, V2, weil/dass/obwohl,
  adjective endings, vocab…), French 29 (nature/fonction, conjugaison, accords du participe passé, figures de style,
  types de texte, **temps du récit**…), Maths 26 (identités remarquables, équations, fonctions affines, Pythagore, Thalès,
  puissances, pourcentages, statistiques…), Chemistry 25 (atome, tableau périodique, liaisons, mole, équations, acides/bases…).
  They can be browsed in the **Lessons** tab.
- **Offline search** over the cards (BM25-style keyword search with French/English/German synonyms and typo-tolerant
  words like “coma”, “Haus Sätze”). A good match is shown **instantly, with no AI**, labelled “lesson pack (checked)”.
  Follow-ups (“explain more”, “don't you need a comma?”, “mais quel temps…”) stay on the same card and show its next part.
- **💬 Explain it differently (AI):** the AI may rephrase a card, but it only gets that card and its text is hidden if it
  contradicts the card or invents an example.
- **No card → no improvising by the small model.** The 0.5B model made up nonsense without a card, so it now answers
  “🔎 Je ne trouve pas ça dans mes fiches”, shows matching passages from your own lessons and buttons for the closest
  cards. A button **🤖 Demander quand même à l'IA (risque d'erreurs)** asks the AI anyway (marked “not in the app's lesson
  cards”). The bigger 1.5B model may still answer free questions, told to say when it is not sure.
- **Reliable updates from 0.1.x/0.2.0:** every script/style URL carries the build id (import map), the new update worker
  refreshes old pages that are still open, and a failed download during an update is retried once.

## Version 0.2.0 — smarter and safer

- **Maths checked by the app, not the AI.** A built-in exact calculator (fractions, polynomials) handles
  identités remarquables (`(a±b)²`, `(a+b)(a−b)`), expanding, factoring, 1st/2nd-degree equations and fractions,
  with step-by-step explanations in French (also German/English). Example: `(5-3)^2` → `5² − 2·5·3 + 3² = 25 − 30 + 9 = 4`.
  It is instant and works without the AI. A button **💬 Explique-moi la méthode (IA)** asks the AI for a short explanation;
  the AI gets the verified result and its text is hidden if it contradicts it.
- **No more repeated answers.** The small model used to copy its previous answer from the chat history. Now it only
  gets the earlier *questions*, the big model gets shortened earlier answers, sampling has repetition penalties, and an
  answer that repeats the previous one is detected and asked again once (marked 🔁).
- **Better French system prompt** (tutoiement, GE 11 level, short, admits when it does not know).
- **Crash-safe (lessons from Local Friend 0.1.4):** the AI is never loaded by itself (not at start, not when coming back
  from the background) — only when you ask something; 4k context and small prefill chunks; one engine at a time;
  automatic rebuild if the GPU or engine is lost; a crash note → safe mode with the small model; no reload loops.
- **Rescue page:** `…/local-LLM-for-school/?safe=1` clears the app's offline files and update worker (lessons kept),
  with optional buttons to delete the AI or everything.

## Updates and the “Ready” light (version 0.1.1)

- The app version is shown under the title (e.g. `v0.1.1`) and in the **AI** tab.
- **Ready means “in memory right now”.** The model files are saved on the phone, but iOS can freeze or kill the AI
  while the app stays open. So the pill says **⏳ Loading AI…** when you open the app (the saved model is loaded again
  by itself), **🟢 AI ready** only once it is really loaded, and goes back to loading if the phone paused it.
  Before every question the app checks that the AI still answers; if not, it reloads it and retries once by itself.
  Errors are shown in French, German or English (the language of your question) with a **Details** toggle for the technical text.
  If the bigger model runs out of memory the message suggests the small one (0.5B).
- A question typed while the AI is still loading or answering waits in line and is answered afterwards.
- **Updates install by themselves.** On every open (and whenever the app comes back to the front) the app checks for a
  new version; a new version takes over immediately and the page reloads once. A phone that still has an older copy is
  reloaded by the new version's service worker as soon as it can reach the internet.

## What has been tested

- 66 unit tests (`npm test`, incl. 12 maths-engine tests and repeat regression tests): chunking, BM25 search in FR/DE/EN, prompts and language detection, quiz cleaning,
  offline flashcards, Markdown/maths rendering, real PDF and Word files, text encodings, offline file list, and the
  AI session logic with a fake engine (Ready only when loaded this session, reload before every request, retry once after
  a dead worker, mid-answer crash, frozen worker, f16→f32 fallback, friendly FR/DE/EN errors).
- 72 browser checks (`npm run smoke`, incl. the (5-3)² question, the repeat bug, safe mode and the rescue page, headless Chrome, iPhone screen size and iPhone user agent): no-WebGPU fallback,
  import of PDF + Word + Markdown + pasted text + a photo (real OCR, French), search-only answers, flashcards,
  offline reload with the service worker, offline OCR, the full AI flow with a fake model (streaming, KaTeX, citations, AI quiz),
  the crash/background/queue/error-message scenarios, and an **old-client update**: with `OLD_BUILD_DIR=<folder with the 0.1.0 build>`
  the test installs the old app, opens it once and checks that it becomes v0.1.1 by itself with lessons kept.
- The **real** small model (Qwen2.5-0.5B, `q4f32_1` build) was downloaded, loaded on Chrome's *software* WebGPU
  (SwiftShader, no graphics chip) and found again in the cache after a reload (`scripts/real-ai.mjs`, `HF_MIRROR=` to use a local
  copy of the files). Generating an answer on that CPU-emulated GPU never finished: on an otherwise idle machine the emulated
  GPU process grew from ~1 GB to >5 GB and crashed after ~6–7 minutes, in every one of ~6 tries (different flags, window sizes,
  1 token). So **no real model answer has been produced on any GPU or iPhone yet** — only the fake-model tests above.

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

## v0.5.3 (hotfix)

- **The AI's answer is never hidden any more** (ARI's request). It is always shown, labelled "🤖 IA (peut se tromper)". When the app's checks have doubts, a small amber note goes above it ("⚠️ À vérifier : …"). When the app computed a result and the AI gives a different one, the note gives the app's verified result. Only blank or garbage output (a lone word like "POURQUOI ?", a loop) is left out, and the app says why.
- New card **Systèmes d'inéquations / Systems of inequalities / Ungleichungssysteme** (FR/EN/DE). It gives the method (solve each inequality, then take the intersection), two worked examples (one has no solution) and the 2-variable regions.
- New **solver for systems of linear inequalities** (`js/ineqsys.js`), for inputs like "{2x-1>3; x+4≤9}", "résous 2x-1>3 et x+4<=9" or "1 < 2x+3 <= 7". It shows the steps, says so when the sign flips, and gives the intersection, ∅ included. The answer is checked by the app.
- Card routing fixes: "system of inequations" goes to the systems card (it used to go to the single-inequality card), "inequality" goes to Inéquations (it used to go to Développement), "équation du second degré" goes to the 2nd-degree card, and "German cases" goes to the Akkusativ card.
- "Other concepts" check made much less strict. General words never count. Only real off-topic matter does. On 70 real Qwen2.5-0.5B answers covering 35 questions, 55 get no note, and most of the 15 notes are on answers that really are wrong.

## v0.7.0 — Book mode (whole books, stories and chapters)

- A PDF of more than 10 pages sent in the chat (📎) is read **in full** as a book (`Lecture du livre : page X / Y…`, one page at a time with `page.cleanup()`), kept on the phone (IndexedDB, Lessons tab) and shown as a book bar with one chip per story/chapter. Follow-up questions don't need the PDF again.
- Stories/sections are found from the **table of contents** (short-story collections without "Chapitre N") and matched to the heading where each one really starts in the body (not the TOC mention). Classic `Chapitre/Partie/Acte` headings and PDF bookmarks still work.
- OCR'd editions are cleaned before the AI sees them: running headers/footers with page numbers, margin line numbers, footnotes, illustration pages (OCR noise) and colour inserts bound in the middle of a story (detected from the printed page-number sequence).
- Titles are matched accent-, case-, punctuation- and typo-tolerantly (`résume la classe de maître moda` → `La classe de maitre Moda`).
- Summaries use **key beats** (replacing the earlier map-reduce, so the 0.5B is held to the same faithful structure as the 1.5B). The text is cleaned first: OCR footnotes, footnote marks, « 4 » read for « à », junk tokens and margin numbers are removed. The code (not the AI) finds the characters and picks the key sentences of the scenes in reading order (Début / Développement / Tournant). Two parts are never left to scoring: the **revelation**, the densest first-person passage in the last part of the story, before the end; and the **end** of the story, its last ~1300 characters (~950 in lite). From each of these, the sentences with the most story-specific facts are kept. The AI gets one tiny prompt per step (« Phrases d'un livre : … Réécris-les en N phrases simples ») with no rubric. **En bref** is written only from the first step, the revelation and the end. Every AI text is checked: a number or year not in the book, the wrong language, or an En bref that drops the ending is retried once with a stricter prompt, then replaced by the book's own sentences, so En bref is never absurd. About 13 AI calls for 25 pages, and every prompt fits the app budget (900, or 650 in lite). The key sentences are shown under « Phrases clés du livre ». Steps are saved as they are done (cache key `beats3:`).
- Questions about a story/book use BM25-retrieved excerpts (shown with their pages). Without the AI, the extractive key-sentence summary is shown.
- AI text is never hidden: labelled "🤖 IA (peut se tromper)", with the amber "À vérifier" note when it names people/places that are not in the book.
- Tests: `tests/v070-books.test.mjs` (synthetic fixtures only; no copyrighted text in the repo).

## Version 0.7.1 — characters only in « Personnages »
- ARI (t184u): the summary of « Les frères du G5 » listed Nantes and Mars as characters. `storyNames` now looks at how each capitalised word is used: place prepositions and place nouns (« à Nantes », « sur Mars », « ville de Rezé », « rives de … »), « X était une ville », articles (« la Vieille Bleue », « la Loire »), brands (« Soft-Tel »), and a list of common planets, months, countries and cities. Words used as people (titles such as « maître Moda », « tante Marthe », « surnommé Grizzli », « dit Emna », « Joa, ma compagne ») are kept. Summary cache key is now `beats3:`, so summaries saved with the old character list are made again.
