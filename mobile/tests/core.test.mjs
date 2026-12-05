import { test } from "node:test";
import assert from "node:assert/strict";
import { clean, chunkPages, splitLong } from "../js/chunking.js";
import { tokenize, search, BM25, fold, matchedTerms } from "../js/retrieval.js";
import { buildMessages, formatContext, NO_CONTEXT, quizMessages } from "../js/prompts.js";
import { detectLanguage } from "../js/lang.js";
import { cleanQuiz, offlineCards, parseJsonLoose } from "../js/quiz.js";
import { markdown, highlight, esc } from "../js/markdown.js";

test("clean normalises spaces and blank lines", () => {
  assert.equal(clean("a  \t b\r\n\r\n\r\n\r\nc\u0000"), "a b\n\nc");
});

test("splitLong keeps sentences together and cuts giant ones", () => {
  const parts = splitLong("One. Two two. Three three three.", 20);
  assert.ok(parts.length === 2 && parts.every((p) => p.length <= 20));
  assert.equal(parts.join(" "), "One. Two two. Three three three.");
  assert.deepEqual(splitLong("x".repeat(25), 10), ["x".repeat(10), "x".repeat(10), "x".repeat(5)]);
});

test("chunkPages keeps headings, pages and size limit", () => {
  const text = "# Photosynthesis\n\n" + "Plants make glucose from light. ".repeat(60) + "\n\n# Respiration\n\nMitochondria make ATP.";
  const chunks = chunkPages([{ page: 3, text }], { maxChars: 400, overlap: 80 });
  assert.ok(chunks.length > 3);
  assert.ok(chunks.every((c) => c.text.length <= 400 + 100));
  assert.ok(chunks.every((c) => c.page === 3));
  assert.equal(chunks[0].heading, "Photosynthesis");
  assert.equal(chunks.at(-1).heading, "Respiration");
  assert.match(chunks.at(-1).text, /Mitochondria/);
});

test("chunkPages skips empty pages and does not emit an overlap-only chunk", () => {
  const chunks = chunkPages([{ page: 1, text: "   " }, { page: 2, text: "Short lesson." }]);
  assert.deepEqual(chunks, [{ text: "Short lesson.", page: 2, heading: null }]);
});

test("tokenize folds accents, drops FR/DE/EN stopwords, folds plurals", () => {
  assert.deepEqual(tokenize("Les équations du second degré"), ["equation", "second", "degre"]);
  assert.deepEqual(tokenize("Was ist der Dativ für?"), ["dativ"]);
  assert.equal(fold("Ärger"), "arger");
});

test("BM25 ranks the matching passage first", () => {
  const bm = new BM25(["the cat sat", "photosynthesis uses light", "dogs bark"]);
  const s = bm.scores("light photosynthesis");
  assert.equal(s.indexOf(Math.max(...s)), 1);
});

test("search returns top passages with scores and drops weak ones", () => {
  const chunks = [
    { id: "a", text: "La photosynthèse transforme la lumière en glucose dans les chloroplastes.", lessonTitle: "Bio" },
    { id: "b", text: "Pour résoudre 2x + 3 = 11 on soustrait 3 puis on divise par 2.", lessonTitle: "Maths" },
    { id: "c", text: "Der Dativ antwortet auf die Frage wem.", lessonTitle: "Deutsch" },
  ];
  const r = search(chunks, "Explique la photosynthese");
  assert.equal(r.length, 1);
  assert.equal(r[0].id, "a");
  assert.equal(r[0].score, 1);
  assert.equal(search(chunks, "Was ist der Dativ?")[0].id, "c");
  assert.deepEqual(search(chunks, "zzz unknown"), []);
  assert.deepEqual(search([], "x"), []);
  assert.deepEqual(search(chunks, "   "), []);
  assert.deepEqual(matchedTerms("Explique la photosynthèse"), ["explique", "photosynthese"]);
});

test("detectLanguage recognises French, German and English", () => {
  assert.equal(detectLanguage("Explique-moi la photosynthèse s'il te plaît"), "fr");
  assert.equal(detectLanguage("Was ist der Dativ und wie benutzt man ihn?"), "de");
  assert.equal(detectLanguage("What is the derivative of x squared?"), "en");
  assert.equal(detectLanguage("2x+3=11"), "en");
});

test("buildMessages adds mode, language, passages, history and the question", () => {
  const passages = [{ text: "2x + 3 = 11 → x = 4", lessonTitle: "Maths", page: 2, heading: "Équations" }];
  const history = Array.from({ length: 10 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `turn ${i}` }));
  const m = buildMessages("Résous 2x + 3 = 11 étape par étape", passages, "steps", history);
  assert.equal(m[0].role, "system");
  assert.match(m[0].content, /Answer in French/);
  assert.match(m[0].content, /Number every step/);
  assert.match(m[0].content, /\[1\] \(Maths, page 2, section "Équations"\)/);
  assert.equal(m.length, 1 + 4 + 1);
  assert.equal(m.at(-1).content, "Résous 2x + 3 = 11 étape par étape");
  assert.equal(formatContext([]), NO_CONTEXT);
  assert.match(quizMessages("T", "x".repeat(9000), 5)[0].content, /Make 5 questions/);
  assert.ok(quizMessages("T", "x".repeat(9000), 5)[0].content.length < 3600);
});

test("parseJsonLoose and cleanQuiz keep only valid items", () => {
  const raw = 'Sure! ```json\n{"questions":[{"question":"Q1","choices":["a","b"],"answer":1},{"question":"","choices":["a","b"],"answer":0},{"question":"Q3","choices":["a"],"answer":0},{"question":"Q4","choices":["a","b"],"answer":5}],"flashcards":[{"front":"f","back":"b"},{"front":"","back":"x"}]}\n```';
  const q = cleanQuiz(parseJsonLoose(raw), 5);
  assert.equal(q.questions.length, 1);
  assert.equal(q.questions[0].answer, 1);
  assert.equal(q.flashcards.length, 1);
  assert.deepEqual(cleanQuiz(null, 3), { questions: [], flashcards: [] });
  assert.equal(parseJsonLoose("not json"), null);
});

test("offlineCards hides an important word", () => {
  const text = "Photosynthesis happens in the chloroplasts of plant cells. The chloroplasts contain chlorophyll which captures light energy. Plants release oxygen during photosynthesis as a by-product.";
  const cards = offlineCards(text, 5, 42);
  assert.ok(cards.length >= 2);
  for (const c of cards) {
    assert.match(c.front, /_____/);
    assert.ok(!c.front.includes(` ${c.back} `));
  }
});

test("markdown escapes HTML, keeps maths and makes citation buttons", () => {
  const html = markdown("**Bold** <script>alert(1)</script> $a*b*c$ see [2]\n\n1. one\n2. two", null);
  assert.match(html, /<strong>Bold<\/strong>/);
  assert.ok(!html.includes("<script>"));
  assert.match(html, /<code>\$a\*b\*c\$<\/code>/);
  assert.match(html, /data-cite="2"/);
  assert.match(html, /<ol start="1"><li>one<\/li><li>two<\/li><\/ol>/);
  const fakeKatex = { renderToString: (tex, o) => `<k d="${o.displayMode}">${tex}</k>` };
  assert.match(markdown("$$x^2$$ and $y$", fakeKatex), /<k d="true">x\^2<\/k> and <k d="false">y<\/k>/);
  assert.equal(highlight("Les équations <b>", ["equation"], fold), "Les <mark>équations</mark> &lt;b&gt;");
  assert.equal(esc(`"'`), "&quot;&#39;");
});
