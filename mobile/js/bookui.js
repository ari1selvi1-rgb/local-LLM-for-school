// Book import + chapter panel + questions about an imported book (v0.5). Browser glue around book.js.
import {
  readBookPdf, detectChapters, chapterPages, summarize, findEntities, keyTerms, buildIdf, detectBookLang, summaryMarkdown, whoMarkdown, chapterListMarkdown,
  parseChapterRef, chapterIndex, mentions, addChapterStart, removeChapter, splitEvery, SUMMARY_WORDS, LIST_WORDS, WHO_RE, bt,
} from "./book.js";
import { titleFromName, UserError } from "./importers.js";
import { chunkPages } from "./chunking.js";

export const MAX_BOOK_BYTES = 80 * 1024 * 1024;
const BATCH = 20;

export function createBooks(ctx) {
  const { $, esc, markdown, store, setMsg, state } = ctx;
  const pageCache = new Map(); // bookId → Map(page → text)
  const derived = new Map(); // bookId → {lang, idf, texts}
  let stop = false;

  async function pagesOf(book) {
    if (!pageCache.has(book.id)) {
      const rows = await store.getBookPages(book.id);
      pageCache.set(book.id, new Map(rows.map((r) => [r.page, r.text])));
      if (pageCache.size > 3) pageCache.delete(pageCache.keys().next().value); // keep memory small on a phone
    }
    return pageCache.get(book.id);
  }
  const chapterList = async (book, i) => {
    const m = await pagesOf(book);
    return chapterPages(book.chapters, i, (p) => m.get(p), book.numPages);
  };
  async function derive(book) {
    const key = `${book.id}:${book.chapters.map((c) => `${c.page}.${c.line}`).join(",")}`;
    const d = derived.get(book.id);
    if (d?.key === key) return d;
    const m = await pagesOf(book);
    const sample = [...m.values()].slice(0, 40).join("\n");
    const lang = detectBookLang(sample);
    const texts = book.chapters.map((_, i) => chapterPages(book.chapters, i, (p) => m.get(p), book.numPages).map((p) => p.text).join("\n"));
    const nd = { key, lang, idf: buildIdf(texts, lang) };
    derived.set(book.id, nd);
    return nd;
  }

  /** The summary of chapter i: {markdown, sentences, lang} */
  async function chapterSummary(book, i, uiLang) {
    const pl = await chapterList(book, i);
    const d = await derive(book);
    const summary = summarize(pl, { lang: d.lang, idf: d.idf });
    const entities = findEntities(pl, d.lang);
    const terms = keyTerms(pl, { lang: d.lang, idf: d.idf, exclude: [...entities.characters, ...entities.places].map((e) => e.name) });
    const md = summaryMarkdown({ bookTitle: book.title, chapterTitle: book.chapters[i].title, pagesList: pl, summary, entities, terms }, uiLang);
    return { markdown: md, sentences: summary.sentences, lang: d.lang };
  }

  // ---------- import ----------
  async function importBook(file, msg, { getPdfjs, ocrWorker, confirmOcr }) {
    if (file.size > MAX_BOOK_BYTES) throw new UserError(`${file.name}: file is too big for a phone (max ${MAX_BOOK_BYTES / 1048576} MB).`);
    const lib = await getPdfjs();
    const id = store.newId();
    const bar = $("bookProgress"), barEl = bar.querySelector("progress"), barTxt = bar.querySelector("span");
    bar.classList.remove("hidden"); stop = false;
    const title = titleFromName(file.name);
    let ocr = null;
    const batch = [];
    const pagesLight = []; // {page, text}: plain text only (the font info is dropped after detection to save memory)
    let n = 0;
    const flush = async () => { if (batch.length) await store.putBookPages(id, batch.splice(0)); };
    let scanned = false;
    try {
      const buf = await file.arrayBuffer();
      const res = await readBookPdf(lib, buf, {
        shouldStop: () => stop,
        onScan: async ({ scanned: sc, numPages }) => {
          scanned = sc; n = numPages; barEl.max = numPages;
          if (sc && confirmOcr && !(await confirmOcr(numPages))) throw new UserError("Cancelled: this PDF is a scan and needs OCR (slow).");
        },
        ocrPage: async (pg) => {
          if (!ocr) ocr = await ocrWorker();
          return ocr.recognize(pg);
        },
        onPage: (rec) => { batch.push({ page: rec.page, text: rec.text }); pagesLight.push(rec); if (batch.length >= BATCH) flush(); },
        onProgress: (i, total) => {
          barEl.max = total; barEl.value = i;
          barTxt.textContent = scanned ? `OCR page ${i}/${total}… (scanned book: slow, ~10 s per page)` : `Reading page ${i}/${total}…`;
          setMsg(msg, barTxt.textContent);
        },
      }).catch((e) => { throw e; });
      await flush();
      if (scanned && !res.pages.length) throw new UserError("Stopped before any page was read.");
      const textChars = res.pages.reduce((a, p) => a + p.text.length, 0);
      if (textChars < 200) throw new UserError(`${file.name}: no readable text found${scanned ? " (even with OCR)" : ""}.`);
      barTxt.textContent = "Looking for chapters…";
      const det = detectChapters(res.pages, res.outline);
      const pages = res.pages.map((p) => ({ page: p.page, text: p.text }));
      const chunks = chunkPages(pages);
      const lesson = await store.addLesson({ title, subject: $("subject").value.trim(), source: "book", pages, chunks, textLimit: 40000 });
      const book = {
        id, lessonId: lesson.id, title, numPages: res.numPages, readPages: res.pages.length, partial: res.pages.length < res.numPages,
        scanned, createdAt: Date.now(), method: det.method, family: det.family || null, note: det.note || null, missing: det.missing || [],
        chapters: det.chapters, detected: det.chapters,
      };
      await store.putBook(book);
      return { book, lesson };
    } catch (e) {
      await store.deleteBook(id).catch(() => {});
      throw e;
    } finally {
      bar.classList.add("hidden");
      if (ocr) await ocr.close();
    }
  }
  $("bookStop").onclick = () => { stop = true; };

  // ---------- chapter panel under the book in the lesson list ----------
  async function renderPanel(host, book, lessonTitle) {
    const t = bt(state.lang === "en" ? "en" : "fr");
    host.innerHTML = "";
    host.classList.add("book-panel");
    const info = document.createElement("div");
    info.className = "hint";
    info.textContent = `${book.numPages} pages · ${book.chapters.length} ${t.chapters.toLowerCase()} (${t.method[book.method] || book.method})${book.partial ? ` · ⚠️ ${book.readPages}/${book.numPages} pages read` : ""}${book.scanned ? " · scanned (OCR)" : ""}`;
    host.append(info);
    if (book.note) { const w = document.createElement("div"); w.className = "msg bad"; w.textContent = `⚠️ ${book.note}`; host.append(w); }
    if (!book.chapters.length) { const w = document.createElement("div"); w.className = "hint"; w.textContent = "No chapters were found automatically. Mark where a chapter starts below, or split the book every 10 pages."; host.append(w); }
    const ol = document.createElement("ol");
    ol.className = "chapters";
    book.chapters.forEach((c, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<div class="ch-row"><span class="ch-t">${esc(c.title)} <small>p. ${c.page}</small></span><button type="button" class="ch-sum">Summary</button><button type="button" class="ch-del ghost" aria-label="Remove this chapter mark">✕</button></div><div class="ch-out"></div>`;
      li.querySelector(".ch-sum").onclick = async (ev) => {
        const out = li.querySelector(".ch-out");
        ev.target.disabled = true; out.innerHTML = '<p class="loading-note">⏳ …</p>';
        try {
          const s = await chapterSummary(book, i, state.lang === "en" ? "en" : "fr");
          out.innerHTML = markdown(s.markdown);
          ctx.addRewriteButton?.(out, s, book.chapters[i].title);
        } catch (e) { out.textContent = `❌ ${e.message || e}`; }
        ev.target.disabled = false;
      };
      li.querySelector(".ch-del").onclick = async () => { book.chapters = removeChapter(book.chapters, c.id); book.method = "manual"; await store.putBook(book); renderPanel(host, book, lessonTitle); };
      ol.append(li);
    });
    host.append(ol);
    const tools = document.createElement("details");
    tools.className = "ch-tools";
    tools.innerHTML = `<summary>✏️ Fix the chapters</summary>
      <div class="ch-form"><input class="field small" type="number" min="1" max="${book.numPages}" placeholder="Page" aria-label="Page of the chapter start" data-f="page">
      <input class="field" placeholder="Chapter title (optional)" aria-label="Chapter title" data-f="title">
      <input class="field" placeholder="Starts at the line containing… (optional)" aria-label="Starts at the line containing" data-f="contains">
      <button type="button" data-a="add">➕ Mark a chapter start</button></div>
      <div class="row-btns"><button type="button" class="ghost" data-a="split">Split every 10 pages</button><button type="button" class="ghost" data-a="reset">Back to detected</button></div>`;
    tools.querySelector('[data-a="add"]').onclick = async () => {
      const page = Number(tools.querySelector('[data-f="page"]').value);
      if (!page || page < 1 || page > book.numPages) { alert(`Page between 1 and ${book.numPages}`); return; }
      const m = await pagesOf(book);
      const pages = [...m].map(([p, text]) => ({ page: p, text }));
      book.chapters = addChapterStart(book.chapters, pages, { page, title: tools.querySelector('[data-f="title"]').value, contains: tools.querySelector('[data-f="contains"]').value });
      book.method = "manual"; book.note = null;
      await store.putBook(book); renderPanel(host, book, lessonTitle);
    };
    tools.querySelector('[data-a="split"]').onclick = async () => {
      const m = await pagesOf(book);
      book.chapters = splitEvery([...m].map(([p, text]) => ({ page: p, text })), 10); book.method = "manual"; book.note = null;
      await store.putBook(book); renderPanel(host, book, lessonTitle);
    };
    tools.querySelector('[data-a="reset"]').onclick = async () => { book.chapters = book.detected.map((c) => ({ ...c })); book.method = "pattern"; await store.putBook(book); renderPanel(host, book, lessonTitle); };
    host.append(tools);
  }

  // ---------- questions in the chat ----------
  /** Which books does a question concern? Selected book lessons, else all books. */
  function candidates(books) {
    const sel = books.filter((b) => state.selected.has(b.lessonId));
    return sel.length ? sel : books;
  }
  /**
   * "résume le chapitre 3", "quels sont les chapitres ?", "qui est Pangloss ?" → {markdown, sentences?, lang} or null (not about a book).
   */
  async function answer(question, lang) {
    const books = candidates(await store.listBooks());
    if (!books.length) return null;
    const f = question.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[’'`]/g, "'");
    const ref = parseChapterRef(question);
    const pickBook = (q) => books.find((b) => f.includes(b.title.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, ""))) || books[0];
    if (LIST_WORDS.test(f) || /\b(chapitres|chapters|kapitel)\b/.test(f) && /\b(liste|list|quels|combien|how many|which)\b/.test(f)) {
      const b = pickBook(); return { markdown: chapterListMarkdown(b, lang), book: b };
    }
    if (ref && (SUMMARY_WORDS.test(f) || /\b(chapitre|chapter|kapitel)\b/.test(f) && /\b(dit|says|raconte|se passe|happens|arrive|passiert|about|parle|traite)\b/.test(f))) {
      const b = pickBook();
      const i = chapterIndex(b.chapters, ref);
      if (i < 0) return { markdown: `📖 ${lang === "en" ? `This book has ${b.chapters.length} chapters; I can't find that one.` : `Ce livre a ${b.chapters.length} chapitres ; je ne trouve pas celui-là.`}`, book: b };
      const s = await chapterSummary(b, i, lang);
      return { ...s, book: b, chapter: i };
    }
    if (SUMMARY_WORDS.test(f) && /\b(livre|book|buch|roman|histoire du livre|the story)\b/.test(f)) {
      const b = pickBook();
      if (!b.chapters.length) return null;
      const d = await derive(b);
      const rows = [];
      for (let i = 0; i < b.chapters.length; i++) {
        const pl = await chapterList(b, i);
        const s = summarize(pl, { lang: d.lang, idf: d.idf, k: 1 });
        if (s.sentences[0]) rows.push(`${i + 1}. **${b.chapters[i].title}** — « ${s.sentences[0].text} » *(${bt(lang).page} ${s.sentences[0].page})*`);
      }
      return { markdown: `📖 **${b.title}**\n\n${rows.join("\n")}\n\n*${bt(lang).note}*`, book: b };
    }
    const who = f.replace(/\?+$/, "").trim().match(WHO_RE);
    if (who) {
      const raw = question.replace(/\?+\s*$/, "").trim().replace(/^(?:et\s+)?(?:qui\s+(?:est|etait|était|sont|c'est)|c'est qui|who\s+(?:is|was|are)|wer\s+(?:ist|war|sind))\s+(?:le |la |les |l'|l’|the |der |die |das )?/i, "").trim();
      if (raw.length >= 2) {
        let best = null;
        for (const b of books) {
          const m = await pagesOf(b);
          const pagesList = [...m].map(([page, text]) => ({ page, text }));
          const found = mentions(raw, pagesList, { lang: (await derive(b)).lang, k: 4 });
          if (found.count && (!best || found.count > best.found.count)) best = { b, found, pagesList };
        }
        if (!best) return null; // not in the book: let the lesson cards / normal flow answer
        const counts = new Map();
        for (const s of best.found.sentences) {
          let ci = -1;
          best.b.chapters.forEach((c, i) => { if (s.page > c.page || s.page === c.page) ci = i; });
          if (ci >= 0) counts.set(best.b.chapters[ci].title, (counts.get(best.b.chapters[ci].title) || 0) + 1);
        }
        return { markdown: whoMarkdown({ bookTitle: best.b.title, name: raw, found: best.found, chapterCounts: counts }, lang), sentences: best.found.pick, book: best.b };
      }
    }
    return null;
  }

  return { importBook, renderPanel, answer, chapterSummary, pagesOf };
}
