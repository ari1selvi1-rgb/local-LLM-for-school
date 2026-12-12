// Built-in lesson pack: offline search over hand-written lesson cards for every M1 (maturité) branch.
// A good match is shown directly (instant, no AI, labelled with its source); follow-up questions stay on the same card.
import { estimateTokens, trimToTokens, MAX_CARD_FACT_TOKENS } from "./budget.js";
import { DE } from "./pack/de.js";
import { FR } from "./pack/fr.js";
import { MATHS } from "./pack/maths.js";
import { CHEM } from "./pack/chem.js";
import { MATHS_M1A } from "./pack/maths-m1a.js";
import { MATHS_M1B } from "./pack/maths-m1b.js";
import { MATHS_M1C } from "./pack/maths-m1c.js";
import { MATHS_M1D } from "./pack/maths-m1d.js";
import { FR_M1 } from "./pack/fr-m1.js";
import { DE_M1 } from "./pack/de-m1.js";
import { AN } from "./pack/an.js";
import { IT } from "./pack/it.js";
import { LA } from "./pack/la.js";
import { PH } from "./pack/ph.js";
import { CH2 } from "./pack/ch2.js";
import { BI } from "./pack/bi.js";
import { HI } from "./pack/hi.js";
import { GE } from "./pack/ge.js";
import { IN } from "./pack/in.js";
import { EC } from "./pack/ec.js";
import { PL } from "./pack/pl.js";
import { withMethods } from "./pack/methods.js";

export const CARDS = [...DE, ...DE_M1, ...FR, ...FR_M1, ...MATHS, ...MATHS_M1A, ...MATHS_M1B, ...MATHS_M1C, ...MATHS_M1D,
  ...CHEM, ...CH2, ...AN, ...IT, ...LA, ...PH, ...BI, ...HI, ...GE, ...IN, ...EC, ...PL];
export const SUBJECTS = {
  de: { fr: "Allemand", en: "German", de: "Deutsch" },
  fr: { fr: "Français", en: "French", de: "Französisch" },
  ma: { fr: "Maths", en: "Maths", de: "Mathe" },
  ch: { fr: "Chimie", en: "Chemistry", de: "Chemie" },
  an: { fr: "Anglais", en: "English", de: "Englisch" },
  it: { fr: "Italien", en: "Italian", de: "Italienisch" },
  la: { fr: "Latin", en: "Latin", de: "Latein" },
  ph: { fr: "Physique", en: "Physics", de: "Physik" },
  bi: { fr: "Biologie", en: "Biology", de: "Biologie" },
  hi: { fr: "Histoire", en: "History", de: "Geschichte" },
  ge: { fr: "Géographie", en: "Geography", de: "Geografie" },
  in: { fr: "Informatique", en: "Computer science", de: "Informatik" },
  ec: { fr: "Économie & droit", en: "Economics & law", de: "Wirtschaft & Recht" },
  pl: { fr: "Philosophie", en: "Philosophy", de: "Philosophie" },
};

const STOP = new Set(`
a an and are as at be but by can could do does did for from how i if in into is it its me my of on or so that the their them then there
these this to was what when where which who why will with you your yours we our us he she they please tell know need want get got have has
had just like really also about some any much many more most very would should does don doesn isn aren t s re ve ll d m im not no yes ok okay
explain explique expliquer erklar erklare detailed detail details understand comprends comprendre compris verstehe help aide hilfe
au aux avec ce ces comment dans de des du elle en est et il je la le les leur mais me mon ne ou par pas pour qu que qui quoi sa se ses son sont sur
ta te tes ton tu un une vous nous y c j l n moi toi faut fait faire peux peut veux dire quel quelle quels quelles est-ce bien encore aussi
aber als am auf aus bei bin bist dass dem den der des die du ein eine einem einen einer er es fur hat ich ihr im ist mit nicht oder sie sind und
von was wie wir zu zum zur kannst kann mir mich bitte noch mal
pourquoi why warum meme same chose thing things rule rules regle regles question questions difference between entre use used using work works deux two zwei former forme form forms formed build construire bilden
calculate calculer calcul compute rechnen berechnen find trouver show montrer write ecrire say mean means meaning signifie veut go make give learn apprendre study revise reviser exam test examen controle
quoi quel cest est-ce qu-est-ce
quand wann quando utiliser utilise utilisent emploie employer verwenden benutzen usare uso
spiegami spiegare spiega spiegazione che cosa come perche dimmi parlami racconta funziona funktioniert funktionieren bedeutet heisst erzahl erzahle raconte
fonctionne fonctionnent fonctionner fonctionnement sert servent decris decrire presente parler parle formule formules formula formulas formel
coup donc alors oui ca cela celle celui ceux elles ils egal egale egaux equal equals equalling vaut valent combien dann allora quindi
wer who qui chi example examples exemple exemples beispiel beispiele esempio esempi another autre simplement simply simple einfach semplice semplicemente brievement briefly kurz
`.split(/\s+/).filter(Boolean));
// Words that pick a subject (they also count as search words).
const SUBJECT_HINTS = {
  de: /\b(german|allemand|deutsch|germanique)\b/,
  fr: /\b(french|francais|grammaire francaise|conjugaison)\b(?! revolution)/,
  ma: /\b(maths?|mathematiques?|mathe|algebra|algebre|geometrie|geometry)\b/,
  ch: /\b(chimie|chemistry|chemie|chimique|chemical|chimica)\b/,
  an: /\b(english|anglais|englisch|inglese)\b/,
  it: /\b(italian|italien|italiano|italienisch)\b/,
  la: /\b(latin|latein|latino|latine)\b/,
  ph: /\b(physique|physics|physik|fisica)\b/,
  bi: /\b(biologie|biology|bio|biologia|biologique)\b/,
  hi: /\b(histoire|history|geschichte|storia|historique|historical)\b/,
  ge: /\b(geographie|geography|geografie|geografia|geo)\b/,
  in: /\b(informatique|computer science|informatik|informatica|programmation|programming|python|coding|code python)\b/,
  ec: /\b(economie|economics|economy|wirtschaft|economia|juridique|diritto|droit (civil|prive|public|suisse)|swiss law)\b/,
  pl: /\b(philosophie|philosophy|philo|filosofia|philosophique|philosophe|philosopher)\b/,
};
// Typos and variants → the word used on the cards (after folding and stemming).
const SYN = { coma: "komma", comma: "komma", virgul: "komma", kommata: "komma", haussatz: "hauptsatz", hauptsatz: "hauptsatz",
  relativesatz: "relativsatz", relatifsatz: "relativsatz", nebensatze: "nebensatz", akusativ: "akkusativ", akkusatif: "akkusativ",
  dative: "dativ", datif: "dativ", genitive: "genitiv", genitif: "genitiv", accusative: "akkusativ", accusatif: "akkusativ",
  nominative: "nominativ", nominatif: "nominativ", pythagora: "pythagore", pythagoras: "pythagore", pythagorean: "pythagore", pythagoricien: "pythagore", thale: "thales", tales: "thales",
  percent: "pourcentag", pourcent: "pourcentag", procent: "pourcentag", periodiqu: "periodic", period: "periodic" };
// Same idea for whole words in other languages (Italian, German, English, French spellings) → a word the cards use.
const SYN_WORDS = {
  fotosintesi: "photosynthese", photosynthese: "photosynthese", zelle: "cellule", zellen: "cellule", cellula: "cellule", cellule: "cellule",
  mitochondrien: "mitochondrie", genetik: "genetique", genetica: "genetique", vererbung: "heredite", evoluzione: "evolution",
  verdauung: "digestion", digestione: "digestion", herz: "coeur", cuore: "coeur", heart: "coeur", blut: "sang", sangue: "sang",
  enzyme: "enzymes", enzimi: "enzymes", immunsystem: "immunitaire", ecosistema: "ecosysteme", okosystem: "ecosysteme",
  storia: "histoire", geschichte: "histoire", rivoluzione: "revolution", revolution: "revolution", guerra: "guerre", krieg: "guerre", weltkrieg: "guerre",
  reformation: "reforme", riforma: "reforme", kalvin: "calvin", calvino: "calvin", genf: "geneve", ginevra: "geneve", geneva: "geneve",
  kalter: "froide", francese: "francaise", inglese: "english", tedesco: "deutsch", kalte: "froide", kalten: "froide", newtonsche: "newton", newtonschen: "newton", gesetz: "law", gesetze: "law", laws: "law", lois: "loi", schweiz: "suisse", svizzera: "suisse", switzerland: "suisse", swiss: "suisse", eidgenossenschaft: "confederation",
  klima: "climat", clima: "climat", klimawandel: "climatique", glaciers: "glacier", gletscher: "glacier", ghiacciaio: "glacier",
  bevolkerung: "population", popolazione: "population", globalisierung: "mondialisation", globalizzazione: "mondialisation",
  kraft: "force", krafte: "force", forza: "force", energia: "energie", energy: "energie", druck: "pression", pressione: "pression",
  geschwindigkeit: "vitesse", velocita: "vitesse", beschleunigung: "acceleration", accelerazione: "acceleration", optik: "optique",
  linse: "lentille", lente: "lentille", strom: "courant", corrente: "courant", spannung: "tension", widerstand: "resistance",
  algoritmo: "algorithme", algorithmus: "algorithme", schleife: "boucle", ciclo: "boucle", funktion: "fonction", funzione: "fonction",
  binar: "binaire", binario: "binaire", nachfrage: "demande", domanda: "demande", angebot: "offre", offerta: "offre", vertrag: "contrat", contratto: "contrat",
  inflazione: "inflation", steuern: "impots", tasse: "impots", liberta: "liberte", freiheit: "liberte", freedom: "liberte", wahrheit: "verite", verita: "verite",
  morale: "morale", ethik: "morale", etica: "morale", ethics: "morale", gerechtigkeit: "justice", giustizia: "justice",
  passato: "passato", prossimo: "prossimo", congiuntivo: "congiuntivo", articoli: "articoli", plurale: "plurale",
  declinaison: "declinaison", deklination: "declinaison", declension: "declinaison", declinazione: "declinaison",
  oxidation: "oxydation", ossidazione: "oxydation", redox: "oxydoreduction", gleichgewicht: "equilibre", equilibrio: "equilibre",
};
for (const [a, b] of Object.entries(SYN_WORDS)) { const k = stem(fold(a)), v = stem(fold(b)); if (k !== v) SYN[k] = v; }

// Subject names ("en allemand", "in chemistry") pick the subject through SUBJECT_HINTS; they must not also score
// on a card whose title happens to contain them ("Lettre formelle en allemand", "Chimie organique").
const SUBJECT_WORD_LIST = `german allemand deutsch deutschen french francais francaise franzosisch maths math mathematiques mathematique mathe
  chimie chemistry chemie chimique chemical english anglais englisch italian italien italienne italiano italienisch latin latine latein
  physique physics physik biologie biology biologique histoire history geschichte historique geographie geography geografie
  informatique informatik philosophie philosophy philo economie economics`;
let SUBJECT_WORDS = null;
const subjectWords = () => SUBJECT_WORDS || (SUBJECT_WORDS = new Set(SUBJECT_WORD_LIST.split(/\s+/).filter(Boolean).map((w) => norm(w))));

export function fold(text) {
  return String(text ?? "").toLowerCase().replace(/ß/g, "ss").normalize("NFKD").replace(/\p{M}/gu, "")
    .replace(/[’'`]/g, " ");
}
export function stem(t) {
  if (t.length >= 5) for (const s of ["es", "en", "e", "s"]) if (t.endsWith(s) && t.length - s.length >= 4) return t.slice(0, -s.length);
  return t;
}
const norm = (t) => { const s = stem(t); return SYN[s] || SYN[t] || s; };
function words(text) { return fold(text).match(/[a-z0-9]+/g) || []; }
export function tokens(text, vocab = null) {
  const raw = words(text);
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i];
    if (!STOP.has(w) && w.length > 1) out.push(norm(w));
    // "relativ sätze" → relativsatz, "Haus Sätze" → hauptsatz: join two words when that makes a known word.
    if (vocab && i + 1 < raw.length && w.length >= 3 && raw[i + 1].length >= 3) {
      const j = norm(w + raw[i + 1]);
      if (vocab.has(j)) out.push(j);
    }
  }
  return out;
}

// ---------- index ----------
const index = CARDS.map((c) => {
  const kwText = `${c.t.fr} ${c.t.en} ${c.kw}`;
  const bodyText = `${c.fr} ${c.en} ${(c.more || []).map((m) => `${m.fr} ${m.en}`).join(" ")}`;
  return { card: c, kw: new Set(tokens(kwText)), body: new Set(tokens(bodyText)), title: new Set(tokens(`${c.t.fr} ${c.t.en}`)) };
});
const VOCAB = new Set();
const KW_VOCAB = new Set(index.flatMap((d) => [...d.kw]));
// v0.5.3: which subjects use each key word (a word of the card's own subject is never "off-topic")
const KW_SUBJ = new Map();
for (const d of index) for (const t of d.kw) { if (!KW_SUBJ.has(t)) KW_SUBJ.set(t, new Set()); KW_SUBJ.get(t).add(d.card.s); }
const DF = new Map();
for (const d of index) {
  const all = new Set([...d.kw, ...d.body]);
  for (const t of all) { VOCAB.add(t); DF.set(t, (DF.get(t) || 0) + 1); }
}
const N = index.length;
const idf = (t) => Math.log(1 + N / (DF.get(t) || N));
export const byId = (id) => CARDS.find((c) => c.id === id) || null;
// v0.5.1: the step-by-step methods are added AFTER the search index is built, so they never change which card a
// question finds; they are what the card shows for "how" questions and follow-ups.
withMethods(CARDS);

/** "Comment factoriser…", "how do I…", "explique la méthode": the student wants the method, not just the rule. */
const HOW = /\b(comment|methode|methodes|marche a suivre|etape|etapes|how|steps?|method|explique\w*|explain\w*|wie|schritt\w*|erklar\w*|factoris\w*|develop\w*|expand\w*|resoudre|resous|solve|calculer)\b/;
export const asksHow = (question) => HOW.test(fold(question));
export const howSections = (card) => (card.more || []).map((m, i) => (m.how ? i : -1)).filter((i) => i >= 0);
/** The method section that fits the question best (unseen first). -1 when the card has no method. */
export function bestHowSection(card, question, shown = new Set()) {
  const how = howSections(card);
  if (!how.length) return -1;
  const q = new Set(tokens(question, VOCAB));
  const order = [...how.filter((i) => !shown.has(i)), ...how.filter((i) => shown.has(i))];
  let best = order[0], bestScore = -1;
  for (const i of order) {
    const t = new Set(tokens(`${card.more[i].fr} ${card.more[i].en}`.slice(0, 160)));
    let sc = 0;
    for (const w of q) if (t.has(w)) sc += idf(w);
    if (sc > bestScore + 1e-9) { best = i; bestScore = sc; }
  }
  return best;
}

export const MIN_SCORE = 5;
const FOLLOW_UP = /\b(explain|explique|erklar\w*) (it |that |this |ca |das )?(more|plus|mehr|again|encore|better|mieux|differently|autrement)|\b(more|plus) (detail|detailed|precis|simple|simplement)|\bi (don t|do not|dont|still don t) (understand|get)|\b(je )?(ne )?comprends? pas|\bpas compris|\bverstehe? (das |es )?nicht|\bdon t (you|we|i) need|\bdo (you|we|i) need|\bisn t (it|there)|\bn est ce pas|\bil (ne )?faut (pas|il)|\bfaut il\b|\bpourquoi\b|\bwhy\b|\bwarum\b|\b(another|other|more) example|\bun autre exemple|\bd autres exemples|\bnoch ein beispiel|\bexamples?\b|\bexemples?\b|^(and|but|so|et|mais|alors|donc|und|aber|also)\b|\bwhat about\b|\bet (si|pour|avec)\b|\bthe same\b|\bpareil\b|\bc est (faux|juste|vrai)|\bare you sure|\bt es sur|\bwrong\b/;

const CONNECTOR_START = /^(du coup|donc|alors|et|ok|ok et|mais|et alors|en fait|so|and|then|ok so|but|well|and so|so then|und|aber|dann|allora|quindi|e|ma)\b/;
const ANAPHORA = /\b(elle|elles|il|ils|ca|cela|celle|celui|ceux|cette|ce dernier|son|sa|ses|leur|leurs|it|its|that|this|they|them|those|these|er|sie|es|das|dies)\b/;
export const ASKS_VALUE = /\b(egal\w*|equals?|vaut|valent|combien|how much|how many|what is it|what s it|resultat|result|valeur|value|formule|formula|unite|unit|gleich|quanto)\b/;
const wordCount = (f) => f.split(/\s+/).filter(Boolean).length;
/** Does the question point back to the previous topic ("elle est égale à quoi ?", "du coup ?", "and what is it equal to?")? */
export function isAnaphoric(question) {
  const f = fold(question).replace(/\s+/g, " ").trim();
  return wordCount(f) <= 10 && (ANAPHORA.test(f) || CONNECTOR_START.test(f));
}

/** Does it really point back with a pronoun ("elle est égale à quoi ?") or is it just a short connector question ("et le poids ?")? A question that names its topic again is not a pointer. */
export function pointsBack(question) {
  const f = fold(question).replace(/\s+/g, " ").trim();
  const w = wordCount(f);
  return w <= 10 && (ANAPHORA.test(f) || (CONNECTOR_START.test(f) && w <= 4));
}

/** Is this question a follow-up ("explain more", "don't you need a comma?", "and why?", "so what is it equal to?")? */
export function isFollowUp(question) {
  const f = fold(question).replace(/\s+/g, " ").trim();
  if (FOLLOW_UP.test(f) || tokens(f).length === 0) return true;
  if (isAnaphoric(question)) return true;
  // very short question about a value, with no topic word of its own ("égal à combien ?", "how much?")
  return wordCount(f) <= 7 && ASKS_VALUE.test(f) && tokens(f, VOCAB).filter((t) => KW_VOCAB.has(t) && !subjectWords().has(t)).length <= 1;
}

/** Score every card for a question. Returns [{card, score, kwHits:[...]}] best first. */
export function rank(question) {
  const f = fold(question);
  const q = [...new Set(tokens(f, VOCAB))];
  const hint = Object.keys(SUBJECT_HINTS).filter((s) => SUBJECT_HINTS[s].test(f));
  const out = index.map((d) => {
    let score = 0;
    const kwHits = [];
    for (const t of q) {
      if (hint.length && subjectWords().has(t)) continue;
      if (d.kw.has(t)) { score += (d.title.has(t) ? 3 : 2) * idf(t); kwHits.push(t); } else if (d.body.has(t)) score += 0.5 * idf(t);
    }
    if (hint.length && score > 0) score *= hint.includes(d.card.s) ? 1.3 : 0.6;
    // No subject named: on a tie, prefer the French-school card over the German-grammar one ("verbes pronominaux").
    else if (d.card.s === "de" && !/\b(german|deutsch|allemand|ich|der|die|das)\b/.test(f)) score *= 0.97;
    return { card: d.card, score: Math.round(score * 100) / 100, kwHits };
  });
  return out.sort((a, b) => b.score - a.score);
}

/**
 * Find the lesson card for a question. `prev` = the card id of the previous card answer (for follow-ups).
 * Returns { card, score, followUp } or null when nothing matches well (then the AI answers, with a "not sure" bias).
 */
// v0.5.3: near-misses found by an audit ("system of inequations" → the single-inequality card; "solve an inequality"
// → the geography card about social inequalities; "équation du second degré" → the 1st-degree card). When a question
// names the topic this explicitly, these rules decide before the word ranking. Most specific first. Text is folded.
const INEQ = /\b(in[e]?quation|inequalit|inegalit[e]?s? (?:du|de degre|a resoudre|lineaire)|ungleichung)/;
const SYST = /\b(systeme|system|systems|plusieurs|several|multiple|simultan|gleichungssystem|ungleichungssystem|both)/;
const ROUTES = [
  { id: "ma-systemes-inequations", test: (q) => /ungleichungssystem|ungleichungen/.test(q) || (INEQ.test(q) && SYST.test(q)) },
  { id: "m1-inequations-rationnelles", test: (q) => INEQ.test(q) && /\b(rationnel|quotient|fraction)/.test(q) },
  { id: "m1-inequations", test: (q) => INEQ.test(q) && /(\b2e\b|\b2eme\b|second|deuxieme|quadrati|tableau de signes|trinome|x\^?2|x²)/.test(q) },
  { id: "ma-inequations", test: (q) => INEQ.test(q) && !/\b(idh|developpement|pays|richesse|social|sociale|revenu|monde|world|countr)/.test(q) },
  { id: "m1-systemes-3x3", test: (q) => SYST.test(q) && /equation|gleichung/.test(q) && /(\b3\b|trois|three|gauss|3x3|drei)/.test(q) },
  { id: "ma-systemes", test: (q) => (SYST.test(q) && /equation|gleichung/.test(q)) || /(deux|two|zwei) (equations|gleichungen)/.test(q) },
  { id: "ma-equation2", test: (q) => /equation|gleichung/.test(q) && /(\b2e\b|\b2eme\b|second|deuxieme|quadrati|discriminant|delta|ax2|x\^2|x²)/.test(q) },
  { id: "de-akkusativ", test: (q) => /\b(german|allemand|deutsch)/.test(q) && /\b(cases|les cas|kasus|faelle|falle)\b/.test(q) },
];
export function routeCard(question) {
  const q = fold(question);
  for (const r of ROUTES) if (r.test(q)) { const card = byId(r.id); if (card) return card; }
  return null;
}

export function findCard(question, { prev = null } = {}) {
  const routed = routeCard(question);
  if (routed) return { card: routed, score: 99, followUp: routed.id === prev, routed: true };
  const ranked = rank(question);
  const best = ranked[0];
  // A question with words the pack doesn't know ("Reformation", "Australia") that matches a card on one word only
  // ("second") is about something else: no card.
  // Words that are no card's key word (only in card bodies, or nowhere) count as "unknown" here.
  const unknown = [...new Set(tokens(question))].filter((t) => t.length >= 3 && !KW_VOCAB.has(t) && !subjectWords().has(t) && !/^\d+$/.test(t));
  const hits = best ? new Set(best.kwHits).size : 0;
  const offTopic = best && best.score < 3 * MIN_SCORE && ((unknown.length > 0 && hits <= 1) || (unknown.length >= 2 && hits <= 2));
  const strong = best && !offTopic && best.score >= MIN_SCORE && best.kwHits.some((t) => idf(t) >= 1.5);
  const prevCard = prev ? byId(prev) : null;
  if (prevCard && isFollowUp(question)) {
    const prevKw = index.find((d) => d.card.id === prev).kw;
    // A different card wins only if it clearly brings a new topic (a key word the previous card doesn't have).
    const anaphoric = isAnaphoric(question) || ASKS_VALUE.test(fold(question));
    const other = ranked.find((r) => r.card.id !== prev && r.score >= (anaphoric ? 2 * MIN_SCORE : MIN_SCORE) && r.kwHits.some((t) => !prevKw.has(t) && idf(t) >= (anaphoric ? 2.5 : 2)));
    const own = ranked.find((r) => r.card.id === prev);
    if (!other || (own && own.score >= other.score)) return { card: prevCard, score: own?.score || 0, followUp: true };
    return { card: other.card, score: other.score, followUp: false };
  }
  if (!strong) return null;
  return { card: best.card, score: best.score, followUp: false };
}

/** Closest cards for a question nothing matched well (shown as suggestions, never as an answer). */
export function nearestCards(question, n = 3) {
  return rank(question).filter((r) => r.score >= 1 && r.kwHits.length).slice(0, n).map((r) => r.card);
}

/** Pick the next "more" section for a follow-up: the unseen one that best matches the question, else the next unseen. */
export function nextSection(card, shown, question) {
  const more = card.more || [];
  const unseen = more.map((_, i) => i).filter((i) => !shown.has(i));
  if (!unseen.length) return -1;
  const q = new Set(tokens(question, VOCAB));
  let best = unseen[0];
  let bestScore = -1;
  for (const i of unseen) {
    const t = new Set(tokens(`${more[i].fr} ${more[i].en}`));
    let s = 0;
    for (const w of q) if (t.has(w)) s += idf(w);
    if (s > bestScore + 1e-9) { best = i; bestScore = s; }
  }
  return best;
}

/** Split a card (main text and "more" sections) into its bullets / lines. */
function cardChunks(card, lang) {
  const texts = [pick(card, lang), ...(card.more || []).filter((m) => !m.how).map((m) => pick(m, lang))]; // methods are for "how" questions
  const chunks = [];
  for (const text of texts) {
    let cur = null;
    for (const line of text.split("\n")) {
      if (/^\s{2,}\S/.test(line) && cur) cur += "\n" + line;
      else { if (cur) chunks.push(cur); cur = line; }
    }
    if (cur) chunks.push(cur);
  }
  return chunks.filter((c) => c.trim().length > 12);
}

/**
 * For a follow-up like "elle est égale à quoi ?": the part of the card that answers it (a bullet with the formula / value
 * that is about the topic of the previous question). Returns the markdown chunk or null when nothing on the card clearly answers.
 */
export function focusedPart(card, question, lang, prevQuestion = "") {
  const f = fold(question);
  const wantsValue = ASKS_VALUE.test(f);
  const q = new Set(tokens(question, VOCAB));
  const pq = new Set(tokens(prevQuestion, VOCAB));
  const title = new Set(tokens(`${card.t.fr} ${card.t.en}`));
  let best = null, bestScore = 0, second = 0;
  for (const c of cardChunks(card, lang)) {
    const ct = new Set(tokens(c));
    let sc = 0;
    for (const w of q) if (ct.has(w)) sc += idf(w);
    for (const w of pq) if (ct.has(w) && !q.has(w)) sc += 0.7 * idf(w);
    if (!sc && !(wantsValue && !pq.size)) { /* no topical overlap at all */ }
    const hasValue = /=|\d/.test(c);
    if (wantsValue && hasValue && sc > 0) sc += 2.5;
    else if (wantsValue && hasValue && title.size) { for (const w of title) if (ct.has(w)) { sc += 1; break; } }
    if (sc > bestScore) { second = bestScore; bestScore = sc; best = c; } else if (sc > second) second = sc;
  }
  return bestScore >= 3 && best ? best.replace(/^\s*[-•]\s+/, "").trim() : null;
}

const pick = (obj, lang) => (lang === "de" && obj?.de) || obj?.[lang === "fr" || lang === "de" ? "fr" : "en"] || obj?.fr || "";
export const cardTitle = (card, lang) => pick(card.t, lang);
export const subjectName = (card, lang) => SUBJECTS[card.s]?.[lang] || SUBJECTS[card.s]?.en || card.s;

const L = {
  fr: { head: "Fiche de cours", more: "Plus de détails", part: "Ce que dit la fiche à ce sujet", meta: "📘 Fiche de cours de l'app (vérifiée), sans IA", review: "Je reprends la fiche autrement, point par point :", reviewTip: "Pour aller plus loin : écris un exemple précis (par ex. ton exercice) et je le fais avec toi, ou appuie sur « Explique-moi autrement ».", practice: "Exemple détaillé, vérifié par l'app", method: "Méthode pas à pas" },
  en: { head: "Lesson card", more: "More detail", part: "What the card says about this", meta: "📘 From the app's lesson pack (checked), no AI", review: "Here is the card again, point by point:", reviewTip: "To go further: type a precise example (e.g. your exercise) and I'll work through it with you, or tap “Explain it differently”.", practice: "Worked example, checked by the app", method: "Method step by step" },
};
const lt = (lang) => (lang === "fr" || lang === "de" ? L.fr : L.en);

/** First lines of a card (the rule), for the "everything shown" case. */
function ruleSummary(card, lang) {
  const text = pick(card, lang);
  const list = text.split("\n").filter((l) => /^\s*(\d+\.|-)\s/.test(l)).slice(0, 3);
  return (list.length ? list : text.split("\n").slice(0, 3)).join("\n");
}

/** The card's lines as a numbered list (a different view of it when everything was already shown). */
function pointByPoint(card, lang) {
  const lines = pick(card, lang).split("\n").map((l) => l.replace(/^\s*(\d+\.|[-•])\s+/, "").trim()).filter((l) => l && !/^👉/.test(l));
  return lines.map((l, i) => `${i + 1}. ${l}`).join("\n");
}
/** Header for a worked example from the app's engines. */
export function practiceHead(card, lang) {
  const t = lt(lang);
  return `📘 **${t.head} · ${subjectName(card, lang)} › ${cardTitle(card, lang)}** — *${t.practice}*`;
}

/** Markdown shown in the chat. section: -1 = main card, n = card.more[n], "done" = everything already shown. */
export function renderCard(card, lang, section = -1, part = null) {
  const t = lt(lang);
  if (part) return `📘 **${t.head} · ${subjectName(card, lang)} › ${cardTitle(card, lang)}** — *${t.part}*\n\n${part}`;
  const head = `📘 **${t.head} · ${subjectName(card, lang)} › ${cardTitle(card, lang)}**`;
  if (section === "done" || section === "review") return `${head} — *${t.review}*\n\n${pointByPoint(card, lang)}\n\n👉 ${t.reviewTip}`;
  if (section >= 0) return `${head} — *${card.more[section].how ? t.method : t.more}*\n\n${pick(card.more[section], lang)}`;
  return `${head}\n\n${pick(card, lang)}`;
}
export const cardMeta = (lang) => lt(lang).meta;

/** The text given to the AI (what it must stick to). */
export function cardFacts(card, lang, shown = new Set(), maxTokens = MAX_CARD_FACT_TOKENS) {
  // v0.5.2: the card's rule first, then at most the LAST section shown (not every method and worked example),
  // all within a small token budget: a long prompt made the iPhone GPU stop the small AI.
  const main = `${cardTitle(card, lang)}\n${pick(card, lang)}`.replace(/\*\*/g, "");
  const last = [...shown].filter((i) => card.more?.[i]).pop();
  const base = trimToTokens(main, last === undefined ? maxTokens : Math.ceil(maxTokens * 0.6));
  if (last === undefined) return base;
  const left = maxTokens - estimateTokens(base);
  if (left < 60) return base;
  return `${base}\n\n${trimToTokens(pick(card.more[last], lang).replace(/\*\*/g, ""), left)}`;
}

/** Short history text for a card answer (the facts, never AI words). */
export const cardHistoryText = (card, lang) => `[${lt(lang).head}: ${cardTitle(card, lang)}] ${ruleSummary(card, lang).replace(/\*\*/g, "")}`;

// ---------- checking an AI explanation against the card ----------
const ALL_TEXT = new Map();
function cardText(card) {
  if (!ALL_TEXT.has(card.id)) ALL_TEXT.set(card.id, fold(`${card.fr} ${card.en} ${(card.more || []).map((m) => `${m.fr} ${m.en}`).join(" ")}`).replace(/[*_]/g, "").replace(/\s+/g, " "));
  return ALL_TEXT.get(card.id);
}
const GERMAN_WORDS = /\b(ich|du|er|sie|es|wir|ihr|ist|bin|sind|der|die|das|den|dem|ein|eine|einen|habe|hat|haben|wohnt|muss|kann|nicht|und|weil|dass)\b/i;

/**
 * Does an AI text stay within the card? Fails if it matches one of the card's "deny" rules (a known wrong rule),
 * or (German/French cards) quotes an example sentence that is not on the card (invented examples are where the small model goes wrong).
 */
export function groundedCheck(text, card) {
  const f = fold(text);
  for (const d of card.deny || []) if (new RegExp(d, "i").test(f)) return { ok: false, reason: `contradicts the card (${d})` };
  if (card.s === "de" || card.s === "fr") {
    // v0.6.0: a bold heading of the answer plan ("**La règle, étape par étape** :", "**Piège à éviter**") is not a quoted
    // example: bold text followed by ":" or at the end of its line is dropped before looking for invented examples.
    // (A bolded example sentence — ending with . ! ? or longer than 6 words — is still checked.)
    text = String(text).replace(/\*\*([^*\n]{1,60})\*\*(?=[ \t]*(?::|$))/gm, (m, h) => (/[.!?]\s*$/.test(h) || h.trim().split(/\s+/).length > 6 ? m : h));
    const quoted = [...String(text).matchAll(/[„"“«]([^"”“«»]{8,160})[”"“»]|\*([^*\n]{12,160})\*/g)].map((m) => m[1] || m[2]);
    // v0.5.2: "**Main clause**: Das ist der Mann, der in Genf wohnt." is the card's example with a label in front
    const lines = String(text).split("\n").map((l) => l.replace(/^\s*(\d+\.|[-*•])\s*/, "").replace(/^\*\*[^*]{1,40}\*\*\s*:?\s*|^[\p{L} ]{1,30}:\s+(?=\p{Lu})/u, "").trim());
    const candidates = [...quoted, ...lines.filter((l) => card.s === "de" && GERMAN_WORDS.test(l) && /[.!?]$/.test(l) && l.split(/\s+/).length <= 14 && !/[a-z]{3,}ing\b|\bthe\b|\ble\b|\bla\b/i.test(l))];
    const hay = cardText(card);
    for (const c of candidates) {
      const sentence = fold(c).replace(/[*_]/g, "").replace(/\s*[—–-]\s.*$/, "").replace(/\s*\(.*?\)\s*/g, " ").replace(/[.!?:]+$/, "").replace(/\s+/g, " ").trim();
      if (sentence.split(" ").length < 3) continue;
      if (card.s === "de" && !GERMAN_WORDS.test(sentence)) continue;
      if (!hay.includes(sentence)) return { ok: false, reason: `example not on the card: “${c.slice(0, 60)}”` };
    }
  }
  return { ok: true };
}

/**
 * Subject words in an AI text that belong to OTHER cards (a rare key word of the pack, e.g. "inertie" in a gravitation explanation)
 * and are neither on this card nor in the question: the small model dragged in a concept the card doesn't have.
 */
// v0.5.2: ordinary school / explanation words are never a "foreign concept", even if some card has them as a key word.
// Real Qwen2.5-0.5B explanations were hidden 18 times out of 30 only because of words like these (valeur, méthode,
// opération, solution, résultat, expression…). Wrong facts are still caught by the number, contradiction and example checks.
const EXPLAIN_WORDS = ("object objects objet objets position positions amount state states written without second third fourth first during information region regions région régions solving solve solved solves either whether infinity infinite infini infinie unendlich number numbers line lines values value satisfy satisfies common overlap overlapping shaded shade graph graphs plane half boundary condition conditions together simultaneously separately intersection interval intervals inclusive exclusive greater smaller bigger larger positive negative variable variables unknown process approach technique strategy concept concepts important understand understanding practice remember general generally specific particular different similar following involves involve called known means describe describes represents represent determine identify consider notice result results correct answer reponse reponses resultat resultats exercice exercices demande demander question questions phrase phrases entier entiere " +
  "exemple exemples methode methodes etape etapes regle regles verifier verification controle controler calcul calculer donnee donnees formule " +
  "simple simplement simplifier important attention piege erreur erreurs retenir valeur valeurs inferieur inferieure superieur superieure nul nulle " +
  "resolution resoudre complexe complexes exister existe lorsque lorsqu resume resumer savoir signe signes oppose opposee operation operations " +
  "general generale generalement expression expressions clair claire claires inverse inverser relation relations variable variables quadratique " +
  "constant constante constantes condition conditions probleme problemes produit produits compose composer composant composants multiplication " +
  "million millions solution solutions element elements intervalle intervalles evenement evenements travail travailler grand grande quantite " +
  "quantites particulier particuliere particulierement quotidien quotidienne petit petite fraction appeler appele appelle conclusion " +
  "answer answers result results exercise because sound sounds sentence sentences whole example examples method step steps rule rules check " +
  "checking mistake mistakes remember problem value values solution solutions expression operation general simple simplify variable constant " +
  "antwort ergebnis aufgabe beispiel regel schritt schritte satz fehler weil wert loesung").split(" ");
let EXPLAIN_STEMS = null;
export function foreignTerms(text, card, extraText = "") {
  EXPLAIN_STEMS ||= new Set(EXPLAIN_WORDS.map((w) => norm(w)));
  const have = new Set((fold(`${card.t.fr} ${card.t.en} ${card.kw} ${cardText(card)} ${extraText}`).match(/[a-z0-9]+/g) || []).map((w) => w.slice(0, 5)));
  const out = new Set();
  const same = new Set();
  let content = 0, onCard = 0;
  for (const w of words(text)) {
    if (w.length >= 6) { content += 1; if (have.has(w.slice(0, 5))) onCard += 1; }
    if (w.length < 6 || have.has(w.slice(0, 5))) continue;
    const t = norm(w);
    if (EXPLAIN_STEMS.has(t)) continue;
    if (!(KW_VOCAB.has(t) && idf(t) >= 2.5)) continue;
    // v0.5.3: a key word of the card's OWN subject is much weaker evidence than one from another subject
    if (KW_SUBJ.get(t)?.has(card.s)) same.add(t); else out.add(t);
  }
  const res = [...out, ...same];
  res.off = out.size;
  res.onCard = content ? onCard / content : 1; // share of the long words that the card (or the question) also uses
  return res;
}
export const cardPlainText = (card) => `${card.fr} ${card.en} ${(card.more || []).map((m) => `${m.fr} ${m.en}`).join(" ")}`;

/** Cards grouped by subject, for the Lessons tab. */
/** Lessons-tab search: title substring matches first (works while typing), then ranked matches. */
export function searchCards(query, subject = null, n = 40) {
  const q = fold(query).replace(/\s+/g, " ").trim();
  if (!q) return [];
  const ok = (c) => !subject || c.s === subject;
  const seen = new Set();
  const out = [];
  const add = (c) => { if (ok(c) && !seen.has(c.id)) { seen.add(c.id); out.push(c); } };
  for (const c of CARDS) if (fold(`${c.t.fr} | ${c.t.en}`).includes(q)) add(c);
  if (q.length >= 3) for (const r of rank(query)) { if (r.score < 1 || !r.kwHits.length) break; add(r.card); }
  return out.slice(0, n);
}

export function cardsBySubject() {
  const out = {};
  for (const c of CARDS) (out[c.s] ||= []).push(c);
  return out;
}
