import { estimateTokens } from "./budget.js";
// v0.7.0 Book mode (pure, tested in Node): cleaning OCR'd book pages, finding the stories / sections of a book from its
// table of contents (short-story collections like "Nouvelle Vie™ et autres récits"), fuzzy title matching, routing
// book questions, and the chunked (map-reduce) AI summary that fits a 2k-token context on an iPhone.

// ---------- folding & fuzzy matching ----------
/** "LA CLASSE DE MAÎTRE MODA|55" → "la classe de maitre moda 55" (accents, case, punctuation, ™ removed). */
export function fold(s) {
  return String(s ?? "").toLowerCase().replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFKD").replace(/\p{M}/gu, "")
    .replace(/[™®©]/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
}
function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m || !n) return m || n;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
const tokEq = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && lev(a, b) <= (Math.max(a.length, b.length) >= 7 ? 2 : 1));
/** Similarity 0..1 of two titles (OCR typos tolerated: "freres"≈"fréres", "ceuvre"≈"oeuvre"). */
export function titleSim(a, b) {
  const A = fold(a).split(" ").filter(Boolean), B = fold(b).split(" ").filter(Boolean);
  if (!A.length || !B.length) return 0;
  let hit = 0;
  const used = new Set();
  for (const x of A) { const j = B.findIndex((y, k) => !used.has(k) && tokEq(x, y)); if (j >= 0) { used.add(j); hit++; } }
  return (2 * hit) / (A.length + B.length);
}
/** Does the question name this title? ("résume la classe de maître moda" ⊃ "La classe de maitre Moda") → score 0..1 */
export function mentionScore(question, title) {
  const Q = fold(question).split(" ").filter(Boolean), T = fold(title).split(" ").filter(Boolean);
  const STOP = new Set(["le", "la", "les", "de", "du", "des", "l", "d", "un", "une", "et", "a", "the", "of", "der", "die", "das"]);
  const content = T.filter((t) => !STOP.has(t));
  if (!content.length) return 0;
  let hit = 0;
  for (const t of content) if (Q.some((q) => tokEq(q, t))) hit++;
  return hit / content.length;
}
/** Best section named in the question, or -1. */
export function findSectionInQuestion(question, sections) {
  let best = -1, score = 0;
  sections.forEach((s, i) => {
    const sc = mentionScore(question, s.title.replace(/^(chapitre|chapter|kapitel)\s+\S+\s+—\s+/i, ""));
    const words = fold(s.title).split(" ").filter((w) => w.length > 2).length;
    if (sc > score && (sc >= 0.75 || (words >= 4 && sc >= 0.6))) { best = i; score = sc; }
  });
  return best;
}

// ---------- page cleaning ----------
const isNoiseLine = (t) => {
  const s = t.trim();
  if (!s) return true;
  if (/^\d{1,4}$/.test(s)) return true; // page numbers, line numbers in the margin (5, 10, 15…)
  if (/^[\W_]{1,6}$/u.test(s)) return true;
  return false;
};
/** Share of real words (letters, 2+ chars, vowel inside) in a text: low on OCR'd illustrations. */
export function wordiness(text) {
  const toks = String(text).replace(/[™®©]/g, "").split(/\s+/).filter(Boolean);
  if (!toks.length) return 0;
  const good = toks.filter((w) => /^[«"“(—–-]?[\p{L}][\p{L}'’-]*[.,;:!?…»”")]*$/u.test(w) && /[aeiouyéèêàâîôûAEIOUY]/i.test(w) && !/[A-Z]{2,}[a-z]/.test(w)).length;
  return good / toks.length;
}
const FUNC = new Set("le la les un une des du de et a au aux en il elle ils on que qui ne pas pour dans sur par se sa son ses ce est etait avec plus mais nous vous je tu lui leur the and of to in is was he she it that for on with der die das und ist nicht ein eine zu".split(" "));
/** Share of very common words: ~30 % in real prose, almost 0 in OCR noise from a picture. */
export function functionShare(text) {
  const w = fold(text).split(" ").filter(Boolean);
  return w.length < 15 ? 1 : w.filter((x) => FUNC.has(x)).length / w.length;
}
/** The page number printed in a running header/footer ("56 |Nouvelle Vie", "Moda|65", "Moda} 71"), or null. */
export function printedNumber(text) {
  const ls = String(text).split("\n").map((l) => l.trim()).filter(Boolean);
  for (const l of [...ls.slice(-2), ...ls.slice(0, 2)]) {
    const m = l.match(/^(\d{1,4})\s*[|}\]]\s*\p{L}/u) || l.match(/\p{L}[^|}\]]*[|}\]]\s*(\d{1,4})$/u);
    if (m) return Number(m[1]);
  }
  return null;
}
const headerKey = (t) => fold(t.replace(/(?:\s*[|}\]]\s*|\s+)\d{1,4}\s*$/, "").replace(/^\s*\d{1,4}\s*[|{[]?/, ""));
/**
 * Remove running headers/footers ("La classe de maitre Moda|55", "Nouvelle Vie™ et autres récits"), page numbers,
 * margin line numbers, and pages that are only OCR noise (illustrations). Joins words cut by a hyphen at a line end.
 * pages: [{page, text, lines?}] → [{page, text, junk?}] (same page numbers).
 */
export function cleanBookPages(pages) {
  const count = new Map();
  for (const p of pages) {
    const ls = p.text.split("\n").map((l) => l.trim()).filter(Boolean);
    const edge = new Set([...ls.slice(0, 2), ...ls.slice(-2)].map(headerKey).filter((k) => k.length >= 4));
    for (const k of edge) count.set(k, (count.get(k) || 0) + 1);
  }
  const minRep = Math.max(3, Math.round(pages.length * 0.02));
  // printed page numbers ("56 |Nouvelle Vie™…", "…Moda|65"): pages bound in the middle (a colour insert) have none and break the sequence
  const nums = pages.map((p) => printedNumber(p.text));
  const insert = new Set();
  let prev = -1;
  nums.forEach((num, i) => {
    if (num == null) return;
    if (prev >= 0) {
      const dp = i - prev, dn = num - nums[prev];
      if (dn >= 1 && dp > dn && dp - dn <= 40) for (let k = prev + 1; k < i; k++) if (nums[k] == null) insert.add(k);
    }
    prev = i;
  });
  return pages.map((p, pi) => {
    if (insert.has(pi)) return { page: p.page, text: "", junk: true, insert: true, printed: null };
    let ls = p.text.split("\n").map((l) => l.trim());
    const n = ls.length;
    ls = ls.filter((l, i) => {
      if (isNoiseLine(l)) return false;
      if (/^\d{1,2}\.\s+[\p{L}’'()\s-]{2,60}\s?:\s/u.test(l) && i > n * 0.5) return false; // footnote "1. Veda : livres sacrés…"
      const edge = i < 2 || i >= n - 2;
      if (edge && (/^\d{1,4}\s*[|}\]]\s*\p{L}/u.test(l) || /\p{L}[^|}\]]*[|}\]]\s*\d{1,4}$/u.test(l)) && l.length < 80) return false; // "Moda|55", "56 |Nouvelle Vie…"
      if (edge && (count.get(headerKey(l)) || 0) >= minRep && /\d\s*$|^\s*\d/.test(l) || edge && (count.get(headerKey(l)) || 0) >= minRep * 3 && l.length < 60 && i > 0) return false;
      return true;
    });
    // school editions number every 5th line in the margin ("430 nouveau contrat"): strip them when the page has that pattern
    const margin = ls.filter((l) => /^(\d{1,3}0|\d{0,2}5)\s+\S/.test(l)).length;
    if (margin >= 1) ls = ls.map((l) => l.replace(/^(\d{1,3}0|\d{0,2}5)\s+(?=\S)/, ""));
    let text = ls.join("\n").replace(/(\p{L})-\n(\p{Ll})/gu, "$1$2");
    const junk = text.length > 0 && (wordiness(text) < 0.45 || functionShare(text) < 0.12 || text.replace(/\s/g, "").length < 40 && !/[.!?»]/.test(text));
    if (junk) text = "";
    return { page: p.page, text, junk, printed: nums[pi] };
  });
}

// ---------- table of contents → sections ----------
const PAGE_TAIL = /(?:\s*[|}\]]\s*|\s+|\.{2,}\s*)\d{1,4}\s*$/;
const tocLineOk = (t) => {
  const s = t.replace(/\.{2,}.*$/, "").replace(PAGE_TAIL, "").trim();
  const w = fold(s).split(" ").filter(Boolean);
  return w.length >= 1 && w.length <= 9 && s.length >= 4 && s.length <= 70 && !/[.;,]$/.test(s) && /^[\p{Lu}«"0-9]/u.test(s) && wordiness(s) >= 0.6;
};
/**
 * A table of contents (Sommaire / Table / a page of short title lines near the start or the end) whose titles reappear
 * as headings at the top of later pages. Returns {sections:[{title, page, line, endPage}], tocPage} or null.
 * The TOC mention itself never counts: a section starts where its title is a heading in the BODY (top of a page,
 * bigger font when known), after the TOC page.
 */
export function detectTocSections(pages) {
  const n = pages.length;
  const sizes = pages.flatMap((p) => (p.lines || []).map((l) => l.size).filter((s) => s > 0)).sort((a, b) => a - b);
  const body = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 0;
  const early = pages.filter((p) => p.page <= Math.max(12, Math.ceil(n * 0.1)) || p.page > n - Math.max(6, Math.ceil(n * 0.05)));
  let best = null;
  for (const tp of early) {
    const lines = (tp.lines?.length ? tp.lines.map((l) => l.t) : tp.text.split("\n")).map((l) => l.trim());
    const cands = lines.filter(tocLineOk).map((l) => l.replace(/\.{2,}.*$/, "").replace(PAGE_TAIL, "").trim());
    if (cands.length < 3) continue;
    const found = [];
    for (const title of cands) {
      for (const pg of pages) {
        if (pg.page <= tp.page && tp.page <= n * 0.5) continue;
        if (pg.page === tp.page) continue;
        const pl = pg.lines?.length ? pg.lines : pg.text.split("\n").map((t) => ({ t, size: 0 }));
        let hit = -1;
        for (let li = 0; li < Math.min(3, pl.length); li++) {
          const raw = pl[li].t.replace(/^[^\p{L}\d]+/u, "").replace(PAGE_TAIL, "");
          if (titleSim(raw, title) >= 0.85 && Math.abs(fold(raw).length - fold(title).length) <= 6) {
            const big = !body || !pl[li].size || pl[li].size >= body * 1.25;
            if (big) { hit = li; break; }
          }
        }
        if (hit >= 0) { if (!found.some((f) => f.page === pg.page)) found.push({ title: tidyTitle(title, pl[hit].t), page: pg.page, line: hit }); break; }
      }
    }
    if (found.length >= 3 && (!best || found.length > best.sections.length)) best = { sections: found, tocPage: tp.page };
  }
  if (!best) return null;
  const s = best.sections.sort((a, b) => a.page - b.page);
  s.forEach((x, i) => { x.endPage = i + 1 < s.length ? s[i + 1].page - 1 : n; });
  return best;
}
/** Prefer the TOC's spelling, but repair OCR losses from the body heading (accents) when they are the same words. */
function tidyTitle(toc, bodyLine) {
  const t = toc.replace(/\s+/g, " ").trim();
  const b = bodyLine.replace(PAGE_TAIL, "").replace(/\s+/g, " ").trim();
  const score = (x) => (x.match(/[àâçéèêëîïôûùüÿœ™]/gi) || []).length;
  return fold(t) === fold(b) && score(b) > score(t) ? b : t;
}

// ---------- intents ----------
const F = (q) => fold(q);
export const SUM_RE = /\b(resum\w*|summar\w*|zusammenfass\w*|raconte\w*|de quoi (parle|traite)\w*|ca parle de quoi|parle de quoi|what is .* about|worum geht|synopsis|recap\w*|histoire de)\b/;
/**
 * What does the student want from the book? → {kind:"list"|"summary"|"question"|"book-summary", section:i|-1} or null.
 * sections: [{title}]. A named story/chapter ("résume La classe de maître moda") wins over everything else.
 */
export function bookIntent(question, sections = [], { hasBook = true } = {}) {
  if (!hasBook) return null;
  const f = F(question);
  if (/\b(quels?|quelles?|liste\w*|combien|which|list|how many|welche|sommaire|table des matieres)\b.*\b(chapitres?|recits?|nouvelles|histoires|parties|chapters?|stories|kapitel|sections?)\b/.test(f)
    || /^(chapitres|sommaire|table des matieres)\s*$/.test(f)) return { kind: "list", section: -1 };
  const i = findSectionInQuestion(question, sections);
  const sum = SUM_RE.test(f);
  if (i >= 0) return { kind: sum ? "summary" : "question", section: i };
  const m = f.match(/\b(?:chapitre|chapter|kapitel|recit|nouvelle|partie)\s+(\d{1,3}|[ivxlc]{1,6})\b/);
  if (m) {
    const n = /^\d+$/.test(m[1]) ? Number(m[1]) : romanInt(m[1]);
    const byNum = sections.findIndex((s) => new RegExp(`\\b(chapitre|chapter|kapitel)\\s+(${n}|${toRoman(n)})\\b`, "i").test(fold(s.title)));
    const idx = byNum >= 0 ? byNum : n - 1;
    if (idx >= 0 && idx < sections.length) return { kind: sum ? "summary" : "question", section: idx };
    return { kind: "missing", section: -1, n };
  }
  if (sum && /\b(livre|bouquin|roman|book|buch|recueil|oeuvre)\b/.test(f)) return { kind: "book-summary", section: -1 };
  if (/\b(livre|book|buch|roman|recit|nouvelle|chapitre|chapter|personnage|heros|heroine|auteur)\b/.test(f)) return { kind: "question", section: -1 };
  return null;
}
function romanInt(s) { const R = { i: 1, v: 5, x: 10, l: 50, c: 100 }; let t = 0; for (let k = 0; k < s.length; k++) { const v = R[s[k]], nx = R[s[k + 1]] || 0; t += v < nx ? -v : v; } return t; }
function toRoman(n) { const r = [[100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]]; let s = ""; for (const [v, c] of r) while (n >= v) { s += c; n -= v; } return s; }

// ---------- chunking ----------
/** Running text of a section: lines joined into paragraphs (a short line or a dialogue dash starts a new one). */
export function paragraphsOf(text) {
  const out = [];
  let cur = "";
  for (const raw of String(text).split("\n")) {
    const l = raw.trim();
    if (!l) { if (cur) out.push(cur); cur = ""; continue; }
    if (/^[—–-]\s?|^«/.test(l) && cur) { out.push(cur); cur = l; continue; }
    cur = cur ? `${cur} ${l}` : l;
    if (l.length < 45 && /[.!?»…:]$/.test(l)) { out.push(cur); cur = ""; }
  }
  if (cur) out.push(cur);
  return out.map((p) => p.replace(/\s+/g, " ").trim()).filter((p) => p.length > 1);
}
/** Cut text into chunks of about maxChars along paragraph (then sentence) boundaries. */
export function chunkSection(text, maxChars = 2200) {
  const paras = paragraphsOf(text);
  const pieces = [];
  for (const p of paras) {
    if (p.length <= maxChars) { pieces.push(p); continue; }
    let acc = "";
    for (const s of p.split(/(?<=[.!?…»])\s+/)) {
      if (acc && acc.length + s.length + 1 > maxChars) { pieces.push(acc); acc = ""; }
      acc = acc ? `${acc} ${s}` : s;
    }
    if (acc) pieces.push(acc);
  }
  // a "sentence" longer than a chunk (OCR'd dialogue with no full stop): cut at a space
  for (let k = 0; k < pieces.length; k++) {
    if (pieces[k].length <= maxChars) continue;
    const cut = pieces[k].lastIndexOf(" ", maxChars) > maxChars * 0.5 ? pieces[k].lastIndexOf(" ", maxChars) : maxChars;
    pieces.splice(k, 1, pieces[k].slice(0, cut), pieces[k].slice(cut).trim());
  }
  const chunks = [];
  let acc = "";
  for (const p of pieces) {
    if (acc && acc.length + p.length + 1 > maxChars) { chunks.push(acc); acc = ""; }
    acc = acc ? `${acc}\n${p}` : p;
  }
  if (acc) {
    if (chunks.length && acc.length < maxChars * 0.3 && chunks[chunks.length - 1].length + acc.length <= maxChars) chunks[chunks.length - 1] += `\n${acc}`;
    else chunks.push(acc);
  }
  return chunks;
}

// ---------- map-reduce prompts ----------
export const GEN_MAP = { temperature: 0.2, top_p: 0.9, frequency_penalty: 0.3, presence_penalty: 0, repetition_penalty: 1.1, max_tokens: 110 };
export const GEN_REDUCE = { temperature: 0.3, top_p: 0.9, frequency_penalty: 0.3, presence_penalty: 0.1, repetition_penalty: 1.1, max_tokens: 520 };
export const GEN_ANSWER = { temperature: 0.3, top_p: 0.9, frequency_penalty: 0.2, presence_penalty: 0, repetition_penalty: 1.08, max_tokens: 320 };
const SYS = {
  fr: "Tu résumes un livre pour un élève. Tu écris en français, simplement. Tu dis seulement ce qui est écrit dans le texte donné : n'invente aucun nom, aucun lieu, aucun événement.",
  en: "You summarise a book for a student. Write simple English. Only say what is written in the given text: never invent a name, a place or an event.",
  de: "Du fasst ein Buch für eine Schülerin oder einen Schüler zusammen. Schreib einfaches Deutsch. Sag nur, was im Text steht: erfinde keine Namen, Orte oder Ereignisse.",
};
/** One chunk → 2 to 4 factual sentences. prevNames: names already met, so "il" can be resolved. */
export function mapMessages({ chunk, title = "", part = 1, total = 1, lang = "fr" }) {
  const L = SYS[lang] ? lang : "fr";
  const ask = {
    fr: `Voici la partie ${part} sur ${total} du récit « ${title} ».\n\nTEXTE :\n${chunk}\n\nRésume cette partie en 2 phrases courtes, au présent : qui fait quoi et ce qui se passe. Garde les noms des personnages du texte. Ne recopie pas le texte. Pas de titre, pas de liste.`,
    en: `Here is part ${part} of ${total} of “${title}”.\n\nTEXT:\n${chunk}\n\nSummarise this part in 2 short sentences, present tense: who does what and what happens. Keep the characters' names. Don't copy the text. No title, no list.`,
    de: `Hier ist Teil ${part} von ${total} aus „${title}“.\n\nTEXT:\n${chunk}\n\nFasse diesen Teil in 2 kurzen Sätzen zusammen: wer macht was, wo, und was passiert. Behalte die Namen. Kein Titel, keine Liste.`,
  }[L];
  return [{ role: "system", content: SYS[L] }, { role: "user", content: ask }];
}
/** Chunk summaries → the final structured summary. */
export function reduceMessages({ partials, title = "", lang = "fr", book = "", ending = "" }) {
  const L = SYS[lang] ? lang : "fr";
  const notes = partials.map((p, i) => `${i + 1}. ${p.trim()}`).join("\n") + (ending ? { fr: `\nLA TOUTE FIN DU RÉCIT (dernières pages) : ${ending}`, en: `\nTHE VERY END OF THE STORY (last pages): ${ending}`, de: `\nDAS ENDE DER GESCHICHTE (letzte Seiten): ${ending}` }[L] : "");
  const ask = {
    fr: `Voici, dans l'ordre, les résumés des parties du récit « ${title} »${book ? ` (livre : ${book})` : ""} :\n${notes}\n\nÉcris le résumé de tout le récit en français, avec ces 4 titres en gras :\n**Contexte** (2 phrases : où, quand, la situation de départ)\n**Personnages** (les 3 ou 4 principaux, une ligne chacun)\n**Déroulement** (5 à 7 points courts dans l'ordre : le début, le milieu ET la fin)\n**Fin et thème** (2 ou 3 phrases : utilise LA TOUTE FIN DU RÉCIT ; ce que le récit veut montrer)\nUtilise seulement les informations ci-dessus : n'ajoute aucune date, aucun âge, aucun nombre ni aucun nom qui n'y sont pas. Sois bref.`,
    en: `Here are, in order, the summaries of the parts of “${title}”${book ? ` (book: ${book})` : ""}:\n${notes}\n\nWrite the summary of the whole story with these 4 bold headings:\n**Setting** (2 sentences)\n**Characters** (3 or 4, one line each)\n**What happens** (5 to 7 short points in order: beginning, middle AND end)\n**Ending and theme** (use THE VERY END OF THE STORY)\nUse only the information above: add no date, age, number or name that is not there. Be brief.`,
    de: `Hier sind der Reihe nach die Zusammenfassungen der Teile von „${title}“${book ? ` (Buch: ${book})` : ""}:\n${notes}\n\nSchreib die Zusammenfassung der ganzen Geschichte mit diesen 4 fetten Überschriften:\n**Ausgangslage**\n**Figuren** (je eine Zeile)\n**Handlung** (die wichtigen Ereignisse der Reihe nach)\n**Ende und Thema**\nNutze nur die Informationen oben.`,
  }[L];
  return [{ role: "system", content: SYS[L] }, { role: "user", content: ask }];
}
/** When there are too many partial summaries for one prompt: group them (2-level reduce). */
export function groupPartials(partials, maxChars = 2600) {
  const groups = [];
  let cur = [], len = 0;
  for (const p of partials) {
    if (cur.length && len + p.length > maxChars) { groups.push(cur); cur = []; len = 0; }
    cur.push(p); len += p.length + 4;
  }
  if (cur.length) groups.push(cur);
  return groups;
}
export function mergeMessages({ partials, title = "", lang = "fr" }) {
  const L = SYS[lang] ? lang : "fr";
  const notes = partials.map((p, i) => `${i + 1}. ${p.trim()}`).join("\n");
  const ask = { fr: `Résumés successifs d'un passage du récit « ${title} » :\n${notes}\n\nRegroupe-les en un seul paragraphe de 4 à 6 phrases, dans l'ordre des événements, sans rien ajouter.`, en: `Successive summaries of a passage of “${title}”:\n${notes}\n\nMerge them into one paragraph of 4 to 6 sentences, in order, adding nothing.`, de: `Aufeinanderfolgende Zusammenfassungen eines Abschnitts von „${title}“:\n${notes}\n\nFasse sie in einem Absatz mit 4 bis 6 Sätzen zusammen, in der Reihenfolge, ohne etwas hinzuzufügen.` }[L];
  return [{ role: "system", content: SYS[L] }, { role: "user", content: ask }];
}
/** A question about the book: the best excerpts (retrieved) + the question. */
export function questionMessages({ question, excerpts, title = "", lang = "fr" }) {
  const L = SYS[lang] ? lang : "fr";
  const ex = excerpts.map((e, i) => `[${i + 1}] (p. ${e.page}) ${e.text}`).join("\n\n");
  const ask = { fr: `Extraits du livre${title ? ` « ${title} »` : ""} :\n${ex}\n\nQuestion de l'élève : ${question}\nRéponds en français en t'appuyant seulement sur ces extraits (cite la page). Si la réponse n'y est pas, dis-le.`, en: `Excerpts from the book${title ? ` “${title}”` : ""}:\n${ex}\n\nStudent's question: ${question}\nAnswer using only these excerpts (give the page). If the answer is not there, say so.`, de: `Auszüge aus dem Buch${title ? ` „${title}“` : ""}:\n${ex}\n\nFrage: ${question}\nAntworte nur mit diesen Auszügen (gib die Seite an). Wenn die Antwort nicht drinsteht, sag es.` }[L];
  return [{ role: "system", content: SYS[L] }, { role: "user", content: ask }];
}

// ---------- retrieval (BM25) ----------
const STOPW = new Set("le la les un une des du de d l et en a au aux ce cet cette ces se sa son ses qui que quoi dont ou ne pas plus par pour sur dans avec il elle ils elles on nous vous je tu est sont etait the of and to in is was what who est-ce quel quelle quels quelles comment pourquoi dans livre chapitre recit".split(" "));
const terms = (s) => fold(s).split(" ").filter((w) => w.length > 2 && !STOPW.has(w)).map((w) => w.replace(/(es|s|x)$/, ""));
/** passages: [{page, text}] → best k for the question (BM25 with light stemming). */
export function retrieve(question, passages, k = 3) {
  const q = [...new Set(terms(question))];
  if (!q.length || !passages.length) return passages.slice(0, k);
  const docs = passages.map((p) => terms(p.text));
  const avg = docs.reduce((a, d) => a + d.length, 0) / docs.length || 1;
  const df = new Map(q.map((t) => [t, docs.filter((d) => d.includes(t)).length]));
  const N = docs.length;
  const scored = passages.map((p, i) => {
    const d = docs[i]; let s = 0;
    for (const t of q) {
      const tf = d.filter((w) => w === t).length; if (!tf) continue;
      const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5));
      s += idf * (tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * d.length / avg));
    }
    return { ...p, score: s };
  });
  return scored.sort((a, b) => b.score - a.score).slice(0, k).filter((x, i) => x.score > 0 || i === 0);
}

// ---------- quality guards (never hide a valid summary) ----------
/** A partial summary that is junk (empty, a copy of the prompt, looping) gets one retry; otherwise it is kept. */
export function partialOk(text) {
  const t = String(text || "").trim();
  if ((t.match(/\p{L}{2,}/gu) || []).length < 6) return { ok: false, reason: "short" };
  const sents = t.split(/(?<=[.!?])\s+/).map(fold).filter(Boolean);
  if (sents.length >= 3 && new Set(sents).size <= sents.length / 2) return { ok: false, reason: "repeat" };
  if (/^(texte|text|partie \d+ sur)/i.test(t)) return { ok: false, reason: "echo" };
  return { ok: true };
}
/** Names in an AI summary that never appear in the source text → the amber "à vérifier" note. */
export function unknownNames(summary, source) {
  const src = fold(source);
  const COMMON = new Set("Contexte Personnages Déroulement Fin Thème Le La Les Un Une Il Elle Ils Elles Dans Au En Mais Puis Alors Ensuite Enfin Finalement Cependant Après Avant Lorsque Quand Ce Cette Son Sa Ses Leur Leurs Setting Characters Ending The He She They Récit Livre Partie Chapitre Personnage Personnages Thème Lors Grâce Malgré Pour Avec Sans Chez".split(" "));
  const names = [...new Set((String(summary).match(/(?<![.!?:]\s|^|\*\*)\b\p{Lu}[\p{Ll}]{2,}\b/gu) || []))];
  return names.filter((n) => !COMMON.has(n) && !src.includes(fold(n)));
}

/** A small model that writes the 4-heading summary, then starts it all over again: keep the first complete pass. */
export function trimRepeatedSections(text) {
  // the 0.5B sometimes copies the instructions after a heading: "**Contexte** (2 phrases : où, quand…)" → "**Contexte**"
  const t = String(text || "").replace(/(\*\*[^*\n]{3,30}\*\*)\s*:?\s*\((?:\d|les |utilise|the |use |je |one|\w+ phrases?)[^)\n]{0,140}\)/gi, "$1");
  const re = /\*\*\s*(Contexte|Setting|Ausgangslage)\s*\*\*/gi;
  const hits = [...t.matchAll(re)];
  if (hits.length < 2) return { text: t, cut: false };
  return { text: t.slice(0, hits[1].index).trim(), cut: true };
}

// ---------- the whole pipeline (shared by the app and the real-model evaluation) ----------
/** Characters of book text per AI call so that the WHOLE prompt stays inside the app's prompt budget (900 est. tokens, 650 in lite mode). */
export const chunkCharsFor = (promptBudget = 900) => Math.max(700, Math.floor((promptBudget - 215) * 2.2));
const promptToks = (msgs) => msgs.reduce((a, m) => a + 8 + estimateTokens(m.content), 0);
/**
 * Map-reduce summary of one section. gen(messages, genOpts) → Promise<string> (the app streams it from WebLLM; the
 * evaluation calls llama.cpp). Partial summaries already done (cache) are reused; onPartial(list) lets the caller save them.
 * Every prompt is checked to fit promptBudget, so nothing gets silently cut by the app's prompt trimmer.
 */
export async function summarizeSection({ text, title, lang = "fr", book = "", promptBudget = 900, gen, onProgress = () => {}, cache = [], onPartial = () => {} }) {
  const chunks = chunkSection(text, chunkCharsFor(promptBudget));
  const partials = cache.slice(0, chunks.length);
  for (let i = partials.length; i < chunks.length; i++) {
    onProgress({ step: "part", i: i + 1, n: chunks.length });
    const msgs = mapMessages({ chunk: chunks[i], title, part: i + 1, total: chunks.length, lang });
    let out = cleanPartial(await gen(msgs, GEN_MAP));
    if (!partialOk(out).ok || copied(out, chunks[i])) out = cleanPartial(await gen(msgs, { ...GEN_MAP, temperature: 0.6, repetition_penalty: 1.18 }));
    partials.push(out);
    onPartial(partials.slice());
  }
  // reduce: merge groups of partial summaries until the final prompt fits the budget
  // the ending (twist, outcome) is what merging loses first: the last two partial summaries go to the final prompt as they are
  const ending = partials.length > 3 ? trimChars(partials.slice(-2).join(" "), 480) : "";
  let notes = ending ? partials.slice(0, -2) : partials.slice();
  const fits = (list) => promptToks(reduceMessages({ partials: list, title, lang, book, ending })) <= promptBudget;
  let round = 0;
  while (!fits(notes) && notes.length > 1 && round < 4) {
    round++;
    const room = Math.floor((promptBudget - 210) * 2.2) - (round === 1 ? 0 : 0);
    const groups = groupPartials(notes, room);
    const merged = [];
    for (const [k, g] of groups.entries()) {
      onProgress({ step: "merge", i: k + 1, n: groups.length });
      merged.push(cleanPartial(await gen(mergeMessages({ partials: g, title, lang }), { ...GEN_MAP, max_tokens: 180 })));
    }
    if (merged.length >= notes.length) break;
    notes = merged;
  }
  onProgress({ step: "final" });
  let final = trimRepeatedSections(await gen(reduceMessages({ partials: notes, title, lang, book, ending }), GEN_REDUCE)).text;
  return { final: final.trim(), partials, notes, ending, chunks: chunks.length };
}
const trimChars = (t, n) => (t.length <= n ? t : `${t.slice(0, t.lastIndexOf(" ", n) > n * 0.6 ? t.lastIndexOf(" ", n) : n)} …`);
const cleanPartial = (t) => String(t || "").replace(/^\s*(?:\*\*)?(?:partie|part|teil)\s*\d+[^:\n]*:\s*(?:\*\*)?\s*/i, "").trim();
/** The small model copied the book instead of summarising: most of its words in the same order. */
function copied(out, chunk) {
  const o = fold(out), c = fold(chunk);
  if (o.length < 80) return false;
  let same = 0;
  const parts = o.match(/.{1,40}/g) || [];
  for (const p of parts) if (c.includes(p)) same++;
  return same / parts.length > 0.6;
}

/** Numbers/years in an AI summary that are nowhere in the source ("née en 2005", "18 ans") → amber note. */
export function unknownNumbers(summary, source) {
  const src = new Set(String(source).match(/\d+/g) || []);
  return [...new Set(String(summary).match(/\b\d{2,4}\b/g) || [])].filter((n) => !src.has(n));
}
