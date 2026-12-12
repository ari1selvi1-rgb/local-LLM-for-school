// v0.7.0 book mode (ARI, t174u: "it can't read books yet… he couldn't summarize 'La classe de maître moda'").
// Synthetic fixtures only (no copyrighted text in the repo). The real 172-page book is checked outside git (see README).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  fold, titleSim, mentionScore, findSectionInQuestion, cleanBookPages, detectTocSections, bookIntent, chunkSection, paragraphsOf,
  mapMessages, reduceMessages, groupPartials, retrieve, partialOk, unknownNames, printedNumber, functionShare, trimRepeatedSections, summarizeSection, chunkCharsFor, unknownNumbers,
  storyNames, keyBeats, beatMessages, cleanBeat, wrongLanguage, summarizeBeats, assembleSummary, cleanStoryText,
} from "../js/bookmode.js";
import { estimateTokens } from "../js/budget.js";
import { MAX_PDF_PAGES } from "../js/attach.js";

const prose = (who, n) => Array.from({ length: n }, (_, k) => `${who} marchait dans la rue et il pensait à la classe de son maître pendant que la pluie tombait sur la ville, phrase ${k}.`).join("\n");
const line = (t, size = 10) => ({ t, size });
/** A short-story collection laid out like ARI's book: TOC page, running footers with printed numbers, an illustration, a colour insert. */
function collection() {
  const pages = [];
  const add = (lines) => pages.push({ page: pages.length + 1, lines, text: lines.map((l) => l.t).join("\n") });
  add([line("PIERRE AUTEUR", 20), line("Nouvelle Vie™ et autres récits", 24)]);
  add([line("Sommaire", 14), line("Présentation"), line("Nouvelle Vie™"), line("La classe de maitre Moda"), line("Jour de noces"), line("Ma main a couper"), line("Les fréres du G5"), line("Dossier")]);
  add([line("Présentation", 16), ...prose("Le professeur explique que La classe de maitre Moda parle d'école", 20).split("\n").map((t) => line(t))]);
  let printed = 10;
  const story = (title, who, n) => {
    for (let k = 0; k < n; k++) {
      const body = prose(who, 25).split("\n").map((t, j) => line(j % 5 === 4 ? `${(j + 1) * 1} ${t}` : t));
      const foot = pages.length % 2 ? line(`${title}|${printed}`, 7) : line(`${printed} |Nouvelle Vie™ et autres récits`, 7);
      add([...(k === 0 ? [line(title, 17)] : []), ...body, foot]); printed++;
    }
    add([line("ah ane Ree ed nie reyteehee Hind sald oj gente af", 8), line("Bake e HA Ate aly aaah at Ama flows diedait oh Vets Beh", 8)]); printed++; // illustration (OCR noise)
  };
  story("Nouvelle Vie™", "Lisbeth", 4);
  story("La classe de maitre Moda", "Emna", 5);
  // colour insert bound in the middle (no printed number) → must not be part of the next story
  add([line("Les grands sous-genres de la science-fiction", 14), ...prose("Le film montre un vaisseau", 10).split("\n").map((t) => line(t))]);
  story("Jour de noces", "Julie", 3);
  story("Ma main a couper", "Paul", 3);
  story("Les fréres du G5", "Kalo", 3);
  add([line("Dossier", 16), ...prose("Questions sur Emna", 10).split("\n").map((t) => line(t))]);
  return pages;
}

test("fold + fuzzy titles: accents, case, ™, OCR typos", () => {
  assert.equal(fold("LA CLASSE DE MAÎTRE MODA|55"), "la classe de maitre moda 55");
  assert.ok(titleSim("La classe de maître moda", "La classe de maitre Moda") === 1);
  assert.ok(titleSim("Les frères du G5", "Les fréres du G5") === 1);
  assert.ok(titleSim("Ma main à couper", "Ma main a couper") === 1);
  assert.ok(titleSim("Jour de noces", "La classe de maitre Moda") < 0.4);
  assert.ok(mentionScore("résume La classe de maître moda", "La classe de maitre Moda") >= 0.99);
  assert.ok(mentionScore("fais un résumé de la clase de maitre moda stp", "La classe de maitre Moda") >= 0.99, "typo 'clase'");
});

test("TOC + body: the stories of a collection are found where they START in the body, not on the TOC page", () => {
  const pages = collection();
  const r = detectTocSections(pages);
  assert.ok(r, "sections found");
  assert.equal(r.tocPage, 2);
  const titles = r.sections.map((s) => s.title);
  for (const t of ["Nouvelle Vie™", "La classe de maitre Moda", "Jour de noces", "Ma main a couper", "Les fréres du G5"]) assert.ok(titles.includes(t), `${t} in ${titles}`);
  const moda = r.sections.find((s) => s.title === "La classe de maitre Moda");
  assert.equal(pages[moda.page - 1].lines[0].t, "La classe de maitre Moda", "starts on its own heading page");
  assert.ok(moda.page > 3, "not the TOC page, not the presentation that mentions it");
  const next = r.sections[r.sections.indexOf(moda) + 1];
  assert.equal(moda.endPage, next.page - 1);
  assert.ok(!r.sections.some((s) => s.page === 2));
});

test("cleaning: running footers, printed page numbers, margin line numbers, illustrations and a colour insert are removed", () => {
  const pages = collection();
  const clean = cleanBookPages(pages);
  const all = clean.map((p) => p.text).join("\n");
  assert.ok(!/\|\s*1\d\b/.test(all), "no 'Title|12' footers");
  assert.ok(!/Nouvelle Vie™ et autres récits$/m.test(all), "no running header");
  assert.ok(!/^\d+ \p{Lu}/mu.test(all), "no margin line numbers");
  assert.ok(!/reyteehee|diedait/.test(all), "illustration noise dropped");
  assert.ok(!/sous-genres/.test(all), "colour insert dropped");
  assert.ok(clean.find((p) => /sous-genres/.test(pages[p.page - 1].text)).insert);
  assert.equal(printedNumber("texte\nLa classe de maitre Moda|55"), 55);
  assert.equal(printedNumber("56 |Nouvelle Vie™ et autres récits\ntexte"), 56);
  assert.ok(functionShare("dren (2b= iA . dnetinaé&on seek PAL eRe igri ry ewe BUA nis eee ro shay te Al aoeile fies Eh ow FIR ae ee ur af tee") < 0.12);
  assert.ok(functionShare(prose("Emna", 3)) > 0.2);
});

test("routing: book summaries / questions / lists, never a lesson card or the correction path", () => {
  const sections = ["Nouvelle Vie™", "La classe de maitre Moda", "Jour de noces", "Ma main a couper", "Les fréres du G5"].map((title) => ({ title }));
  assert.deepEqual(bookIntent("résume La classe de maître moda", sections), { kind: "summary", section: 1 });
  assert.deepEqual(bookIntent("Résume « La classe de maitre Moda »", sections), { kind: "summary", section: 1 });
  assert.deepEqual(bookIntent("de quoi parle Jour de noces ?", sections), { kind: "summary", section: 2 });
  assert.deepEqual(bookIntent("qui est Emna dans La classe de maître Moda ?", sections), { kind: "question", section: 1 });
  assert.deepEqual(bookIntent("quels sont les récits du livre ?", sections), { kind: "list", section: -1 });
  assert.deepEqual(bookIntent("fais un résumé du livre", sections), { kind: "book-summary", section: -1 });
  const ch = ["Chapitre 1 — Le départ", "Chapitre 2 — La ville", "Chapitre 3 — Le retour"].map((title) => ({ title }));
  assert.deepEqual(bookIntent("fais un résumé du chapitre 3", ch), { kind: "summary", section: 2 });
  assert.equal(bookIntent("fais un résumé du chapitre 9", ch).kind, "missing");
  assert.equal(bookIntent("c'est quoi l'IDH ?", sections), null, "a geography question stays out of book mode");
  assert.equal(bookIntent("résume La classe de maître moda", sections, { hasBook: false }), null);
  assert.equal(findSectionInQuestion("explique la classe grammaticale des mots", sections), -1, "one shared word is not enough");
});

test("a book sent in the chat is no longer cut to 10 pages: longer PDFs go to book mode", () => {
  assert.equal(MAX_PDF_PAGES, 10);
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.match(app, /pdfPageCount\(file\)\)\s*>\s*MAX_PDF_PAGES\)\s*\{\s*await answerBookAttachment/);
  assert.match(app, /Lecture du livre/);
  assert.match(app, /Résumé en cours : partie/);
  // the book check runs before maths, physics and the lesson cards
  const i = app.indexOf("books.answer(question, lang)"), j = app.indexOf("findCard(question, { prev");
  assert.ok(i > 0 && i < j);
});

test("chunking along paragraphs: every chunk fits the 2k context with the instructions and the answer", () => {
  const text = Array.from({ length: 40 }, (_, k) => `Paragraphe ${k}. ${prose("Emna", 2).replace(/\n/g, " ")}`).join("\n\n");
  const chunks = chunkSection(text, 2200);
  assert.ok(chunks.length >= 4);
  for (const c of chunks) assert.ok(c.length <= 2200 * 1.3);
  assert.equal(chunks.join(" ").replace(/\s+/g, " ").length, paragraphsOf(text).join(" ").replace(/\s+/g, " ").length);
  for (const [i, c] of chunks.entries()) {
    const msgs = mapMessages({ chunk: c, title: "La classe de maître Moda", part: i + 1, total: chunks.length });
    const toks = msgs.reduce((a, m) => a + estimateTokens(m.content) + 8, 0);
    assert.ok(toks + 160 < 2048, `map prompt ${toks} tokens (app's conservative estimate) + answer < 2048`);
    assert.match(msgs[1].content, /partie \d+ sur \d+/);
    assert.match(msgs[0].content, /n'invente/);
  }
  const red = reduceMessages({ partials: ["Emna est agacée par Joao.", "Joao se fait aider."], title: "La classe de maître Moda" });
  assert.match(red[1].content, /\*\*Contexte\*\*[\s\S]*\*\*Personnages\*\*[\s\S]*\*\*Déroulement\*\*[\s\S]*\*\*Fin et thème\*\*/);
  const groups = groupPartials(Array.from({ length: 15 }, () => "x".repeat(300)), 2600);
  assert.ok(groups.length >= 2 && groups.every((g) => g.join("").length <= 2700));
});

test("retrieval, guards: questions get the right excerpt; junk partials are retried; invented names are flagged, not hidden", () => {
  const passages = [{ page: 1, text: "Emna joue avec Salomé et Anet." }, { page: 2, text: "Joao habite dans une favela au Brésil avec sa famille." }, { page: 3, text: "Maître Moda est un programme." }];
  assert.equal(retrieve("Où habite Joao ?", passages, 1)[0].page, 2);
  assert.equal(partialOk("").ok, false);
  assert.equal(partialOk("Emna est agacée. Emna est agacée. Emna est agacée. Emna est agacée.").ok, false);
  assert.equal(partialOk("Emna trouve que Joao ralentit la classe de maître Moda et elle s'en plaint.").ok, true);
  assert.deepEqual(unknownNames("**Contexte** Emna et Joao vont à Paris.", "Emna parle à Joao."), ["Paris"]);
});

test("real 0.5B output (La classe de maître Moda): a summary that starts its 4 headings over again keeps the first pass only", () => {
  const t = "**Contexte**\nEmna est une élève.\n\n**Personnages**\n- Emna\n\n**Déroulement**\nElle joue.\n\n**Fin et thème**\nL'école.\n\n**Contexte**\n- **Parents**: l'éducation\n\n**Personnages**\n- Emna";
  const r = trimRepeatedSections(t);
  assert.ok(r.cut);
  assert.equal((r.text.match(/\*\*Contexte\*\*/g) || []).length, 1);
  assert.match(r.text, /Fin et thème/);
  assert.equal(trimRepeatedSections("**Contexte** a **Personnages** b").cut, false);
});

test("summarizeSection: every AI prompt fits the app's prompt budget (900, lite 650), the LAST part reaches the final summary, cache resumes", async () => {
  const { promptTokens } = await import("../js/budget.js");
  const text = Array.from({ length: 60 }, (_, k) => `Paragraphe ${k}. ${prose(k === 59 ? "FINALE Emna pleure" : "Emna", 2).replace(/\n/g, " ")}`).join("\n\n");
  for (const budget of [900, 650]) {
    const seen = [];
    const gen = async (messages) => {
      seen.push(promptTokens(messages));
      const u = messages.at(-1).content;
      if (/Voici, dans l'ordre/.test(u)) return `**Contexte**\nx\n**Fin et thème**\n${/FINALE/.test(u) ? "FINALE" : "?"}`;
      return /FINALE/.test(u) ? "FINALE : Emna pleure à la fin du récit devant son écran." : "Emna travaille dans la classe de maître Moda avec Joao.";
    };
    const r = await summarizeSection({ text, title: "Test", promptBudget: budget, gen });
    assert.ok(Math.max(...seen) <= budget, `biggest prompt ${Math.max(...seen)} ≤ ${budget}`);
    assert.match(r.final, /FINALE/, "the ending survives the merges");
    assert.ok(r.chunks >= Math.floor(text.length / chunkCharsFor(budget)));
  }
  let calls = 0;
  const gen2 = async () => { calls++; return "Emna travaille dans la classe de maître Moda avec Joao."; };
  const first = await summarizeSection({ text, title: "T", gen: gen2 });
  calls = 0;
  await summarizeSection({ text, title: "T", gen: gen2, cache: first.partials });
  assert.ok(calls <= 4, `resumed from the saved parts (${calls} calls instead of ${first.chunks}+)`);
});

test("real 0.5B output: invented dates/ages (\"née en 2005\", \"18 ans\") are flagged for the amber note", () => {
  assert.deepEqual(unknownNumbers("Emna, 18 ans, est née en 2005. Joao a 12 ans.", "Joao : Douze ans. 227/046 au test. 12 élèves"), ["18", "2005"]);
  const red = reduceMessages({ partials: ["a"], title: "t" });
  assert.match(red[1].content, /n'ajoute aucune date, aucun âge/);
});

test("real 0.5B output: copied instructions after the headings are removed", () => {
  const t = "**Contexte** (2 phrases : où, quand, la situation de départ)\n\nEmna travaille.\n\n**Fin et thème** (2 ou 3 phrases : utilise LA TOUTE FIN DU RÉCIT ; ce que le récit veut montrer)\nElle pleure.";
  const r = trimRepeatedSections(t).text;
  assert.ok(!/phrases :/.test(r) && /\*\*Contexte\*\*/.test(r) && /Elle pleure/.test(r), r);
});

test("TOC (real book p. 136): a smaller sub-heading under a bigger title is not a story start; a title on two lines is joined", () => {
  const pages = collection();
  // a page between two stories: big title, then a smaller heading that repeats a TOC title
  const at = pages.findIndex((p) => p.lines[0]?.t === "Ma main a couper");
  const fake = [line("Questions de lecture", 20), line("Ma main a couper", 15), ...prose("Paul répond", 12).split("\n").map((t) => line(t))];
  pages.splice(at, 0, { page: 0, lines: fake, text: fake.map((l) => l.t).join("\n") });
  // "Les fréres du G5" printed on two lines at the top of its first page
  const g5 = pages.findIndex((p) => p.lines[0]?.t === "Les fréres du G5");
  pages[g5].lines.splice(0, 1, line("Les fréres", 17), line("du G5", 17));
  pages.forEach((p, i) => { p.page = i + 1; p.text = p.lines.map((l) => l.t).join("\n"); });
  const r = detectTocSections(pages);
  const main = r.sections.find((s) => s.title === "Ma main a couper");
  assert.equal(main.page, at + 2, "the real story page, not the questions page");
  assert.equal(r.sections.find((s) => /G5/.test(s.title)).page, g5 + 1);
});

function story() {
  const S = [];
  const add = (k, t) => { for (let i = 0; i < k; i++) S.push(t(i)); };
  add(12, (i) => `Le matin numéro ${i}, Lina regardait la mer grise depuis la fenêtre de la vieille maison.`);
  S.push("Lina rencontra Marco au port et ils parlèrent longtemps du bateau perdu, puis Lina revit Marco le soir.");
  add(12, (i) => `Les vagues frappaient les rochers noirs et le vent soufflait sans fin, jour ${i}.`);
  S.push("Marco avoua à Lina qu'il avait volé la carte du trésor à son propre père.");
  add(12, (i) => `La pluie tombait encore sur les toits du village endormi, soir ${i}.`);
  S.push("À la fin, Lina pardonna à Marco et ils partirent ensemble sur le bateau retrouvé.");
  return S.join(" ");
}

test("beats: the code finds the characters and the key events in reading order, Début → Fin", () => {
  const t = story();
  const names = storyNames(t, 5).map((x) => x.name);
  assert.deepEqual(names.slice(0, 2).sort(), ["Lina", "Marco"]);
  const b = keyBeats(t, { scenes: 4, charsPerScene: 300, maxSentences: 2 });
  assert.deepEqual(b.map((x) => x.label), ["Début", "Développement", "Tournant", "Fin"]);
  const all = b.map((x) => x.text).join("\n");
  for (const k of ["rencontra Marco", "avoua à Lina", "pardonna à Marco"]) assert.ok(all.includes(k), k);
  assert.ok(all.indexOf("rencontra") < all.indexOf("avoua") && all.indexOf("avoua") < all.indexOf("pardonna"), "reading order");
  for (const x of b) assert.ok(x.text.length <= 300);
});

test("beats: one tiny task per prompt (no rubric, no names list); list numbers removed; wrong language detected", () => {
  const m = beatMessages({ excerpt: "Lina rencontra Marco.\nIls parlèrent.", lang: "fr" });
  assert.ok(!/Personnages|Contexte|Début|Fin|\*\*/.test(m[1].content));
  assert.equal(cleanBeat("1. Joao est là.\n2. Emna pleure.\n3. Fin du cours.\n4."), "Joao est là. Emna pleure. Fin du cours.");
  assert.ok(wrongLanguage("Emna conviviações com os outros alunos — embora João não esteja presente"), "real 0.5B output (Portuguese)");
  assert.ok(!wrongLanguage("Emna convoqua les autres élèves sur sa page pour leur parler du maître."));
});

for (const budget of [900, 650]) {
  test(`summarizeBeats: every prompt fits the app budget (${budget}), ~1 call per scene + 1, the ending reaches "En bref", cache resumes`, async () => {
    const t = story().repeat(3);
    const seen = [];
    const gen = async (msgs) => { seen.push(estimateTokens(msgs.map((x) => x.content).join("\n")) + 12); return /une seule phrase/.test(msgs[1].content) ? "Lina et Marco cherchent le bateau ensemble." : `Lina parle avec Marco (étape ${seen.length}). Ils cherchent le bateau.`; };
    const r = await summarizeBeats({ text: t, title: "Test", promptBudget: budget, gen });
    assert.ok(Math.max(...seen) <= budget, `${Math.max(...seen)} ≤ ${budget}`);
    assert.equal(r.calls, r.beats.length + 3, "one call per step + 3 one-sentence calls for En bref");
    assert.ok(r.beats.length >= 4 && r.beats.length <= 10);
    assert.match(r.final, /\*\*En bref\*\* — Lina et Marco cherchent le bateau ensemble\./);
    assert.ok(r.beats.at(-1).kind === "end");
    assert.match(r.final, /\*Fin\*/);
    const again = await summarizeBeats({ text: t, title: "Test", promptBudget: budget, gen: async () => { throw new Error("no AI call expected"); }, cache: r.outs, brief: r.brief });
    assert.equal(again.calls, 0);
    assert.equal(again.final, r.final);
  });
}

test("assembleSummary: a step the small model wrote twice is shown once", () => {
  const beats = ["Début", "Début", "Fin"].map((label, i) => ({ part: i + 1, label, text: "x" }));
  const f = assembleSummary({ names: [{ name: "Lina" }], beats, outs: ["Lina part.", "Lina part.", "Lina revient."], brief: "Lina part et revient.", lang: "fr" });
  assert.equal((f.match(/Lina part\./g) || []).length, 1);
  assert.match(f, /\*Fin\*\n- Lina revient\./);
});

test("OCR cleanup before the AI reads a story: footnotes, footnote marks, '4' for 'à', junk tokens, margin numbers", () => {
  const t = cleanStoryText("320 «Moi, je pars.\nil revint } 325 le soir\n1. Allusion à un poème de Baudelaire :\n«Là, tout n'est qu'ordre et beauté.»\nelle refoula à grand-peine 4 grand-peine ses larmes? et lut les Veda! dans Neagittayemi,5tlgtaea L'après-midi, score 227/046 au XXI° siècle, le 19ème jour.");
  assert.ok(!/Allusion|ordre et beauté|320|325|5tlgtaea|Neagittayemi|\?|!/.test(t), t);
  assert.match(t, /à grand-peine à grand-peine ses larmes et lut les Veda dans L'après-midi/);
  for (const k of ["227/046", "XXI°", "19ème"]) assert.ok(t.includes(k), k);
  // real 1.5B output turned OCR "concu" into « J'ai été con » : ç read as c is repaired first
  assert.equal(cleanStoryText("J'ai été concu, il a recu un garcon, la maison, la reconnaissance."), "J'ai été conçu, il a reçu un garçon, la maison, la reconnaissance.");
});

test("beats: the END of the story always reaches the AI word for word, and a first-person revelation late in the story gets its own step", () => {
  const filler = (k, w) => Array.from({ length: k }, (_, i) => `Le vent soufflait sur la plaine grise et les arbres pliaient, ${w} ${i}.`).join(" ");
  const t = [filler(30, "matin"), "«Je dois te dire la vérité, dit Marco à Lina. Nous avons volé la carte, mon père et moi. Nous sommes partis la nuit et nous avons menti à tout le village.»", filler(20, "soir"), "Lina apprit enfin que tout cela était un test de courage. Elle avait réussi l'examen."].join(" ");
  const b = keyBeats(t, { charsPerScene: 300, maxSentences: 2, endChars: 300, revealChars: 400 });
  const end = b.at(-1), rev = b.find((x) => x.kind === "reveal");
  const revText = b.filter((x) => x.kind === "reveal").map((x) => x.text).join("\n");
  assert.equal(end.kind, "end"); assert.equal(end.label, "Fin");
  assert.match(b.filter((x) => x.kind === "end").map((x) => x.text).join("\n"), /test de courage\.\nElle avait réussi l'examen\.$/);
  assert.ok(rev && /volé la carte/.test(revText), `revelation step: ${revText}`);
  assert.ok(b.indexOf(rev) < b.indexOf(end));
});

test("En bref: an invented year (real 0.5B: « en 1840 ») is retried with a stricter prompt, then replaced by the step's own sentence", async () => {
  const t = Array.from({ length: 40 }, (_, i) => `Lina marchait près de la mer avec Marco, jour ${i}.`).join(" ") + " Lina et Marco trouvèrent enfin le bateau perdu dans la grotte.";
  const asks = [];
  const gen = async (msgs) => { if (/une seule phrase/.test(msgs[1].content)) { asks.push(msgs[1].content); return "L'histoire se passe en 1840 à Paris."; } return "Lina marche avec Marco. Ils trouvent le bateau perdu dans la grotte."; };
  const r = await summarizeBeats({ text: t, title: "Test", promptBudget: 650, gen });
  assert.ok(asks.some((a) => /Aucun nombre/.test(a)), "stricter retry");
  assert.ok(!/1840|Paris/.test(r.brief), r.brief);
  assert.match(r.brief, /^Lina marche avec Marco\./);
});

// v0.7.1 (ARI, t184u: "for Les Frère du G5 … Nantes and Mars where carachters. It's places not characters"). Synthetic text only.
test("storyNames v0.7.1: cities, planets, rivers, brands are not characters; real characters stay", () => {
  const g5 = [
    "La ville de Nantes ne ressemblait plus à la photo de l'encyclopédie.", "De la Nantes originelle ne subsistaient que quelques rues.",
    "Il regarda une poignée de rues de la ville de Nantes, et pourtant ce spectacle le troubla.", "Mon gibier vivait seul. Né à Nantes, marié à trois reprises.",
    "Le code de la route, encore en vigueur sur Mars, avait été abandonné sur Terre.", "Le basket-ball, un sport en vogue sur Mars, suffisait.",
    "Il vivait dans les complexes souterrains de Mars.", "La table basse était en pierre de Mars.", "«Je viens de Mars, ai-je précisé.»",
    "On avait expédié sur Mars des vagues de pionniers.", "Mars ne fait pas exception à la règle.", "«On dirait que tu sors de Mars !»",
    "L'air était plus sain que celui de la Vieille Bleue.", "C'était propre aux habitants de la Vieille Bleue.", "Votre Vieille Bleue sera frappée.",
    "Comme la plupart des habitants de la Vieille Bleue, il considérait la colonie comme un territoire.",
    "Un homme dénommé Alban, surnommé Grizzli, entra.", "Le grand Grizzli peinait à reprendre son souffle.", "Quand Grizzli a débouché dans la rue, il a ri.",
    "Puis Grizzli lui a serré la main.", "Il marchait au bord de la Loire.", "La Loire coulait lentement.", "Il traversa la Loire.",
  ].join(" ");
  assert.deepEqual(storyNames(g5, 6).map((x) => x.name), ["Grizzli"]);
  const main = [
    "Si un jour je jouais ma vie dans la ville de Rezé, je serais surpris.", "J'aurais été incapable de situer Rezé sur une carte.",
    "Elle m'a parlé d'un petit boulot à Rezé.", "J'ai appris que Rezé était une ville de la périphérie.", "Il vivait dans un quartier de Rezé.",
    "«Rezé, c'est grand, non ?»", "J'ai sauté dans le premier tramway pour Rezé.", "Je me sens bien à Rezé.", "On m'a parlé de Rezé.",
    "Aussi, quand Joa, ma compagne, m'a parlé du travail, j'ai hésité.", "Allongée sur le lit, Joa a continué de lire.", "Cette nuit-là, Joa m'a embrassé.",
    "J'ai fermé les yeux, j'ai revu Joa.", "J'ai prononcé le code de Joa.", "Une voix masculine tout près de Joa.", "Les chaussures dont Joa m'a souvent vanté la ligne.",
    "Rendez-vous le lendemain matin à Nantes.", "La lèpre urbaine avait gangrené Nantes.", "Je suis rentré dans mon squat de Marne-la-Vallée.",
    "Il habitait un quartier délabré de l'ancienne Marne-la-Vallée.", "Le squat de Marne-la-Vallée était froid.",
  ].join(" ");
  assert.deepEqual(storyNames(main, 6).map((x) => x.name), ["Joa"]);
  const moda = [
    "La lenteur de Joao exaspérait Emna.", "Puis Emna regarda l'écran.", "«Salut, dit Emna.»", "Maitre Moda avait ralenti la cadence.", "Le visage de maitre Moda s'afficha.", "Les élèves de maitre Moda attendaient.",
    "Emna demanda pourquoi on avait imposé Joao aux autres.", "«Demandez à Joao !»", "En cette langue, répondit Joao.", "Joao avait intégré la classe.",
    "Emna reconnut la voix de Salomé, l'Espagnole.", "Alors Salomé apparut dans la fenêtre.", "Les parents des amies de Salomé vinrent.", "Enfin Salomé sourit.",
    "Ils fêtaient Noël ensemble.", "Noël approchait.", "Avant Noël, Emna voulait finir.", "Le cours venait du Brésil.", "Au Brésil, il pleuvait.", "Le Brésil était loin.",
    "Les actions AvanTech montaient.", "Le groupe AvanTech payait.", "Un programme AvanTech.", "Elle partit à Paris.", "Paris était gris.", "Il revint de Paris.",
    "La base sur la Lune brillait.", "Il regarda la Lune.", "Vers la Lune, la fusée monta.",
  ].join(" ");
  const names = storyNames(moda, 6).map((x) => x.name);
  for (const n of ["Emna", "Moda", "Joao", "Salomé"]) assert.ok(names.includes(n), `${n} kept: ${names}`);
  for (const n of ["Noël", "Brésil", "AvanTech", "Paris", "Lune"]) assert.ok(!names.includes(n), `${n} excluded: ${names}`);
  const jour = "Les noces de tante Marthe et d'oncle Stan revenaient chaque année. Et tante Marthe rit. Puis oncle Stan répondit. P'tit Tom, tu joues ? Alors Tom regarda l'écran. Puis Tom sourit. Le soir, tante Marthe chanta et oncle Stan dansa. Ils confièrent leur destinée à Soft-Tel. Les techniciens de Soft-Tel vinrent. L'encyclopédie Soft-Tel était grande.";
  const jn = storyNames(jour, 6).map((x) => x.name);
  for (const n of ["Marthe", "Stan", "Tom"]) assert.ok(jn.includes(n), `${n} kept: ${jn}`);
  assert.ok(!jn.includes("Soft"), `Soft-Tel excluded: ${jn}`);
});
