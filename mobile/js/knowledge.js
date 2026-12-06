// Built-in lesson pack: offline search over hand-written lesson cards (German, French, Maths, Chemistry, GE 11).
// A good match is shown directly (instant, no AI, labelled with its source); follow-up questions stay on the same card.
import { DE } from "./pack/de.js";
import { FR } from "./pack/fr.js";
import { MATHS } from "./pack/maths.js";
import { CHEM } from "./pack/chem.js";

export const CARDS = [...DE, ...FR, ...MATHS, ...CHEM];
export const SUBJECTS = {
  de: { fr: "Allemand", en: "German", de: "Deutsch" },
  fr: { fr: "Français", en: "French", de: "Französisch" },
  ma: { fr: "Maths", en: "Maths", de: "Mathe" },
  ch: { fr: "Chimie", en: "Chemistry", de: "Chemie" },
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
`.split(/\s+/).filter(Boolean));
// Words that pick a subject (they also count as search words).
const SUBJECT_HINTS = {
  de: /\b(german|allemand|deutsch|germanique)\b/,
  fr: /\b(french|francais|grammaire francaise|conjugaison)\b/,
  ma: /\b(maths?|mathematiques?|mathe|algebra|algebre|geometrie|geometry)\b/,
  ch: /\b(chimie|chemistry|chemie|chimique|chemical)\b/,
};
// Typos and variants → the word used on the cards (after folding and stemming).
const SYN = { coma: "komma", comma: "komma", virgul: "komma", kommata: "komma", haussatz: "hauptsatz", hauptsatz: "hauptsatz",
  relativesatz: "relativsatz", relatifsatz: "relativsatz", nebensatze: "nebensatz", akusativ: "akkusativ", akkusatif: "akkusativ",
  dative: "dativ", datif: "dativ", genitive: "genitiv", genitif: "genitiv", accusative: "akkusativ", accusatif: "akkusativ",
  nominative: "nominativ", nominatif: "nominativ", pythagora: "pythagore", pythagoras: "pythagore", pythagorean: "pythagore", pythagoricien: "pythagore", thale: "thales", tales: "thales",
  percent: "pourcentag", pourcent: "pourcentag", procent: "pourcentag", periodiqu: "periodic", period: "periodic" };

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
const DF = new Map();
for (const d of index) {
  const all = new Set([...d.kw, ...d.body]);
  for (const t of all) { VOCAB.add(t); DF.set(t, (DF.get(t) || 0) + 1); }
}
const N = index.length;
const idf = (t) => Math.log(1 + N / (DF.get(t) || N));
export const byId = (id) => CARDS.find((c) => c.id === id) || null;

export const MIN_SCORE = 5;
const FOLLOW_UP = /\b(explain|explique|erklar\w*) (it |that |this |ca |das )?(more|plus|mehr|again|encore|better|mieux|differently|autrement)|\b(more|plus) (detail|detailed|precis|simple|simplement)|\bi (don t|do not|dont|still don t) (understand|get)|\b(je )?(ne )?comprends? pas|\bpas compris|\bverstehe? (das |es )?nicht|\bdon t (you|we|i) need|\bdo (you|we|i) need|\bisn t (it|there)|\bn est ce pas|\bil (ne )?faut (pas|il)|\bfaut il\b|\bpourquoi\b|\bwhy\b|\bwarum\b|\b(another|other|more) example|\bun autre exemple|\bd autres exemples|\bnoch ein beispiel|\bexamples?\b|\bexemples?\b|^(and|but|so|et|mais|alors|donc|und|aber|also)\b|\bwhat about\b|\bet (si|pour|avec)\b|\bthe same\b|\bpareil\b|\bc est (faux|juste|vrai)|\bare you sure|\bt es sur|\bwrong\b/;

/** Is this question a follow-up ("explain more", "don't you need a comma?", "and why?")? */
export function isFollowUp(question) {
  const f = fold(question).replace(/\s+/g, " ").trim();
  return FOLLOW_UP.test(f) || tokens(f).length === 0;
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
export function findCard(question, { prev = null } = {}) {
  const ranked = rank(question);
  const best = ranked[0];
  // A question with words the pack doesn't know ("Reformation", "Australia") that matches a card on one word only
  // ("second") is about something else: no card.
  const unknown = [...new Set(tokens(question))].filter((t) => t.length >= 4 && !VOCAB.has(t) && !/^\d+$/.test(t));
  const offTopic = best && unknown.length > 0 && new Set(best.kwHits).size <= 1 && best.score < 3 * MIN_SCORE;
  const strong = best && !offTopic && best.score >= MIN_SCORE && best.kwHits.some((t) => idf(t) >= 1.5);
  const prevCard = prev ? byId(prev) : null;
  if (prevCard && isFollowUp(question)) {
    const prevKw = index.find((d) => d.card.id === prev).kw;
    // A different card wins only if it clearly brings a new topic (a key word the previous card doesn't have).
    const other = ranked.find((r) => r.card.id !== prev && r.score >= MIN_SCORE && r.kwHits.some((t) => !prevKw.has(t) && idf(t) >= 2));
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

const pick = (obj, lang) => obj?.[lang === "fr" || lang === "de" ? "fr" : "en"] ?? obj?.fr ?? "";
export const cardTitle = (card, lang) => pick(card.t, lang);
export const subjectName = (card, lang) => SUBJECTS[card.s]?.[lang] || SUBJECTS[card.s]?.en || card.s;

const L = {
  fr: { head: "Fiche de cours", more: "Plus de détails", meta: "📘 Fiche de cours de l'app (vérifiée), sans IA", done: "J'ai déjà montré tout ce que ma fiche dit sur ce sujet. Rappel de la règle :", ask: "Si ce n'est toujours pas clair, demande à ton prof ou relis ton cours." },
  en: { head: "Lesson card", more: "More detail", meta: "📘 From the app's lesson pack (checked), no AI", done: "I've already shown everything my card says about this. The rule again, in short:", ask: "If it's still not clear, ask your teacher or check your course." },
};
const lt = (lang) => (lang === "fr" || lang === "de" ? L.fr : L.en);

/** First lines of a card (the rule), for the "everything shown" case. */
function ruleSummary(card, lang) {
  const text = pick(card, lang);
  const list = text.split("\n").filter((l) => /^\s*(\d+\.|-)\s/.test(l)).slice(0, 3);
  return (list.length ? list : text.split("\n").slice(0, 3)).join("\n");
}

/** Markdown shown in the chat. section: -1 = main card, n = card.more[n], "done" = everything already shown. */
export function renderCard(card, lang, section = -1) {
  const t = lt(lang);
  const head = `📘 **${t.head} · ${subjectName(card, lang)} › ${cardTitle(card, lang)}**`;
  if (section === "done") return `${head}\n\n${t.done}\n\n${ruleSummary(card, lang)}\n\n${t.ask}`;
  if (section >= 0) return `${head} — *${t.more}*\n\n${pick(card.more[section], lang)}`;
  return `${head}\n\n${pick(card, lang)}`;
}
export const cardMeta = (lang) => lt(lang).meta;

/** The text given to the AI (what it must stick to). */
export function cardFacts(card, lang, shown = new Set()) {
  const parts = [`${cardTitle(card, lang)}\n${pick(card, lang)}`];
  for (const i of shown) if (card.more?.[i]) parts.push(pick(card.more[i], lang));
  return parts.join("\n\n").replace(/\*\*/g, "");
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
    const quoted = [...String(text).matchAll(/[„"“«]([^"”“«»]{8,160})[”"“»]|\*([^*\n]{12,160})\*/g)].map((m) => m[1] || m[2]);
    const lines = String(text).split("\n").map((l) => l.replace(/^\s*(\d+\.|[-*•])\s*/, "").trim());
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

/** Cards grouped by subject, for the Lessons tab. */
export function cardsBySubject() {
  const out = {};
  for (const c of CARDS) (out[c.s] ||= []).push(c);
  return out;
}
