// Sanity filter for the small AI's words (v0.5). The 0.5B model sometimes answers "POURQUOI ?", repeats the question,
// or explains a card with invented physics. Everything here is deterministic and tested (tests/aicheck.test.mjs).
import { fold, tokens, foreignTerms, cardPlainText } from "./knowledge.js";

const wc = (t) => (String(t).match(/[\p{L}\p{N}]+/gu) || []).length;

function numbersIn(text) {
  const t = String(text).replace(/\u202f|\u00a0/g, "").replace(/(\d)\s(?=\d{3}\b)/g, "$1").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => "^" + m);
  const out = [];
  for (const m of t.matchAll(/(\d+(?:[.,]\d+)?)(?:\s*(?:·|\*|x|×)\s*10\s*\^?\s*(-?\d+))?/g)) {
    const v = parseFloat(m[1].replace(",", "."));
    if (Number.isFinite(v)) out.push(m[2] ? v * Math.pow(10, parseInt(m[2], 10)) : v);
  }
  return out;
}
const near = (a, b) => Math.abs(a - b) <= 0.012 * Math.max(Math.abs(a), Math.abs(b), 1e-12);

/** Is a number in the AI text justified by the card / the question (equal, or a product / quotient of two of them)? */
function justified(n, pool) {
  if (n <= 10 && Number.isInteger(n)) return true; // small counts ("2 parts", "3 steps")
  if (pool.some((p) => near(p, n))) return true;
  const small = pool.slice(0, 80);
  for (let i = 0; i < small.length; i++) for (let j = 0; j < small.length; j++) {
    const a = small[i], b = small[j];
    if (near(a * b, n) || (b && near(a / b, n)) || near(a + b, n) || near(a - b, n)) return true;
  }
  return false;
}

/** "g = 10" in the AI text while the card says "g = 9,81": same symbol, different value. */
function assignments(text) {
  const out = [];
  for (const m of String(text).replace(/\*\*/g, "").matchAll(/(?:^|[^\p{L}\d])([A-Za-zρσΔ][\w₀₁₂]{0,2})\s*(?:=|≈)\s*(\d+(?:[.,]\d+)?)(?!\d)(?!\s*[×·*/+\-^]\s*[\d(])/gu)) out.push([m[1].toLowerCase(), parseFloat(m[2].replace(",", "."))]);
  return out;
}

/**
 * kind: "free" (answer to a question, no card), "card" (explanation of a lesson card), "math" (explanation of a checked calculation).
 * Returns { ok, reason } — reason is one of: empty, short, question, echo, concepts, numbers, contradiction.
 */
export function checkAi(text, { question = "", card = null, kind = "free", prevQuestion = "", minWords, source = "" } = {}) {
  const t = String(text ?? "").trim();
  if (!t) return { ok: false, reason: "empty" };
  const min = minWords ?? (kind === "card" || kind === "source" ? 12 : kind === "math" ? 8 : 4);
  if (wc(t) < min) return { ok: false, reason: "short" };
  if (wc(t) < 12 && /^(je ne sais pas|je sais pas|i don t know|i do not know|i dont know|i am not sure|ich weiss nicht|non lo so|desole|sorry)/.test(fold(t).replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim())) return { ok: false, reason: "short" };
  // only questions ("POURQUOI ?", "Que veux-tu savoir ?")
  const sentences = t.split(/(?<=[.!?])\s+/).filter((s) => wc(s));
  if (sentences.length && sentences.every((s) => /\?\s*$/.test(s))) return { ok: false, reason: "question" };
  if (/\?\s*$/.test(t) && wc(t) < 14) return { ok: false, reason: "question" };
  // echo of the question
  const qn = fold(question).replace(/[^a-z0-9]+/g, " ").trim(), tn = fold(t).replace(/[^a-z0-9]+/g, " ").trim();
  if (qn.length >= 12) {
    const qt = new Set(tokens(question)), tt = new Set(tokens(t));
    const extra = [...tt].filter((w) => !qt.has(w)).length;
    const inter = [...tt].filter((w) => qt.has(w)).length;
    if ((tn.includes(qn) && extra < 4) || (qt.size >= 3 && inter / Math.max(tt.size, 1) > 0.75 && extra < 4)) return { ok: false, reason: "echo" };
  }
  if (kind === "source" && source) {
    // A reword of extracted sentences: no name, number or distinctive word may appear that is not in the source.
    const src = fold(source);
    const srcWords = new Set((src.match(/[a-z0-9]+/g) || []).map((w) => w.slice(0, 5)));
    const names = [...new Set((String(t).match(/(?<![.!?:]\s|^|\n)\b\p{Lu}[\p{Ll}]{2,}/gu) || []))].filter((w) => !srcWords.has(fold(w).slice(0, 5)));
    if (names.length) return { ok: false, reason: "concepts", detail: names.slice(0, 3).join(", ") };
    const pool = numbersIn(`${source} ${question}`);
    const bad = numbersIn(t).filter((n) => !justified(n, pool));
    if (bad.length) return { ok: false, reason: "numbers", detail: bad.slice(0, 3).join(", ") };
    const content = (fold(t).match(/[a-z]{6,}/g) || []);
    const novel = content.filter((w) => !srcWords.has(w.slice(0, 5)));
    if (content.length >= 6 && novel.length / content.length > 0.45) return { ok: false, reason: "concepts", detail: novel.slice(0, 3).join(", ") };
  }
  if (kind === "card" && card) {
    const cardText = cardPlainText(card);
    const foreign = foreignTerms(t, card, `${question} ${prevQuestion}`);
    // v0.5.3: only real off-topic matter counts — several words from OTHER subjects while the answer barely uses the
    // card's own words; or, for a short answer, a few invented terms with little of the card in it (ARI's "force verticale… inertie").
    const weight = foreign.off * 2 + (foreign.length - foreign.off);
    if ((foreign.off >= 3 && foreign.onCard < 0.3) || (weight >= 3 && foreign.onCard < 0.45 && wc(t) < 50)) return { ok: false, reason: "concepts", detail: foreign.join(", ") };
    const pool = numbersIn(`${cardText} ${question} ${prevQuestion}`);
    const cardAssign = assignments(cardText);
    for (const [sym, v] of assignments(t)) {
      const ref = cardAssign.filter(([s]) => s === sym);
      if (ref.length && !ref.some(([, rv]) => near(rv, v))) return { ok: false, reason: "contradiction", detail: `${sym} = ${v}` };
    }
    const bad = numbersIn(t).filter((n) => !justified(n, pool));
    if (bad.length) return { ok: false, reason: "numbers", detail: bad.slice(0, 3).join(", ") };
  }
  return { ok: true };
}

/** v0.6: every number in an explanation must come from the verified calculation / the problem (or be a small count). */
export function numbersOk(text, source) {
  const pool = numbersIn(source);
  const bad = numbersIn(String(text ?? "").replace(/\b(?:Étape|Schritt|Step)\s*\d+/gi, "")).filter((n) => !justified(n, pool));
  return bad.length ? { ok: false, reason: "numbers", detail: bad.slice(0, 3).join(", ") } : { ok: true };
}
