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
  for (const q of ["What is the capital of Australia?", "Who won the world cup?", "Who is the president of the United States?",
    "Quelle est la recette de la fondue ?", "How tall is the Eiffel Tower?", "What is quantum physics?", "Explique-moi le Big Bang",
    "Explain black holes", "Quel est le meilleur film de 2025 ?", "Explique les fractions égyptiennes"]) {
    assert.equal(findCard(q), null, q);
  }
});

test("v0.4.0: questions that had no card before now hit the new M1 cards", () => {
  assert.equal(findCard("Explique la photosynthèse simplement")?.card.id, "bi-photosynthese");
  assert.equal(findCard("Second question about the Reformation")?.card.id, "hi-reforme-geneve");
  assert.equal(findCard("Tell me about the history of Geneva")?.card.id, "hi-reforme-geneve");
  assert.equal(findCard("What is the second world war?")?.card.id, "hi-seconde-guerre-mondiale");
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
  assert.ok(CARDS.length >= 400, `${CARDS.length} cards`);
  const MIN = { de: 45, fr: 40, ma: 85, ch: 35, an: 20, it: 10, la: 10, ph: 20, bi: 20, hi: 18, ge: 15, in: 10, ec: 10, pl: 8 };
  for (const [s, n] of Object.entries(MIN)) assert.ok(per[s] >= n, `${s}: ${per[s]}`);
  assert.ok(per.ma === Math.max(...Object.values(per)), "maths is the deepest subject");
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

// ---------- v0.4.0: every M1 branch ----------
const M1_CASES = [
  // Maths niveau avancé
  ["Résoudre une inéquation du second degré", "m1-inequations"],
  ["Comment faire un tableau de signes ?", "m1-tableau-signes"],
  ["Qu'est-ce que la forme canonique ?", "m1-forme-canonique"],
  ["Explique la fonction réciproque", "m1-reciproque"],
  ["Qu'est-ce que la composition de fonctions ?", "m1-composition"],
  ["Logarithme propriétés", "m1-logarithme"],
  ["Suites géométriques", "m1-suites"],
  ["Le théorème du cosinus", "m1-theoreme-cosinus"],
  ["Le cercle trigonométrique", "m1-cercle-trigo"],
  ["Explain the unit circle", "m1-cercle-trigo"],
  ["Produit scalaire", "m1-produit-scalaire"],
  ["Loi binomiale", "m1-loi-binomiale"],
  ["Calculer le PGCD", "m1-arithmetique"],
  ["Division euclidienne de polynômes", "m1-division-polynomes"],
  ["Comment convertir des degrés en radians ?", "m1-radians"],
  ["Équation d'un cercle", "m1-cercle-equation"],
  // Français M1
  ["Comment écrire un commentaire de texte ?", "fr-commentaire"],
  ["Comment faire une dissertation ?", "fr-dissertation"],
  ["Quelles sont les tonalités d'un texte ?", "fr-tonalites"],
  // Allemand B1/B2
  ["Erkläre das Passiv", "de-passiv"],
  ["Konjunktiv I indirekte Rede", "de-konjunktiv1"],
  ["Comment écrire une lettre formelle en allemand ?", "de-formeller-brief"],
  // Anglais
  ["Explain the present perfect", "an-present-perfect"],
  ["English conditionals", "an-conditionals"],
  ["Passive voice in English", "an-passive"],
  ["Reported speech in English", "an-reported-speech"],
  // Italien
  ["Comment conjuguer au passato prossimo en italien ?", "it-passato-prossimo"],
  ["Italian articles il lo la", "it-articoli"],
  ["Mi piace o mi piacciono ?", "it-riflessivi-piacere"],
  // Latin
  ["Latin ablative absolute", "la-participes-ablatif-absolu"],
  ["Comment traduire une phrase latine ?", "la-methode-traduction"],
  ["La proposition infinitive en latin", "la-proposition-infinitive"],
  // Physique
  ["Explain Newton's second law", "ph-lois-newton"],
  ["Qu'est-ce que la poussée d'Archimède ?", "ph-archimede"],
  ["Formule de l'énergie cinétique", "ph-travail-energie"],
  ["Loi d'Ohm", "ph-electricite"],
  ["Explain refraction and Snell's law", "ph-refraction"],
  // Chimie M1
  ["Comment équilibrer une réaction d'oxydoréduction ?", "ch-oxydoreduction"],
  ["pH d'un acide faible", "ch-acides-faibles"],
  ["Explain Le Chatelier's principle", "ch-equilibre"],
  ["Explique les forces intermoléculaires", "ch-polarite-interactions"],
  // Biologie
  ["Comment fonctionne la mitose ?", "bi-mitose"],
  ["Explain Mendel's laws with a Punnett square", "bi-mendel"],
  ["C'est quoi l'osmose ?", "bi-membrane-osmose"],
  ["La sélection naturelle", "bi-evolution"],
  // Histoire
  ["Explique la Réforme protestante à Genève", "hi-reforme-geneve"],
  ["Quand a eu lieu la Révolution française ?", "hi-revolution-francaise"],
  ["What was the French Revolution?", "hi-revolution-francaise"],
  ["Explique la constitution suisse de 1848", "hi-suisse-1848"],
  ["Qu'est-ce que la guerre froide ?", "hi-guerre-froide"],
  // Géographie
  ["Comment lire un climogramme ?", "ge-climogramme"],
  ["Qu'est-ce que la tectonique des plaques ?", "ge-tectonique"],
  ["La transition démographique", "ge-population"],
  // Informatique
  ["Comment faire une boucle for en Python ?", "in-python-boucles"],
  ["How do I convert decimal to binary?", "in-binaire"],
  ["What is an algorithm?", "in-algorithme"],
  // Économie & droit
  ["Explique l'offre et la demande", "ec-offre-demande"],
  ["Explain the Swiss popular initiative and referendum", "ec-institutions-suisses"],
  ["Qu'est-ce que l'inflation ?", "ec-macroeconomie"],
  // Philosophie
  ["Qu'est-ce que l'allégorie de la caverne ?", "pl-platon-caverne"],
  ["Explain Kant's categorical imperative", "pl-morale"],
  ["Le cogito de Descartes", "pl-descartes-connaissance"],
];
for (const [q, id] of M1_CASES) {
  test(`M1 retrieval: “${q}” → ${id}`, () => assert.equal(findCard(q)?.card.id, id));
}

test("German / Italian phrasings find the same cards (synonyms)", () => {
  assert.equal(findCard("Wie funktioniert die Photosynthese?")?.card.id, "bi-photosynthese");
  assert.equal(findCard("Che cos'è la fotosintesi?")?.card.id, "bi-photosynthese");
  assert.equal(findCard("Spiegami la rivoluzione francese")?.card.id, "hi-revolution-francaise");
  assert.equal(findCard("Was ist der Kalte Krieg?")?.card.id, "hi-guerre-froide");
  assert.equal(findCard("Erkläre das Newtonsche Gesetz")?.card.id, "ph-lois-newton");
});

test("no cross-subject mix-ups: the subject named in the question wins", () => {
  assert.equal(findCard("Le passif en allemand")?.card.s, "de");
  assert.equal(findCard("Passive voice in English")?.card.s, "an");
  assert.equal(findCard("Le passif en latin")?.card.s, "la");
  assert.equal(findCard("Le subjonctif en italien")?.card.id, "it-congiuntivo");
  assert.equal(findCard("Quand utiliser le subjonctif en français ?")?.card.id, "fr-subjonctif");
  assert.equal(findCard("Les verbes irréguliers anglais")?.card.id, "an-irregular-verbs");
  assert.equal(findCard("C'est quoi le datif en allemand ?")?.card.id, "de-dativ");
  assert.equal(findCard("What is a mole in chemistry?")?.card.id, "ch-mole");
  assert.equal(findCard("Les vecteurs en physique")?.card.s, "ph");
  assert.equal(findCard("Qu'est-ce qu'un vecteur ?")?.card.s, "ma");
  assert.equal(findCard("La révolution industrielle")?.card.id, "hi-revolution-industrielle");
});

test("follow-ups stay on the new cards; a new topic switches", () => {
  assert.equal(findCard("explique plus", { prev: "bi-mitose" })?.card.id, "bi-mitose");
  assert.equal(findCard("pourquoi ?", { prev: "hi-reforme-geneve" })?.card.id, "hi-reforme-geneve");
  assert.equal(findCard("and another example", { prev: "ph-mrua" })?.card.id, "ph-mrua");
  assert.equal(findCard("et la méiose ?", { prev: "bi-mitose" })?.card.id, "bi-meiose");
  assert.equal(findCard("and what about the Cold War?", { prev: "hi-seconde-guerre-mondiale" })?.card.id, "hi-guerre-froide");
});

test("new cards: key facts are right", () => {
  const c = (id) => CARDS.find((x) => x.id === id);
  assert.match(c("hi-reforme-geneve").fr, /\*\*21 mai 1536\*\*/);
  assert.match(c("hi-reforme-geneve").fr, /\*\*1541\*\*/);
  assert.match(c("hi-suisse-origines").fr, /\*\*1291\*\*/);
  assert.match(c("bi-adn").fr, /\*\*A–T\*\*, \*\*C–G\*\*/);
  assert.match(c("ph-chute-libre").fr, /9,81/);
  assert.match(c("ec-institutions-suisses").fr, /100 000 signatures/);
  assert.match(c("ec-institutions-suisses").fr, /50 000 signatures/);
  assert.match(c("la-sum-possum").fr, /\*\*sumus\*\*/);
  assert.match(c("it-essere-avere-irregolari").fr, /abbiamo/);
});
