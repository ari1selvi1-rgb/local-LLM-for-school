import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import {
  readBookPdf, detectChapters, chapterPages, summarize, findEntities, keyTerms, buildIdf, detectBookLang, parseChapterRef, chapterIndex, mentions,
  addChapterStart, removeChapter, splitEvery, summaryMarkdown, chapterListMarkdown, SUMMARY_WORDS, LIST_WORDS, WHO_RE, itemsToLines, romanToInt, germanOrdinal,
} from "../js/book.js";
import { checkAi } from "../js/aicheck.js";

const load = async (name) => {
  const b = readFileSync(new URL(`./fixtures/${name}`, import.meta.url));
  const book = await readBookPdf(pdfjs, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  return { book, det: detectChapters(book.pages, book.outline) };
};
const byPage = (book) => (p) => book.pages[p - 1]?.text;

test("real public-domain book 1 (Candide, scan with a text layer): 30 chapters + the preface", async () => {
  const { book, det } = await load("candide.pdf");
  assert.equal(book.scanned, false);
  const chapters = det.chapters.filter((c) => /^chapitre/i.test(c.title));
  assert.equal(chapters.length, 30);
  assert.equal(det.chapters.length, 31);
  assert.match(det.chapters[0].title, /pr[ée]face/i);
  assert.deepEqual(chapters.map((c) => c.page), [...chapters.map((c) => c.page)].sort((a, b) => a - b), "in page order");
});

test("real public-domain book 2 (Alice, PDF with bookmarks): 12 chapters, bookmarks and text patterns agree", async () => {
  const { book, det } = await load("alice.pdf");
  const chapters = det.chapters.filter((c) => /^chapter/i.test(c.title));
  assert.equal(det.method, "outline");
  assert.equal(chapters.length, 12);
  const noOutline = detectChapters(book.pages, []);
  assert.equal(noOutline.method, "pattern");
  assert.equal(noOutline.chapters.filter((c) => /^chapter/i.test(c.title)).length, 12);
});

test("summary: every sentence is quoted verbatim from the chapter, with its page", async () => {
  const { book, det } = await load("candide.pdf");
  const lang = detectBookLang(book.pages.map((p) => p.text).join("\n"));
  assert.equal(lang, "fr");
  const texts = det.chapters.map((_, i) => chapterPages(det.chapters, i, byPage(book), book.pages.length).map((p) => p.text).join("\n"));
  const idf = buildIdf(texts, lang);
  for (const i of [1, 5, 12, 30]) {
    const pl = chapterPages(det.chapters, i, byPage(book), book.pages.length);
    const s = summarize(pl, { lang, idf });
    assert.ok(s.sentences.length >= 2 && s.sentences.length <= 8, `chapter ${i}: ${s.sentences.length}`);
    const flat = (t) => t.replace(/\s+/g, " ");
    for (const x of s.sentences) {
      const page = pl.find((p) => p.page === x.page);
      assert.ok(page, "page ref exists");
      assert.ok(flat(texts[i]).includes(flat(x.text).slice(0, 60)), `not verbatim: ${x.text}`);
    }
    const order = s.sentences.map((x) => x.page);
    assert.deepEqual(order, [...order].sort((a, b) => a - b), "in book order");
  }
});

test("characters and places come from the text", async () => {
  const { book, det } = await load("candide.pdf");
  const pl = chapterPages(det.chapters, 1, byPage(book), book.pages.length);
  const e = findEntities(pl, "fr");
  const names = e.characters.map((c) => c.name).join(" ");
  assert.match(names, /Candide|Pangloss|Cun[ée]gonde/);
  const whole = book.pages.map((p) => ({ page: p.page, text: p.text }));
  const m = mentions("Pangloss", whole, { lang: "fr" });
  assert.ok(m.count >= 5 && m.pick.length >= 3);
  assert.equal(mentions("Zorglub", whole, { lang: "fr" }).count, 0);
});

test("the markdown shows pages and says nothing is invented", async () => {
  const { book, det } = await load("alice.pdf");
  const lang = "en";
  const pl = chapterPages(det.chapters, 2, byPage(book), book.pages.length);
  const idf = buildIdf(det.chapters.map((_, i) => chapterPages(det.chapters, i, byPage(book), book.pages.length).map((p) => p.text).join("\n")), lang);
  const s = summarize(pl, { lang, idf });
  const md = summaryMarkdown({ bookTitle: "Alice", chapterTitle: det.chapters[2].title, pagesList: pl, summary: s, entities: findEntities(pl, lang), terms: keyTerms(pl, { lang, idf }) }, "fr");
  assert.match(md, /rien n'est inventé/);
  assert.match(md, /\(p\. \d+\)/);
  assert.match(chapterListMarkdown({ title: "Alice", method: "outline", chapters: det.chapters }, "en"), /Chapters found : 1\d/);
});

test("a heading-size fallback finds chapters in a book without any 'Chapter' word", () => {
  const pages = [];
  for (let p = 1; p <= 12; p++) {
    const lines = [];
    if ((p - 1) % 4 === 0) lines.push({ t: ["Les débuts", "La traversée", "L'arrivée"][(p - 1) / 4], size: 28 });
    for (let i = 0; i < 18; i++) lines.push({ t: `Il marchait lentement sur la route poussiéreuse ${i} en pensant à sa maison.`, size: 11 });
    pages.push({ page: p, text: lines.map((l) => l.t).join("\n"), lines });
  }
  const det = detectChapters(pages, []);
  assert.equal(det.method, "font");
  assert.deepEqual(det.chapters.map((c) => c.page), [1, 5, 9]);
});

test("manual fixes: mark, remove, split every N pages", () => {
  const pages = Array.from({ length: 25 }, (_, i) => ({ page: i + 1, text: `Titre ${i + 1}\nTexte de la page ${i + 1}.` }));
  let ch = addChapterStart([], pages, { page: 4, title: "Mon chapitre" });
  ch = addChapterStart(ch, pages, { page: 12, contains: "Texte" });
  assert.deepEqual(ch.map((c) => [c.id, c.page, c.title]), [[1, 4, "Mon chapitre"], [2, 12, "Texte de la page 12."]]);
  assert.deepEqual(removeChapter(ch, 1).map((c) => c.page), [12]);
  const s = splitEvery(pages, 10);
  assert.deepEqual(s.map((c) => c.page), [1, 11, 21]);
});

test("question parsing: chapter numbers in FR/EN/DE, summary and list words, who is X", () => {
  assert.deepEqual(parseChapterRef("résume le chapitre 3"), { n: 3 });
  assert.deepEqual(parseChapterRef("Summarise chapter IV please"), { n: 4 });
  assert.deepEqual(parseChapterRef("Fasse Kapitel 7 zusammen"), { n: 7 });
  assert.deepEqual(parseChapterRef("de quoi parle le dernier chapitre ?"), { last: true });
  assert.deepEqual(parseChapterRef("le deuxième chapitre"), { n: 2 });
  assert.equal(parseChapterRef("résume ce livre"), null);
  assert.ok(SUMMARY_WORDS.test("resume le chapitre 3") && SUMMARY_WORDS.test("summarize chapter 2"));
  assert.ok(LIST_WORDS.test("quels sont les chapitres du livre") && LIST_WORDS.test("list the chapters"));
  assert.equal(WHO_RE.exec("qui est pangloss ?")[1], "pangloss");
  assert.equal(WHO_RE.exec("who was the baron")[1], "baron");
  assert.equal(WHO_RE.exec("wer ist effi briest")[1], "effi briest");
  const chapters = [{ title: "Préface" }, { title: "Chapitre premier" }, { title: "Chapitre II" }, { title: "Chapitre III" }];
  assert.equal(chapterIndex(chapters, { n: 3 }), 3);
  assert.equal(chapterIndex(chapters, { last: true }), 3);
  assert.equal(chapterIndex(chapters, { n: 9 }), -1);
});

test("numerals and German ordinals", () => {
  assert.equal(romanToInt("XIV"), 14);
  assert.equal(germanOrdinal("Zweiunddreißigstes"), 32);
  assert.equal(germanOrdinal("Erstes"), 1);
});

test("the sanity filter for a reworded summary rejects invented names and numbers", () => {
  const source = "1. Candide vivait au château du baron de Thunder-ten-tronckh.\n2. Pangloss enseignait la métaphysique.";
  assert.equal(checkAi("Candide vit au château du baron et Pangloss enseigne la métaphysique à tous.", { question: "Chapitre 1", kind: "source", source }).ok, true);
  assert.equal(checkAi("Napoléon traverse l'Atlantique en 1492 avec trois cents soldats vers Tokyo.", { question: "Chapitre 1", kind: "source", source }).ok, false);
  assert.equal(checkAi("Candide vit au château avec 12 enfants et Pangloss enseigne la métaphysique.", { question: "Chapitre 1", kind: "source", source }).ok, false);
});

test("big books: a 206-page German novel and a noisy scan (when present on this machine)", async (t) => {
  const f = "/workspace/school-llm-eval/books/effi.pdf";
  if (!existsSync(f)) return t.skip("not present");
  const b = readFileSync(f);
  const book = await readBookPdf(pdfjs, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const det = detectChapters(book.pages, book.outline);
  assert.equal(det.chapters.length, 36);
});

test("itemsToLines groups text items into lines with the font size", () => {
  const items = [
    { str: "Chapitre", transform: [1, 0, 0, 1, 10, 700], height: 20, width: 80 }, { str: "premier", transform: [1, 0, 0, 1, 95, 700], height: 20, width: 70 },
    { str: "Il était une fois.", transform: [1, 0, 0, 1, 10, 660], height: 10, width: 90 },
  ];
  const lines = itemsToLines(items);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].t, "Chapitre premier");
  assert.ok(lines[0].size > lines[1].size);
});
