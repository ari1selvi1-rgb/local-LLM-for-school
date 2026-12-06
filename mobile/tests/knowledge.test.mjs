// Built-in lesson pack: retrieval, follow-ups, card content and the AI-explanation check.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CARDS, findCard, nextSection, renderCard, groundedCheck, cardFacts, isFollowUp, nearestCards } from "../js/knowledge.js";
import { buildMessages } from "../js/prompts.js";

const ARI = [
  "How do you form a relative sentence in German?",
  "I don't understand can you explain more detailed, don't you need a coma?",
  "But don't you need a Haus Sätze and then the relativ sätze?",
];

test("ARI's three questions → the Relativsatz card, follow-ups stay on it and show new sections (no repeat)", () => {
  const r1 = findCard(ARI[0]);
  assert.equal(r1?.card.id, "de-relativsatz");
  const shown = new Set();
  const r2 = findCard(ARI[1], { prev: "de-relativsatz" });
  assert.equal(r2?.card.id, "de-relativsatz");
  assert.ok(r2.followUp);
  const s2 = nextSection(r2.card, shown, ARI[1]);
  assert.match(r2.card.more[s2].en, /Yes, you need a comma/);
  shown.add(s2);
  const r3 = findCard(ARI[2], { prev: "de-relativsatz" });
  assert.equal(r3?.card.id, "de-relativsatz");
  const s3 = nextSection(r3.card, shown, ARI[2]);
  assert.notEqual(s3, s2);
  assert.match(r3.card.more[s3].en, /Hauptsatz \+ Relativsatz/);
  shown.add(s3);
  assert.equal(nextSection(r3.card, shown, "explain more"), -1, "everything shown → the app says so instead of repeating");
  // The third question alone (fresh chat) also finds it.
  assert.equal(findCard(ARI[2])?.card.id, "de-relativsatz");
});

test("the Relativsatz card states comma, relative pronoun (gender/number/case), verb last, with correct examples", () => {
  const c = CARDS.find((x) => x.id === "de-relativsatz");
  for (const lang of ["en", "fr"]) {
    const md = renderCard(c, lang);
    assert.match(md, lang === "en" ? /comma/ : /virgule/);
    assert.match(md, lang === "en" ? /relative pronoun/ : /pronom relatif/);
    assert.match(md, lang === "en" ? /gender and number/ : /genre et son nombre/);
    assert.match(md, lang === "en" ? /verb goes to the end/ : /verbe conjugué va à la fin/);
    assert.match(md.replace(/\*\*/g, ""), /Das ist der Mann, der in Genf wohnt\./);
  }
  assert.match(renderCard(c, "en"), /That is the man who lives in Geneva/);
  assert.match(renderCard(c, "fr"), /C'est l'homme qui habite à Genève/);
});

const CASES = [
  ["C'est quoi le datif en allemand ?", "de-dativ"],
  ["Was ist der Dativ?", "de-dativ"],
  ["When do I use sein or haben in the Perfekt?", "de-perfekt"],
  ["What's the difference between weil and denn?", "de-konj-aduso"],
  ["How do adjective endings work in German?", "de-adjektiv"],
  ["What is V2 word order?", "de-v2"],
  ["modal verbs german", "de-modalverben"],
  ["Wie spät ist es auf Deutsch, halb acht?", "de-uhrzeit"],
  ["Comment on accorde le participe passé avec avoir ?", "fr-accord-pp-avoir"],
  ["Quelle est la différence entre une métaphore et une comparaison ?", "fr-figures-analogie"],
  ["imparfait ou passé simple", "fr-imparfait-ps"],
  ["C'est quoi un texte argumentatif ?", "fr-argumentation"],
  ["What is the Pythagorean theorem?", "ma-pythagore"],
  ["C'est quoi le théorème de Thalès ?", "ma-thales"],
  ["How do I calculate a percentage increase?", "ma-pourcentages"],
  ["C'est quoi la médiane ?", "ma-statistiques"],
  ["Qu'est-ce qu'une fonction affine ?", "ma-fonction-affine"],
  ["what are the rules for powers", "ma-puissances"],
  ["What is a mole in chemistry?", "ch-mole"],
  ["Comment équilibrer une équation chimique ?", "ch-equations"],
  ["What is the pH of an acid?", "ch-ph"],
  ["C'est quoi un isotope ?", "ch-isotopes"],
  ["liaison ionique", "ch-liaison-ionique"],
];
for (const [q, id] of CASES) {
  test(`retrieval: “${q}” → ${id}`, () => assert.equal(findCard(q)?.card.id, id));
}

test("questions the pack does not cover → no card (the AI answers, with a 'not sure' warning)", () => {
  for (const q of ["What is the capital of Australia?", "Explique la photosynthèse simplement", "Who won the world cup?",
    "Second question about the Reformation", "Tell me about the history of Geneva", "What is the second world war?"]) {
    assert.equal(findCard(q), null, q);
  }
});

test("a follow-up on a NEW topic leaves the old card", () => {
  assert.equal(findCard("and what about the Dativ?", { prev: "de-relativsatz" })?.card.id, "de-dativ");
  assert.equal(findCard("explain more", { prev: "ch-mole" })?.card.id, "ch-mole");
  assert.ok(isFollowUp("pourquoi ?") && isFollowUp("don't you need a comma?") && !isFollowUp("What is a mole in chemistry?"));
});

test("pack: 100+ cards, unique ids, every card has a French and an English text and a title", () => {
  assert.ok(CARDS.length >= 100, `${CARDS.length} cards`);
  assert.equal(new Set(CARDS.map((c) => c.id)).size, CARDS.length);
  const per = {};
  for (const c of CARDS) {
    per[c.s] = (per[c.s] || 0) + 1;
    assert.ok(c.fr?.length > 80 && c.en?.length > 80 && c.t?.fr && c.t?.en && c.kw, c.id);
    for (const m of c.more || []) assert.ok(m.fr && m.en, c.id);
    for (const d of c.deny || []) new RegExp(d, "i"); // valid regexes
    assert.ok(!/\$\{|undefined/.test(c.fr + c.en), c.id);
  }
  for (const s of ["de", "fr", "ma", "ch"]) assert.ok(per[s] >= 20, `${s}: ${per[s]}`);
});

test("maths/chem cards keep their LaTeX backslashes (no lost \\frac)", () => {
  const c = CARDS.find((x) => x.id === "ma-equation2");
  assert.match(c.fr, /\\dfrac\{-b \\pm \\sqrt\{\\Delta\}\}\{2a\}/);
});

test("AI explanation check: ARI's wrong answer is hidden, a grounded one is kept", () => {
  const c = CARDS.find((x) => x.id === "de-relativsatz");
  const wrong = "In German, you form a relative sentence by placing the verb after its direct object. For example: \"Ich schenke dir die Tasche.\" (I give you your wallet.)";
  assert.equal(groundedCheck(wrong, c).ok, false);
  assert.equal(groundedCheck("You need no comma there.", c).ok, false);
  assert.equal(groundedCheck("Du musst den Koffer im Auto anrufen.", c).ok, false, "invented German sentence");
  const good = "A relative clause adds information about a noun. After the comma comes der, die or das, and the verb goes to the end: \"Das ist der Mann, der in Genf wohnt.\"";
  assert.deepEqual(groundedCheck(good, c), { ok: true });
});

test("the AI explanation request carries the card and the rule to stick to it; no-card questions get a doubt warning", () => {
  const c = CARDS.find((x) => x.id === "de-relativsatz");
  const m = buildMessages(ARI[1], [], "steps", [], { card: cardFacts(c, "en", new Set([0])), lang: "en" });
  assert.match(m[0].content, /LESSON CARD/);
  assert.match(m[0].content, /Das ist der Mann, der in Genf wohnt/);
  assert.match(m[0].content, /Yes, you need a comma/);
  assert.equal(m.at(-1).content, ARI[1]);
  const n = buildMessages("What is the capital of Australia?", [], "steps", [], { noCard: true, lang: "en" });
  assert.match(n[0].content, /NOT covered by the app's lesson cards/);
});

test("ARI's three 'temps du récit' questions hit the narrative-tenses card", () => {
  const qs = [
    "Explique moi les temps du récit en français?",
    "Je veux dire, quelle temps de conjugaison sont utilisé dans les récits",
    "Mais quelle temps on utilise pour un récit?",
  ];
  for (const q of qs) {
    assert.equal(findCard(q)?.card.id, "fr-temps-recit", q);
    assert.equal(findCard(q, { prev: "fr-temps-recit" })?.card.id, "fr-temps-recit", `${q} (follow-up)`);
  }
  const c = findCard(qs[0]).card;
  for (const w of ["Passé simple", "premier plan", "Imparfait", "arrière-plan", "Plus-que-parfait", "antériorité", "Conditionnel présent", "futur dans le passé", "passé composé", "présent de narration"])
    assert.ok(c.fr.includes(w), w);
  assert.ok(!groundedCheck("Les temps du récit : le premier week-end de l'année est appelé lundi.", c).ok);
  assert.ok(!groundedCheck('On utilise deux temps de conjugaison : "a" et "un".', c).ok);
  assert.ok(groundedCheck("Dans un récit au passé, le passé simple sert aux actions principales et l'imparfait au décor.", c).ok);
});

test("nearestCards suggests close cards and nothing for gibberish", () => {
  assert.ok(nearestCards("conjugaison du subjonctif imparfait").length > 0);
  assert.deepEqual(nearestCards("xqzv wplk"), []);
});
