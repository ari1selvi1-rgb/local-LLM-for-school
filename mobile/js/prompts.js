// Instructions for the on-device AI. Kept short: a phone model has a small context and little "attention".
// v0.2: the instructions are written IN the student's language (tiny models follow that much better than
// "answer in French" written in English), the latest question always comes last, earlier answers are
// shortened (a 0.5B model otherwise copies its previous answer word for word), and verified maths from
// the app's calculator is given as a fact the AI must not change.
import { detectLanguage, LANG_NAMES } from "./lang.js";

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

export function systemPrompt(mode, passages, lang, { math = null, card = null, question = "", noCard = false } = {}) {
  const fixed = math || card;
  if (lang === "fr") {
    return `Tu es un assistant d'étude pour un élève de 11e année (Genève, environ 15 ans). Tu fonctionnes hors ligne sur son téléphone.

Règles :
- Réponds en français correct et simple. Tutoie l'élève.
- Réponds seulement à SA DERNIÈRE question. Ne répète jamais une réponse précédente.
- Sois court : 3 à 6 phrases, ou une petite liste. Pas de hors-sujet.
- Si tu n'es pas sûr, dis-le : « Je ne suis pas sûr, vérifie dans ton cours. »
- N'invente rien (pas de faits, de pages ni de citations inventés).
- Utilise les extraits de cours ci-dessous s'ils répondent à la question et cite-les [1], [2]. Sinon, dis que ce n'est pas dans ses cours.
- Écris les maths en LaTeX : $x^2$.

${fixed ? "" : "Comment répondre : "}${fixed ? "" : MODES_FR[mode] || MODES_FR.explain}${verifiedBlock(math, lang)}${cardBlock(card, question, lang)}${noCardBlock(noCard, lang)}

Extraits de cours :
${formatContext(passages, lang)}`;
  }
  if (lang === "de") {
    return `Du bist eine Lernhilfe für eine Schülerin oder einen Schüler der 11. Klasse (Genf, etwa 15 Jahre). Du läufst offline auf dem Handy.

Regeln:
- Antworte in korrektem, einfachem Deutsch. Duze die Person.
- Beantworte nur ihre LETZTE Frage. Wiederhole nie eine frühere Antwort.
- Sei kurz: 3 bis 6 Sätze oder eine kleine Liste. Bleib beim Thema.
- Wenn du unsicher bist, sag es: „Ich bin nicht sicher, schau in deinen Unterlagen nach.“
- Erfinde nichts (keine erfundenen Fakten, Seiten oder Zitate).
- Benutze die Ausschnitte aus den Lektionen unten, wenn sie passen, und zitiere sie [1], [2]. Sonst sag, dass es nicht in den Lektionen steht.
- Schreib Mathe in LaTeX: $x^2$.

${fixed ? "" : "So antworten: "}${fixed ? "" : MODES_DE[mode] || MODES_DE.explain}${verifiedBlock(math, lang)}${cardBlock(card, question, lang)}${noCardBlock(noCard, lang)}

Ausschnitte aus den Lektionen:
${formatContext(passages, lang)}`;
  }
  return `You are a study helper for a secondary-school student (Geneva, about 15 years old). You run offline on their phone.

Rules:
- Answer in ${LANG_NAMES[lang] || "the same language as the question"}, correct and simple.
- Answer only their LATEST question. Never repeat an earlier answer.
- Be short: 3 to 6 sentences or a small list. No rambling.
- If unsure, say so: "I'm not sure, check your lesson."
- Never invent facts, page numbers or quotes.
- Use the lesson passages below if they answer the question and cite them like [1] or [2]. Otherwise say it is not from their lessons.
- Write maths with LaTeX: inline $x^2$.

${fixed ? "" : "How to answer: "}${fixed ? "" : MODES[mode] || MODES.explain}${verifiedBlock(math, lang)}${cardBlock(card, question, lang)}${noCardBlock(noCard, lang)}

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
export function buildMessages(question, passages, mode = "explain", history = [], { math = null, card = null, noCard = false, lang: forced = null, dropAnswers = false } = {}) {
  const lang = forced || detectLanguage(question);
  let system = systemPrompt(mode, passages, lang, { math, card, question, noCard });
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
export const GEN_MATH = { ...GEN, temperature: 0.4, max_tokens: 220 };
export const GEN_CARD = { ...GEN, temperature: 0.3, max_tokens: 320 };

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

/** A reply stuck in a loop ("25 - 30 + 9 = 25 - 30 + 9 = …"): the same chunk 4+ times. */
export function isLooping(text) {
  const t = String(text ?? "");
  if (t.length < 120) return false;
  return /(.{8,80}?)\1{3,}/s.test(t.replace(/\s+/g, " "));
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
