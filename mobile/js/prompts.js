// Instructions for the on-device AI. Kept short: a phone model has a small context.
import { detectLanguage, LANG_NAMES } from "./lang.js";

export const MODES = {
  explain: "Explain the idea clearly, like a patient teacher. Main idea first in one or two sentences, then details and a small example.",
  steps: "Solve or explain the problem step by step. Number every step, show the calculation, say WHY, and give the final answer on its own line. If the student gave an answer, check it.",
  simple: "Explain it very simply, as if to a 12-year-old, with an everyday comparison. Keep it short.",
  check: "The student is checking their own work. Find mistakes, explain each one kindly and show the correct method. If they have not tried yet, give a hint first instead of the answer.",
};

export const NO_CONTEXT = "(No lessons imported yet, or nothing in them matches this question.)";

export function formatContext(passages) {
  if (!passages?.length) return NO_CONTEXT;
  return passages.map((p, i) => {
    let where = p.lessonTitle || "lesson";
    if (p.page) where += `, page ${p.page}`;
    if (p.heading) where += `, section "${p.heading}"`;
    return `[${i + 1}] (${where})\n${p.text}`;
  }).join("\n\n");
}

export function systemPrompt(mode, passages, lang) {
  return `You are a friendly study helper for a secondary-school student. You run offline on the student's phone.

Rules:
- Answer in ${LANG_NAMES[lang] || "the same language as the question"}.
- Use the lesson passages below as your main source and cite them like [1] or [2].
- If the passages do not contain the answer, say so, then help with general knowledge and say it is not from their lessons.
- Never invent facts, page numbers or quotes. If unsure, say so.
- Write maths with LaTeX: inline $x^2$, display $$\\frac{a}{b}$$.
- Short paragraphs and lists. Be encouraging.

How to answer: ${MODES[mode] || MODES.explain}

Lesson passages:
${formatContext(passages)}`;
}

export function buildMessages(question, passages, mode = "explain", history = []) {
  const lang = detectLanguage(question);
  const messages = [{ role: "system", content: systemPrompt(mode, passages, lang) }];
  for (const turn of history.slice(-4)) {
    if ((turn.role === "user" || turn.role === "assistant") && turn.content) {
      messages.push({ role: turn.role, content: String(turn.content).slice(0, 1500) });
    }
  }
  messages.push({ role: "user", content: question });
  return messages;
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
