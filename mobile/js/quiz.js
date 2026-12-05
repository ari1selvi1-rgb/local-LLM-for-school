// Quizzes and flashcards. Port of schoolllm/quiz.py.
import { STOPWORDS, fold } from "./retrieval.js";

/** Pull the first JSON object out of a model reply (models sometimes add text around it). */
export function parseJsonLoose(text) {
  const s = String(text ?? "").replace(/```(?:json)?/g, "");
  try { return JSON.parse(s); } catch { /* try harder */ }
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try { return JSON.parse(s.slice(start, end + 1)); } catch { /* give up */ }
  }
  return null;
}

/** Keep only well-formed questions and cards from what the model returned. */
export function cleanQuiz(data, n) {
  const questions = [];
  for (const q of (data && Array.isArray(data.questions)) ? data.questions : []) {
    if (!q || !Array.isArray(q.choices)) continue;
    const choices = q.choices.map(String).slice(0, 6);
    const answer = Number.parseInt(q.answer ?? 0, 10);
    if (choices.length >= 2 && answer >= 0 && answer < choices.length && String(q.question ?? "").trim()) {
      questions.push({ question: String(q.question), choices, answer, explanation: String(q.explanation ?? "") });
    }
  }
  const flashcards = [];
  for (const c of (data && Array.isArray(data.flashcards)) ? data.flashcards : []) {
    if (c && String(c.front ?? "").trim() && String(c.back ?? "").trim()) flashcards.push({ front: String(c.front), back: String(c.back) });
  }
  return { questions: questions.slice(0, n), flashcards: flashcards.slice(0, n) };
}

function rng(seed) { // small deterministic PRNG so tests are repeatable
  let x = (seed ?? Date.now()) >>> 0 || 1;
  return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

/** Fill-in-the-blank cards made without any AI: hide an important word in a sentence. */
export function offlineCards(text, n = 8, seed) {
  const rand = rng(seed);
  const sentences = String(text).split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length >= 40 && s.length <= 260);
  const freq = new Map();
  for (const w of String(text).match(/[\p{L}\p{N}_]+/gu) || []) {
    const key = fold(w);
    if (key.length > 3 && !STOPWORDS.has(key) && !/^\d+$/.test(key)) freq.set(key, (freq.get(key) || 0) + 1);
  }
  for (let i = sentences.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [sentences[i], sentences[j]] = [sentences[j], sentences[i]]; }
  const cards = [];
  for (const s of sentences) {
    const cand = (s.match(/[\p{L}\p{N}_]+/gu) || []).filter((w) => freq.has(fold(w)) && w.length > 4);
    if (!cand.length) continue;
    const target = cand.reduce((best, w) => {
      const a = [freq.get(fold(w)), w.length]; const b = [freq.get(fold(best)), best.length];
      return a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]) ? w : best;
    });
    const esc = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    cards.push({ front: s.replace(new RegExp(`(?<![\\p{L}\\p{N}_])${esc}(?![\\p{L}\\p{N}_])`, "u"), "_____"), back: target });
    if (cards.length >= n) break;
  }
  return cards;
}
