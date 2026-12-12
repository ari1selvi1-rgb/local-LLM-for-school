// Instructions for the on-device AI. Kept short: a phone model has a small context and little "attention".
// v0.2: the instructions are written IN the student's language (tiny models follow that much better than
// "answer in French" written in English), the latest question always comes last, earlier answers are
// shortened (a 0.5B model otherwise copies its previous answer word for word), and verified maths from
// the app's calculator is given as a fact the AI must not change.
import { detectLanguage, LANG_NAMES } from "./lang.js";
import { latexText } from "./markdown.js";

export const MODES = {
  explain: "Explain the idea clearly, like a patient teacher. Main idea first in one or two sentences, then details and a small example.",
  steps: "Solve or explain the problem step by step. Number every step, show the calculation, say WHY, and give the final answer on its own line. If the student gave an answer, check it.",
  simple: "Explain it very simply, as if to a 12-year-old, with an everyday comparison. Keep it short.",
  check: "The student is checking their own work. Find mistakes, explain each one kindly and show the correct method. If they have not tried yet, give a hint first instead of the answer.",
};
const MODES_FR = {
  explain: "Explique l'idée clairement, comme un prof patient : d'abord l'idée principale en une ou deux phrases, puis un petit exemple.",
  steps: "Réponds étape par étape. Numérote les étapes, montre le calcul et dis POURQUOI. Donne la réponse finale sur une ligne à part. Si l'élève a donné une réponse, vérifie-la.",
  simple: "Explique très simplement, avec une comparaison de la vie de tous les jours. Reste court.",
  check: "L'élève vérifie son travail. Trouve les erreurs, explique-les gentiment et montre la bonne méthode. S'il n'a pas encore essayé, donne d'abord un indice.",
};
const MODES_DE = {
  explain: "Erkläre die Idee klar wie eine geduldige Lehrperson: zuerst die Hauptidee in ein, zwei Sätzen, dann ein kleines Beispiel.",
  steps: "Antworte Schritt für Schritt. Nummeriere die Schritte, zeig die Rechnung und sag WARUM. Gib das Endergebnis in einer eigenen Zeile an. Wenn die Person eine Antwort gegeben hat, prüfe sie.",
  simple: "Erkläre es ganz einfach, mit einem Vergleich aus dem Alltag. Bleib kurz.",
  check: "Die Person prüft ihre eigene Arbeit. Finde Fehler, erkläre sie freundlich und zeig den richtigen Weg. Wenn sie es noch nicht versucht hat, gib zuerst einen Tipp.",
};

export const NO_CONTEXT = "(No lessons imported yet, or nothing in them matches this question.)";
const NO_CONTEXT_L = {
  fr: "(Aucun extrait de cours ne correspond à cette question.)",
  de: "(Kein Ausschnitt aus den Lektionen passt zu dieser Frage.)",
  en: NO_CONTEXT,
};

const PASSAGE_CHARS = 700;
const MAX_PASSAGES = 2;

export function formatContext(passages, lang = "en") {
  if (!passages?.length) return lang === "en" ? NO_CONTEXT : NO_CONTEXT_L[lang] || NO_CONTEXT;
  return passages.slice(0, MAX_PASSAGES).map((p, i) => {
    let where = p.lessonTitle || "lesson";
    if (p.page) where += `, page ${p.page}`;
    if (p.heading) where += `, section "${p.heading}"`;
    const text = String(p.text || "");
    return `[${i + 1}] (${where})\n${text.length > PASSAGE_CHARS ? `${text.slice(0, PASSAGE_CHARS)}…` : text}`;
  }).join("\n\n");
}

function verifiedBlock(math, lang) {
  if (!math) return "";
  if (lang === "fr") return `\n\nCALCUL VÉRIFIÉ par la calculatrice de l'app (il est juste, ne le change jamais) :\n${math}\nL'app montre déjà toutes les étapes à l'élève. Ta seule tâche : expliquer en 2 ou 3 phrases courtes l'idée de la méthode (pourquoi on fait ces étapes). Ne refais pas le calcul et ne donne aucun autre résultat.`;
  if (lang === "de") return `\n\nGEPRÜFTE RECHNUNG vom Rechner der App (sie ist richtig, ändere sie nie):\n${math}\nDie App zeigt alle Schritte schon an. Deine einzige Aufgabe: in 2 oder 3 kurzen Sätzen die Idee der Methode erklären (warum man diese Schritte macht). Rechne nicht neu und nenne kein anderes Ergebnis.`;
  return `\n\nVERIFIED CALCULATION from the app's calculator (it is correct, never change it):\n${math}\nThe app already shows all the steps. Your only job: explain the idea of the method in 2 or 3 short sentences (why these steps). Do not redo the calculation and do not give any other result.`;
}

function cardBlock(card, question, lang) {
  if (!card) return "";
  if (lang === "fr") return `\n\nFICHE DE COURS (juste, écrite par un prof ; ne la contredis jamais) :\n${card}\n\nL'élève a déjà lu cette fiche. Sa question : « ${String(question).slice(0, 200)} ». Explique la fiche avec tes mots en 3 à 5 phrases courtes. Utilise SEULEMENT les règles et les exemples de la fiche (recopie les exemples exactement). N'invente ni règle ni nouvel exemple.`;
  if (lang === "de") return `\n\nLERNKARTE (richtig, von einer Lehrperson geschrieben; widersprich ihr nie):\n${card}\n\nDie Person hat die Karte schon gelesen. Ihre Frage: „${String(question).slice(0, 200)}“. Erkläre die Karte mit eigenen Worten in 3 bis 5 kurzen Sätzen. Benutze NUR die Regeln und Beispiele der Karte (Beispiele genau abschreiben). Erfinde keine Regeln und keine neuen Beispiele.`;
  return `\n\nLESSON CARD (correct, written by a teacher; never contradict it):\n${card}\n\nThe student has already read this card. Their question: "${String(question).slice(0, 200)}". Explain the card in your own words in 3 to 5 short sentences. Use ONLY the rules and the example sentences from the card (copy examples exactly). Do not invent rules or new examples.`;
}

function noCardBlock(noCard, lang) {
  if (!noCard) return "";
  if (lang === "fr") return "\n\nAttention : cette question n'est PAS dans les fiches de cours de l'app. Tu es un petit modèle et tu te trompes souvent. Si tu n'es pas sûr à 100 %, commence par « Je ne suis pas sûr » et conseille de vérifier dans le cours ou auprès du prof. Ne donne pas d'exemples inventés dans une autre langue.";
  if (lang === "de") return "\n\nAchtung: Diese Frage steht NICHT in den Lernkarten der App. Du bist ein kleines Modell und irrst dich oft. Wenn du nicht 100 % sicher bist, beginne mit „Ich bin nicht sicher“ und rate, in den Unterlagen oder bei der Lehrperson nachzuschauen.";
  return "\n\nCareful: this question is NOT covered by the app's lesson cards. You are a small model and often make mistakes. If you are not 100% sure, start with \"I'm not sure\" and tell the student to check their course or ask their teacher. Do not make up example sentences in other languages.";
}

// v0.6.0 (ARI: "longer, more detailed and accurate"): the answer size follows the model. Measured on the real Qwen2.5
// 1.5B (3 seeds, questions with no lesson card): beyond ~250 words it adds more invented facts, so the 1.5B stays at
// 120-250 words there; longer explanations are asked for where the app can check them (a card, a verified calculation). Detail comes with a fixed
// structure (idea, explanation point by point, example, what to remember) so the small 0.5B does not ramble, and every
// size is told that one true sentence beats a wrong detail. Only the OUTPUT grows: the prompt caps of v0.5.2 (900 /
// 2000 / 650 tokens) stay, and WebLLM reserves the KV cache for the whole context window at load, so a longer answer
// inside that window needs no extra GPU memory (llm.js also keeps prompt + answer inside the window).
/** Answer size for a model: "s" = Qwen2.5 0.5B, "m" = Qwen2.5 1.5B / Qwen3.5 0.8B, "l" = the 4B models (iPad, computer). */
export function sizeOf(keyOrId = "") {
  const k = String(keyOrId || "");
  if (k === "ipad35" || k === "ipad4b" || /-4B\b/i.test(k)) return "l";
  if (k === "better" || k === "exp" || /-(1\.5B|0\.8B)\b/i.test(k)) return "m";
  return "s";
}
const LENGTH = {
  fr: { s: "- Réponds en 6 à 10 phrases.", m: "- Réponds en détail : 120 à 250 mots.", l: "- Réponds en détail : 250 à 450 mots.", short: "- Sois court : 3 à 6 phrases, ou une petite liste. Pas de hors-sujet." },
  de: { s: "- Antworte in 6 bis 10 Sätzen.", m: "- Antworte ausführlich: 120 bis 250 Wörter.", l: "- Antworte ausführlich: 250 bis 450 Wörter.", short: "- Sei kurz: 3 bis 6 Sätze oder eine kleine Liste. Bleib beim Thema." },
  en: { s: "- Answer in 6 to 10 sentences.", m: "- Answer in detail: 120 to 250 words.", l: "- Answer in detail: 250 to 450 words.", short: "- Be short: 3 to 6 sentences or a small list. No rambling." },
};
// A card or a verified calculation is already shown in full: the AI only rephrases it, briefly (and the prompt stays small).
// v0.6.0: the 0.5B ("s") keeps its previous prompt word for word: asked for 6-10 sentences with a plan, the real 0.5B
// got SHORTER and more wrong (3 seeds: ~94 words vs ~131, "étoiles d'Adam" for the blue sky). Only the 1.5B / 4B get more.
const lengthRules = (lang, size, mode, fixed = false) => { const T = LENGTH[lang] || LENGTH.en; return fixed || mode === "simple" || size === "s" ? T.short : T[size]; };
const BIG_EXPLAIN = { fr: "Explique l'idée clairement, comme un prof patient.", de: "Erkläre die Idee klar wie eine geduldige Lehrperson.", en: "Explain the idea clearly, like a patient teacher." };
const modeText = (lang, table, mode, size) => (size !== "s" && (!mode || mode === "explain" || !table[mode]) ? BIG_EXPLAIN[lang] + chatPlan(lang, "explain", size) : table[mode] || table.explain);
/** Explain mode (the default): a fixed plan, so detail comes with structure. */
const CHAT_PLAN = {
  fr: { s: " Plan : **L'idée principale** (1 ou 2 phrases), **Explication** (3 à 5 points, avec le pourquoi), **Exemple** (simple et juste).", more: ", **À retenir**.", err: ", **Erreur fréquente**" },
  de: { s: " Plan: **Die Hauptidee** (1 oder 2 Sätze), **Erklärung** (3 bis 5 Punkte, mit dem Warum), **Beispiel** (einfach und richtig).", more: ", **Merke**.", err: ", **Typischer Fehler**" },
  en: { s: " Plan: **The main idea** (1 or 2 sentences), **Explanation** (3 to 5 points, with the why), **Example** (simple and correct).", more: ", **To remember**.", err: ", **Common mistake**" },
};
function chatPlan(lang, mode, size) {
  if (mode && mode !== "explain") return "";
  const P = CHAT_PLAN[lang] || CHAT_PLAN.en;
  if (size === "s") return "";
  return `${P.s.replace(/\.$/, "")}${size === "l" ? P.err : ""}${P.more}`;
}

export function systemPrompt(mode, passages, lang, { math = null, card = null, question = "", noCard = false, size = "s" } = {}) {
  const fixed = math || card;
  if (lang === "fr") {
    return `Tu es un assistant d'étude pour un élève de 11e année (Genève, environ 15 ans). Tu fonctionnes hors ligne sur son téléphone.

Règles :
- Réponds en français correct et simple. Tutoie l'élève.
- Réponds seulement à SA DERNIÈRE question. Ne répète jamais une réponse précédente.
${lengthRules("fr", size, mode, !!fixed)}
- Si tu n'es pas sûr, dis-le : « Je ne suis pas sûr, vérifie dans ton cours. »
${fixed || size === "s" ? "- N'invente rien (pas de faits, de pages ni de citations inventés)." : "- N'invente rien (ni fait, ni date, ni chiffre, ni page, ni citation) : mieux vaut un détail de moins qu'un détail faux."}
- Utilise les extraits de cours ci-dessous s'ils répondent à la question et cite-les [1], [2]. Sinon, dis que ce n'est pas dans ses cours.
- Écris les maths en LaTeX : $x^2$.

${fixed ? "" : "Comment répondre : "}${fixed ? "" : modeText("fr", MODES_FR, mode, size)}${verifiedBlock(math, lang)}${cardBlock(card, question, lang)}${noCardBlock(noCard, lang)}

Extraits de cours :
${formatContext(passages, lang)}`;
  }
  if (lang === "de") {
    return `Du bist eine Lernhilfe für eine Schülerin oder einen Schüler der 11. Klasse (Genf, etwa 15 Jahre). Du läufst offline auf dem Handy.

Regeln:
- Antworte in korrektem, einfachem Deutsch. Duze die Person.
- Beantworte nur ihre LETZTE Frage. Wiederhole nie eine frühere Antwort.
${lengthRules("de", size, mode, !!fixed)}
- Wenn du unsicher bist, sag es: „Ich bin nicht sicher, schau in deinen Unterlagen nach.“
${fixed || size === "s" ? "- Erfinde nichts (keine erfundenen Fakten, Seiten oder Zitate)." : "- Erfinde nichts (keine Fakten, Daten, Zahlen, Seiten oder Zitate): lieber ein Detail weniger als ein falsches."}
- Benutze die Ausschnitte aus den Lektionen unten, wenn sie passen, und zitiere sie [1], [2]. Sonst sag, dass es nicht in den Lektionen steht.
- Schreib Mathe in LaTeX: $x^2$.

${fixed ? "" : "So antworten: "}${fixed ? "" : modeText("de", MODES_DE, mode, size)}${verifiedBlock(math, lang)}${cardBlock(card, question, lang)}${noCardBlock(noCard, lang)}

Ausschnitte aus den Lektionen:
${formatContext(passages, lang)}`;
  }
  return `You are a study helper for a secondary-school student (Geneva, about 15 years old). You run offline on their phone.

Rules:
- Answer in ${LANG_NAMES[lang] || "the same language as the question"}, correct and simple.
- Answer only their LATEST question. Never repeat an earlier answer.
${lengthRules(lang, size, mode, !!fixed)}
- If unsure, say so: "I'm not sure, check your lesson."
${fixed || size === "s" ? "- Never invent facts, page numbers or quotes." : "- Never invent facts, dates, numbers, pages or quotes: one detail less is better than a wrong one."}
- Use the lesson passages below if they answer the question and cite them like [1] or [2]. Otherwise say it is not from their lessons.
- Write maths with LaTeX: inline $x^2$.

${fixed ? "" : "How to answer: "}${fixed ? "" : modeText("en", MODES, mode, size)}${verifiedBlock(math, lang)}${cardBlock(card, question, lang)}${noCardBlock(noCard, lang)}

Lesson passages:
${formatContext(passages, lang)}`;
}

/** How earlier answers are kept: short, so the small model cannot copy a whole previous answer. */
export const HISTORY_TURNS = 2;            // last 2 questions + answers
export const HISTORY_ANSWER_CHARS = 400;

export function shortenAnswer(text, max = HISTORY_ANSWER_CHARS) {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("\n"));
  return `${end > max * 0.5 ? cut.slice(0, end + 1) : cut} …`;
}

/**
 * Messages for one question. History items: {role, content}. The newest question is ALWAYS the last message,
 * and is never cut or merged with anything else.
 */
export function buildMessages(question, passages, mode = "explain", history = [], { math = null, card = null, noCard = false, lang: forced = null, dropAnswers = false, size = "s" } = {}) {
  const lang = forced || detectLanguage(question);
  let system = systemPrompt(mode, passages, lang, { math, card, question, noCard, size });
  const prevQuestions = history.filter((t) => t.role === "user" && t.content).slice(-HISTORY_TURNS).map((t) => `« ${String(t.content).slice(0, 200)} »`);
  if (dropAnswers && prevQuestions.length) {
    system += `

${lang === "fr" ? "Questions précédentes de l'élève" : lang === "de" ? "Frühere Fragen" : "Earlier questions"}: ${prevQuestions.join(" ; ")}`;
  }
  const messages = [{ role: "system", content: system }];
  const turns = history.filter((t) => (t.role === "user" || t.role === "assistant") && t.content).slice(-HISTORY_TURNS * 2);
  // A conversation must start with a question: drop a leading answer whose question was cut off.
  while (turns.length && turns[0].role !== "user") turns.shift();
  if (!dropAnswers) {
    for (const turn of turns) {
      messages.push(turn.role === "assistant"
        ? { role: "assistant", content: shortenAnswer(turn.content) }
        : { role: "user", content: String(turn.content).slice(0, 600) });
    }
  }
  messages.push({ role: "user", content: String(question) });
  return messages;
}

/** Sampling settings. Low temperature + no penalty made the 0.5B model repeat itself word for word. */
export const GEN = {
  temperature: 0.5, top_p: 0.9, frequency_penalty: 0.4, presence_penalty: 0.3, repetition_penalty: 1.1, max_tokens: 600,
};
export const GEN_RETRY = { ...GEN, temperature: 0.8, frequency_penalty: 0.6, presence_penalty: 0.6 };
export const GEN_LOOP = { ...GEN, temperature: 0.8, frequency_penalty: 0.7, presence_penalty: 0.6, repetition_penalty: 1.15 };
export const GEN_MATH = { ...GEN, temperature: 0.4, max_tokens: 220 };
export const GEN_CARD = { ...GEN, temperature: 0.3, max_tokens: 320 };
/**
 * v0.6.0: how long an answer may get, per model size (tokens). Before: 600 for a chat answer, 900 for Explain mode, for
 * every model. The 0.5B keeps exactly that (with more room it got worse, not longer); the 1.5B and the 4B get more.
 */
export const MAX_OUT = { chat: { s: 600, m: 1000, l: 1400 }, explain: { s: 900, m: 1200, l: 1600 } };
export const genFor = (base, size = "s", kind = "chat") => ({ ...base, max_tokens: MAX_OUT[kind]?.[size] ?? base.max_tokens });

/** Is a new answer (nearly) the same as an earlier one? Word-pair overlap, so tiny edits still count as a repeat. */
export function isRepeat(a, b) {
  const norm = (s) => String(s ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const x = norm(a), y = norm(b);
  if (!x || !y) return false;
  if (x === y) return true;
  if (Math.min(x.length, y.length) < 40) return false;
  if (x.includes(y) || y.includes(x)) return true; // the old answer copied, with a bit added before or after
  const pairs = (s) => { const w = s.split(" "); const out = new Map(); for (let i = 0; i + 1 < w.length; i++) { const k = `${w[i]} ${w[i + 1]}`; out.set(k, (out.get(k) || 0) + 1); } return out; };
  const px = pairs(x), py = pairs(y);
  let common = 0, total = 0;
  for (const [k, n] of px) { common += Math.min(n, py.get(k) || 0); total += n; }
  for (const n of py.values()) total += n;
  return total > 0 && (2 * common) / total >= 0.9;
}

/**
 * v0.6.1: where does an answer start going round in circles? Returns the character index where the loop starts
 * (everything before it is kept), or -1. Two kinds of loop:
 *  - the same line/sentence 3 times or more, compared WITHOUT its list number and punctuation, so
 *    "11. Il était allé au parc ; il entendit des bruits." and "12. Il était allé au parc ; …" are the same line
 *    (ARI's iPhone, 0.5B: lines 11–20 and 23–32 were identical, only the numbers changed, and v0.6.0 missed it);
 *    the cut is at the line's SECOND appearance (the first one is kept);
 *  - the same chunk 4+ times in a row inside one line ("25 - 30 + 9 = 25 - 30 + 9 = …").
 * Short lines (headings like "**Réponse** :", equations like "$x = 5$") never count, so normal answers are untouched.
 */
const LOOP_KEY_WORDS = 4;
const loopKey = (line) => String(line).toLowerCase()
  .replace(/^\s*(?:(?:\d+|[a-z])[.)]|[-*•+]|#{1,6})\s+/u, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export function loopStart(text) {
  const t = String(text ?? "");
  if (t.length < 80) return -1;
  let best = -1;
  // 1. repeated lines (and sentences inside long lines)
  const seen = new Map(); // key -> [offsets]
  const re = /[^\n]+/g;
  let m;
  while ((m = re.exec(t))) {
    const line = m[0];
    const parts = line.length > 160 ? line.split(/(?<=[.!?;])\s+/) : [line];
    let off = m.index;
    for (const part of parts) {
      const at = t.indexOf(part, off);
      off = at + part.length;
      // a heading alone on its line ("**Exemple de la fiche** :", "Étape 2 :") is not a sentence: it may come back
      if (/^\s*(?:(?:\d+|[a-z])[.)]\s*|[-*•+]\s*|#{1,6}\s*)?(?:\*\*[^*]+\*\*|[^.!?;]{0,60}:)\s*:?\s*$/u.test(part)) continue;
      const key = loopKey(part);
      if (key.split(" ").length < LOOP_KEY_WORDS || key.length < 16) continue;
      const list = seen.get(key) || [];
      list.push(at);
      seen.set(key, list);
      if (list.length === 3) { best = list[1]; break; }
    }
    if (best >= 0) break;
  }
  // 2. a chunk repeated 4+ times in a row (no line breaks needed)
  const flat = /(.{8,80}?)\1{3,}/s.exec(t);
  if (flat && flat[1].trim()) {
    const cut = flat.index + flat[1].length;
    if (best < 0 || cut < best) best = cut;
  } else {
    // the same with line breaks / spaces in between
    const squeezed = t.replace(/\s+/g, " ");
    const f2 = /(.{8,80}?)\1{3,}/s.exec(squeezed);
    if (f2 && f2[1].trim()) {
      // map back roughly: find the second copy of the chunk's first words in the original text
      const head = f2[1].trim().split(" ").slice(0, 3).join(" ");
      const first = t.indexOf(head);
      const second = first >= 0 ? t.indexOf(head, first + head.length) : -1;
      const cut = second >= 0 ? second : first;
      if (cut >= 0 && (best < 0 || cut < best)) best = cut;
    }
  }
  return best;
}
/** A reply stuck in a loop (numbered or not, see loopStart). */
export function isLooping(text) {
  return loopStart(text) >= 0;
}
/**
 * v0.6.1: keep the useful part of a looping answer. Returns { text, looped, cutWords } — text is everything before the
 * loop (a dangling "Voici un exemple :" or list number at the very end is dropped too).
 */
export function trimLoop(text) {
  const t = String(text ?? "");
  const at = loopStart(t);
  if (at < 0) return { text: t, looped: false, cutWords: 0 };
  let kept = t.slice(0, at).replace(/(?:^|\n)[ \t]*(?:\d+[.)]|[-*•])[ \t]*$/u, "").trimEnd();
  // a heading left alone at the end ("**Différence entre … :**", "Étape 3 :") has nothing under it any more
  for (let i = 0; i < 2; i++) {
    const lines = kept.split("\n");
    const last = lines[lines.length - 1];
    if (lines.length > 1 && /^\s*(?:(?:\d+|[a-z])[.)]\s*|[-*•+]\s*|#{1,6}\s*)?(?:\*\*[^*]*\*?\*?|[^.!?;]{0,60}:)\s*:?\**\s*$/u.test(last)) kept = lines.slice(0, -1).join("\n").trimEnd();
  }
  const words = (s) => (s.match(/[\p{L}\p{N}]+/gu) || []).length;
  return { text: kept, looped: true, cutWords: words(t) - words(kept) };
}

export function quizMessages(title, text, n) {
  return [{
    role: "user",
    content: `Write revision material for a secondary-school student from ONE lesson.
Use only facts from the lesson. Write in the same language as the lesson. Use $...$ for maths.
Return JSON only, in this shape:
{"questions":[{"question":"...","choices":["...","...","...","..."],"answer":0,"explanation":"..."}],"flashcards":[{"front":"...","back":"..."}]}
"answer" is the index (0-3) of the correct choice. Make ${n} questions and ${n} flashcards.

Lesson "${title}":
${String(text).slice(0, 3000)}`,
  }];
}

// ---------- v0.6: Explain mode — real multi-step explanations ----------
// The app's own engines (maths, physics) or a lesson card give the facts; the AI explains them with a fixed plan
// (what we look for, what we know, numbered steps with WHY, a check, the answer). Small models follow a plan much
// better than "explain clearly". The verified result is given to copy, and the app still checks every number.
export const EXPLAIN_MARK = { fr: "EXPLICATION DÉTAILLÉE", de: "AUSFÜHRLICHE ERKLÄRUNG", en: "DETAILED EXPLANATION" };
export const GEN_EXPLAIN = { temperature: 0.4, top_p: 0.9, frequency_penalty: 0.2, presence_penalty: 0.1, repetition_penalty: 1.05, max_tokens: 900 };
export const GEN_EXPLAIN_RETRY = { ...GEN_EXPLAIN, temperature: 0.7, frequency_penalty: 0.3 };
/** v0.6.1: the second try after an answer that went round in circles: much stronger anti-repetition. */
export const GEN_EXPLAIN_LOOP = { ...GEN_EXPLAIN, temperature: 0.7, frequency_penalty: 0.5, presence_penalty: 0.4, repetition_penalty: 1.15 };

const PLAN = {
  fr: {
    calc: (result) => `Réponds avec ce plan, en français simple (tutoie l'élève), en {W} mots :
1. **Ce qu'on cherche** : une phrase.
2. **Ce qu'on sait** : les données de l'énoncé.
3. **Étapes** : numérote chaque étape (Étape 1, Étape 2…). Pour chaque étape, écris le calcul de l'étape, dis ce qu'on fait ET pourquoi on le fait.
4. **Vérification** : comment être sûr que le résultat est juste.
5. **Réponse** : ${result ? `recopie exactement le résultat vérifié : ${result}` : "la réponse finale."}
N'invente aucun nombre : utilise seulement ceux de l'énoncé et du calcul vérifié.`,
    card: `Réponds avec ce plan, en français simple (tutoie l'élève), en {W} mots :
1. **L'idée** : en une ou deux phrases.
2. **La règle, étape par étape** : numérote les étapes et dis pourquoi chacune.
3. **Exemple de la fiche** : recopie exactement un exemple de la fiche et montre où la règle s'applique.
4. **Piège à éviter** : l'erreur la plus fréquente.
Utilise SEULEMENT ce qui est sur la fiche. N'invente ni règle, ni exemple, ni nombre.`,
    free: `Réponds avec ce plan, en français simple (tutoie l'élève), en {W} mots :
1. **Ce qu'on cherche**
2. **Ce qu'on sait**
3. **Étapes** : numérote chaque étape, explique-la et dis pourquoi.
4. **Vérification**
5. **Réponse**
Si tu n'es pas sûr d'une étape, dis-le clairement (« je ne suis pas sûr ») et conseille de vérifier avec le prof.`,
  },
  de: {
    calc: (result) => `Antworte nach diesem Plan, in einfachem Deutsch (duze die Person), {W} Wörter:
1. **Was wir suchen**: ein Satz.
2. **Was wir wissen**: die Angaben der Aufgabe.
3. **Schritte**: nummeriere jeden Schritt (Schritt 1, Schritt 2 …). Schreib bei jedem Schritt die Rechnung hin und sag, was man macht UND warum.
4. **Kontrolle**: wie man prüft, dass das Ergebnis stimmt.
5. **Antwort**: ${result ? `schreib das geprüfte Ergebnis genau ab: ${result}` : "das Endergebnis."}
Erfinde keine Zahlen: benutze nur die aus der Aufgabe und der geprüften Rechnung.`,
    card: `Antworte nach diesem Plan, in einfachem Deutsch (duze die Person), {W} Wörter:
1. **Die Idee**: ein, zwei Sätze.
2. **Die Regel Schritt für Schritt**: nummeriere die Schritte und sag warum.
3. **Beispiel von der Karte**: schreib ein Beispiel der Karte genau ab und zeig, wo die Regel gilt.
4. **Typischer Fehler**: der häufigste Fehler.
Benutze NUR, was auf der Karte steht. Erfinde keine Regeln, Beispiele oder Zahlen.`,
    free: `Antworte nach diesem Plan, in einfachem Deutsch (duze die Person), {W} Wörter:
1. **Was wir suchen**
2. **Was wir wissen**
3. **Schritte**: nummeriere jeden Schritt, erkläre ihn und sag warum.
4. **Kontrolle**
5. **Antwort**
Wenn du bei einem Schritt unsicher bist, sag es klar („ich bin nicht sicher“) und rate, bei der Lehrperson nachzufragen.`,
  },
  en: {
    calc: (result) => `Answer with this plan, in simple English, {W} words:
1. **What we are looking for**: one sentence.
2. **What we know**: the data in the problem.
3. **Steps**: number every step (Step 1, Step 2…). For each step write the calculation, say what we do AND why.
4. **Check**: how to be sure the result is right.
5. **Answer**: ${result ? `copy the verified result exactly: ${result}` : "the final answer."}
Never invent numbers: use only those from the problem and the verified calculation.`,
    card: `Answer with this plan, in simple English, {W} words:
1. **The idea**: one or two sentences.
2. **The rule, step by step**: number the steps and say why.
3. **Example from the card**: copy one example from the card exactly and show where the rule applies.
4. **Trap to avoid**: the most common mistake.
Use ONLY what is on the card. Do not invent rules, examples or numbers.`,
    free: `Answer with this plan, in simple English, {W} words:
1. **What we are looking for**
2. **What we know**
3. **Steps**: number every step, explain it and say why.
4. **Check**
5. **Answer**
If you are not sure about a step, say so clearly ("I'm not sure") and suggest checking with the teacher.`,
  },
};

const TRUE_LINE = { fr: "Chaque phrase doit être juste : mieux vaut un détail de moins qu'un détail faux.", de: "Jeder Satz muss stimmen: lieber ein Detail weniger als ein falsches.", en: "Every sentence must be true: one detail less is better than a wrong one." };
// v0.6.0: the plan wording the 0.5B had before (it keeps it; the bigger models get the more detailed steps)
const OLD_STEPS = [
  ["Pour chaque étape, écris le calcul de l'étape, dis ce qu'on fait ET pourquoi on le fait.", "Pour chaque étape, dis ce qu'on fait ET pourquoi on le fait."],
  ["Schreib bei jedem Schritt die Rechnung hin und sag, was man macht UND warum.", "Sag bei jedem Schritt, was man macht UND warum."],
  ["For each step write the calculation, say what we do AND why.", "For each step say what we do AND why."],
  ["numérote chaque étape, explique-la et dis pourquoi.", "numérote chaque étape et dis pourquoi."],
  ["nummeriere jeden Schritt, erkläre ihn und sag warum.", "nummeriere jeden Schritt und sag warum."],
  ["number every step, explain it and say why.", "number every step and say why."],
];
const PERSONA = {
  fr: "Tu es un prof particulier patient pour un élève de 11e année (Genève, environ 15 ans). Tu fonctionnes hors ligne sur son téléphone. Tu expliques vraiment, étape par étape : jamais une seule phrase. N'invente rien. Écris les maths en LaTeX : $x^2$.",
  de: "Du bist eine geduldige Nachhilfelehrperson für eine Person der 11. Klasse (Genf, etwa 15 Jahre). Du läufst offline auf dem Handy. Du erklärst wirklich, Schritt für Schritt: nie nur ein Satz. Erfinde nichts. Schreib Mathe in LaTeX: $x^2$.",
  en: "You are a patient tutor for a secondary-school student (Geneva, about 15 years old). You run offline on their phone. You really explain, step by step: never just one sentence. Never invent anything. Write maths in LaTeX: $x^2$.",
};

/**
 * Messages for a detailed explanation.
 *  kind "calc": verified maths/physics — steps = the app's steps (text), facts = short verified summary, result = final result to copy
 *  kind "card": a lesson card (card = its facts text)
 *  kind "free": no engine, no card (problem = text read from a photo/file, passages = lesson extracts)
 */
/** v0.6.0: words asked for in Explain mode, per model size (before: 120 to 250 for every model; the 0.5B keeps that). */
export const EXPLAIN_WORDS = {
  fr: { s: "120 à 250", m: "180 à 300", l: "250 à 450" },
  de: { s: "120 bis 250", m: "180 bis 300", l: "250 bis 450" },
  en: { s: "120 to 250", m: "180 to 300", l: "250 to 450" },
};
export function explainMessages({ kind = "free", question = "", lang = "fr", steps = "", facts = "", result = "", card = "", problem = "", passages = [], history = [], size = "s" } = {}) {
  const L = PLAN[lang] ? lang : "en";
  const W = EXPLAIN_WORDS[L][size] || EXPLAIN_WORDS[L].s;
  const fix = (t) => { let x = t.replace("{W}", W); if (size === "s") for (const [n, o] of OLD_STEPS) x = x.replace(n, o); return x; };
  const P = Object.fromEntries(Object.entries(PLAN[L]).map(([k, v]) => [k, typeof v === "function" ? (r) => fix(v(r)) : fix(v)]));
  const parts = [size === "s" ? PERSONA[L] : `${PERSONA[L]} ${TRUE_LINE[L]}`, "", `${EXPLAIN_MARK[L]} :`];
  if (problem) {
    parts.push(L === "fr" ? `PROBLÈME (lu sur une photo ou un fichier ; la lecture automatique peut contenir des fautes) :\n${problem.slice(0, 1500)}`
      : L === "de" ? `AUFGABE (von einem Foto oder einer Datei gelesen; die automatische Erkennung kann Fehler enthalten):\n${problem.slice(0, 1500)}`
        : `PROBLEM (read from a photo or file; automatic reading may contain mistakes):\n${problem.slice(0, 1500)}`);
  }
  if (kind === "calc") {
    const head = L === "fr" ? "CALCUL VÉRIFIÉ par l'app (il est juste, ne le change jamais)" : L === "de" ? "GEPRÜFTE RECHNUNG der App (sie ist richtig, ändere sie nie)" : "VERIFIED CALCULATION from the app (it is correct, never change it)";
    parts.push(`${head} :\n${facts}${steps ? `\n${L === "fr" ? "Étapes de l'app" : L === "de" ? "Schritte der App" : "The app's steps"} :\n${steps.slice(0, 1800)}` : ""}`);
    parts.push("", P.calc(result));
  } else if (kind === "card") {
    const head = L === "fr" ? "FICHE DE COURS (juste, écrite par un prof ; ne la contredis jamais)" : L === "de" ? "LERNKARTE (richtig, von einer Lehrperson geschrieben; widersprich ihr nie)" : "LESSON CARD (correct, written by a teacher; never contradict it)";
    parts.push(`${head} :\n${card}`, "", P.card);
  } else {
    if (passages?.length) parts.push(`${L === "fr" ? "Extraits de cours" : L === "de" ? "Ausschnitte aus den Lektionen" : "Lesson passages"} :\n${formatContext(passages, L)}`);
    parts.push("", P.free);
  }
  const prev = history.filter((t) => t.role === "user" && t.content).slice(-HISTORY_TURNS).map((t) => `« ${String(t.content).slice(0, 160)} »`);
  if (prev.length) parts.push("", `${L === "fr" ? "Questions précédentes de l'élève" : L === "de" ? "Frühere Fragen" : "Earlier questions"}: ${prev.join(" ; ")}`);
  const q = String(question || "").trim() || (L === "fr" ? "Explique-moi comment résoudre ce problème." : L === "de" ? "Erklär mir, wie man diese Aufgabe löst." : "Explain how to solve this problem.");
  return [{ role: "system", content: parts.join("\n") }, { role: "user", content: q }];
}

/** Is this a real explanation (several steps), not a one-liner? */
export function explainOk(text) {
  const t = latexText(String(text ?? "")).trim(); // v0.6.1: "\\item …" counts as a step line, like the renderer shows it
  const words = (t.match(/[\p{L}\p{N}]+/gu) || []).length;
  if (words < 40) return { ok: false, reason: "short" };
  const stepLines = t.split("\n").filter((l) => /^\s*(\d+[.)]|[-*•]|#{1,4}\s|\*\*[^*]+\*\*\s*:?)/.test(l) || /^\s*(Étape|Schritt|Step)\s*\d/i.test(l)).length;
  if (stepLines < 3) return { ok: false, reason: "flat" };
  return { ok: true };
}

// ---------- v0.6.2 (ARI's iPhone, t170) ----------
/**
 * A "degenerate" answer that is not a loop: lists that start again at 1 three times or more with short items and the
 * same labels or values coming back, or the same number given to many different things ("Revenu par habitant : 0,96",
 * "IDH : 0,96", "Niveau de vie : 0,96", "IDS : 0,96"). Returns { degenerate, reason }.
 * A normal list (a card's 1–6, a step-by-step answer with one sub-list) is not degenerate.
 */
export function degenerateAnswer(text) {
  const t = latexText(String(text ?? "")).replace(/\*\*|__/g, "");
  const lines = t.split("\n").map((l) => l.trim()).filter(Boolean);
  const foldL = (s) => s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/\s+/g, " ").trim();
  const words = (s) => (s.match(/[\p{L}\p{N}]+/gu) || []).length;
  // label : value lines ("Éducation : 9 ans - 15 ans", "- IDH = 0,96")
  const pairs = [];
  for (const l of lines) {
    const m = /^(?:\d{1,2}[.)]|[-*•])?\s*([^:=]{2,60}?)\s*[:=]\s*(.+)$/u.exec(l);
    if (m) pairs.push({ label: foldL(m[1]).replace(/\s*\([^)]*\)\s*$/, ""), value: foldL(m[2]).replace(/[.;]$/, "") });
  }
  // A. the same number given to 4+ different things
  const NUM = /^[-+]?\d+(?:[.,]\d+)?\s*(?:%|ans|an|years?|jahre?|€|\$|chf)?$/;
  const byValue = new Map();
  for (const p of pairs) if (NUM.test(p.value)) { if (!byValue.has(p.value)) byValue.set(p.value, new Set()); byValue.get(p.value).add(p.label); }
  for (const [value, labels] of byValue) if (labels.size >= 4) return { degenerate: true, reason: `same value ${value} for ${labels.size} items` };
  // B. numbered lists restarting at 1 again and again, with short items
  const runs = [];
  for (const l of lines) {
    const m = /^(\d{1,2})[.)]\s+(.+)$/.exec(l);
    if (!m) continue;
    if (!runs.length || Number(m[1]) === 1) runs.push([]);
    runs[runs.length - 1].push(m[2]);
  }
  const multi = runs.filter((r) => r.length >= 2);
  if (multi.length >= 3) {
    const lens = multi.flat().map(words).sort((a, b) => a - b);
    const median = lens[Math.floor(lens.length / 2)];
    const labelOf = (s) => foldL(s.split(/[:=]/)[0]).replace(/\s*\([^)]*\)\s*$/, "");
    const seen = new Map();
    multi.forEach((r, i) => r.forEach((s) => { const k = labelOf(s); if (!seen.has(k)) seen.set(k, new Set()); seen.get(k).add(i); }));
    const repeatedLabel = [...seen.values()].some((s) => s.size >= 2);
    const valueCount = new Map();
    for (const p of pairs) valueCount.set(p.value, (valueCount.get(p.value) || 0) + 1);
    const repeatedValue = [...valueCount.values()].some((n) => n >= 3);
    if (median <= 10 && (repeatedLabel || repeatedValue || multi.length >= 4)) return { degenerate: true, reason: `list restarts ${multi.length} times` };
  }
  return { degenerate: false, reason: "" };
}
export const isDegenerate = (text) => degenerateAnswer(text).degenerate;

/** Marker in the correction prompt (also used by the test AI). */
export const CORRECT_MARK = { fr: "CORRECTION DU TEXTE DE L'ÉLÈVE", de: "KORREKTUR DES TEXTES", en: "CORRECTING THE STUDENT'S TEXT" };
// v0.6.2: tested on the real Qwen2.5-0.5B (llama.cpp, same weights, 4 seeds × 2 texts): a plan with descriptions after
// each heading was copied word for word ("**Les fautes** : une ligne par faute, avec un tiret…") and the text was not
// corrected. Short headings + the student's text in the user message gave real corrected texts and no echo.
const CORRECT_SYS = {
  fr: (photo) => `Tu es un prof de français patient pour un élève de 11e année (Genève, environ 15 ans). Tu fonctionnes hors ligne sur son téléphone. N'invente rien.

${CORRECT_MARK.fr}. Ta tâche : corriger le texte que l'élève t'envoie (orthographe, accords, conjugaison, accents, ponctuation). Ne change pas ses idées et ne parle pas d'un autre sujet.${photo ? " Le texte a été lu sur une photo : un mot bizarre peut venir de la lecture." : ""} Si le texte est dans une autre langue, corrige-le dans cette langue.

Réponds avec ces trois parties :
**Les fautes** : une ligne par faute.
**Le texte corrigé**
**Un conseil**`,
  de: (photo) => `Du bist eine geduldige Deutschlehrperson für eine Person der 11. Klasse (Genf, etwa 15 Jahre). Du läufst offline auf dem Handy. Erfinde nichts.

${CORRECT_MARK.de}. Deine Aufgabe: den Text korrigieren, den die Person dir schickt (Rechtschreibung, Grammatik, Zeiten, Satzzeichen). Ändere ihre Ideen nicht und sprich über kein anderes Thema.${photo ? " Der Text wurde von einem Foto gelesen: ein seltsames Wort kann vom Lesen kommen." : ""} Ist der Text in einer anderen Sprache, korrigiere ihn in dieser Sprache.

Antworte mit diesen drei Teilen:
**Die Fehler**: eine Zeile pro Fehler.
**Der korrigierte Text**
**Ein Tipp**`,
  en: (photo) => `You are a patient language teacher for a secondary-school student (Geneva, about 15 years old). You run offline on their phone. Never invent anything.

${CORRECT_MARK.en}. Your task: correct the text the student sends you (spelling, agreement, tenses, punctuation). Don't change their ideas and don't talk about another topic.${photo ? " The text was read from a photo: an odd word may come from the reading." : ""} If the text is in another language, correct it in that language.

Answer with these three parts:
**Mistakes**: one line per mistake.
**Corrected text**
**One tip**`,
};
/** v0.6.2: messages to correct the student's own text (typed, or read from a photo/PDF). The text goes in the user message. */
export function correctionMessages({ text = "", instruction = "", lang = "fr", fromPhoto = false } = {}) {
  const L = CORRECT_SYS[lang] ? lang : "en";
  const ask = String(instruction || "").trim().replace(/[\s:.!?]+$/u, "") || (L === "fr" ? "Corrige mon texte" : L === "de" ? "Korrigiere meinen Text" : "Correct my text");
  return [{ role: "system", content: CORRECT_SYS[L](fromPhoto) }, { role: "user", content: `${ask} :\n\n${String(text).trim().slice(0, 1500)}` }];
}

/**
 * v0.8.0: system prompt for fine-tuned Asai weights ("native recall"). The fine-tune (/workspace/v080-finetune) trains
 * with exactly these texts (export_cards.mjs reads them from here), so training and the app stay in sync.
 */
export const NATIVE_SYSTEM = {
  fr: "Tu es Asai, l'assistant scolaire hors ligne d'un élève de 11e année à Genève (environ 15 ans). Tu connais ses cours par cœur. Réponds en français simple, tutoie l'élève, explique clairement avec un exemple. N'invente rien : si tu n'es pas sûr, dis-le et conseille de vérifier dans le cours.",
  de: "Du bist Asai, der Offline-Schulassistent eines Schülers der 11. Klasse in Genf (etwa 15 Jahre). Du kennst seine Lektionen auswendig. Antworte auf Deutsch, einfach und klar, duze den Schüler, mit einem Beispiel. Erfinde nichts: wenn du unsicher bist, sag es und rate, in der Lektion nachzuschauen.",
  en: "You are Asai, the offline school assistant of a 15-year-old student in Geneva (year 11). You know their lessons by heart. Answer in simple English, explain clearly with an example. Never make things up: if you are not sure, say so and suggest checking the lesson.",
};
/** Messages for a native-weights model: no lesson text pasted, the model answers from what it learnt. */
export const nativeMessages = (question, lang, history = []) => [{ role: "system", content: NATIVE_SYSTEM[lang] || NATIVE_SYSTEM.en }, ...history.slice(-4), { role: "user", content: question }];
