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
        const strip = (t) => t.replace(/^[^\p{L}\d]+/u, "").replace(PAGE_TAIL, "");
        const near = (raw) => titleSim(raw, title) >= 0.85 && Math.abs(fold(raw).length - fold(title).length) <= 6;
        const isBig = (l) => !body || !l.size || l.size >= body * 1.25;
        // a title set on two lines at the top of the page ("Vie et œuvre" / "de Pierre Bordage")
        if (pl.length > 1 && isBig(pl[0]) && isBig(pl[1]) && near(`${strip(pl[0].t)} ${strip(pl[1].t)}`)) hit = 0;
        for (let li = 0; hit < 0 && li < Math.min(3, pl.length); li++) {
          if (!near(strip(pl[li].t)) || !isBig(pl[li])) continue;
          // a smaller line under a bigger heading is a sub-heading of another section ("Avez-vous bien lu ?" › "Vie et œuvre…")
          if (pl[li].size && pl.slice(0, li).some((l) => l.size >= pl[li].size * 1.1)) continue;
          hit = li;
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
  const pick = fold(t) === fold(b) && score(b) > score(t) ? b : t;
  return pick.replace(/\bc(?=euvres?\b)/g, "œ").replace(/œeuvre/g, "œuvre").replace(/\|(?=['’]\p{L})/gu, "l").replace(/\s+/g, " ");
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

// ---------- v0.7.0 (ARI t179u: "the 0.5B needs to be reliable"): beats picked by code, tiny one-task prompts ----------
// The small model fails at long multi-stage synthesis and copies long rubrics. So the app does the structure itself:
// it finds the characters, cuts the story into scenes in reading order (Début / Développement / Tournant / Fin), picks the
// key sentences of each scene, and the AI only has to say in 1–2 simple sentences what happens in ONE short excerpt.
const NAME_STOP = new Set("Le La Les Un Une Il Elle Ils Elles On Je Tu Nous Vous Ce Cette Ces Mais Et Ou Donc Or Ni Car Puis Alors Quand Comme Si Dans En Au Aux Du Des De Pour Par Sur Sous Avec Sans Chez Son Sa Ses Leur Leurs Mon Ma Mes Ton Ta Tes Notre Votre Oui Non Ah Oh Eh Bien Tout Tous Toute Rien Personne Pourquoi Comment Combien Où Que Qui Quoi Quel Quelle Après Avant Depuis Pendant Maman Papa Monsieur Madame Noël Noél Pâques Lundi Mardi Mercredi Jeudi Vendredi Samedi Dimanche Dieu The He She They And But".split(" "));
// v0.7.1 (ARI, t184u: "Nantes and Mars where carachters. It's places not characters"): places, planets, months, peoples,
// companies are not characters. Standard non-person proper nouns, used only when the text gives no person evidence.
const PLACE_STOP = new Set(("Mars Terre Lune Vénus Venus Jupiter Saturne Mercure Uranus Neptune Soleil Pluton " +
  "Janvier Février Fevrier Mars Avril Mai Juin Juillet Août Aout Septembre Octobre Novembre Décembre Decembre January February March April June July August October December Januar Februar März April Juni Juli Oktober Dezember " +
  "France Europe Brésil Bresil Amérique Amerique Amériques Ameriques Asie Afrique Suisse Paris Lyon Marseille Genève Geneve Nantes Rezé Reze Londres York Berlin Munich Vienne Madrid Rome Lisbonne Bruxelles " +
  "Allemagne Italie Espagne Portugal Angleterre Belgique Chine Japon Inde Russie Canada Australie Atlantique Méditerranée Mediterranee Loire Seine Rhône Rhone Bretagne Normandie Balkans Sahara").split(" "));
const PERSON_TITLES = "ma[iî]tre|p[ée]p[ée]|tante|oncle|fr[eè]re|s(?:oe|œ)ur|p[eè]re|m[eè]re|m\\.|mr|mme|mlle|dr|professeur|petit|petite|jeune|vieil|vieille|vieux|grand|grande|monsieur|madame|mademoiselle|surnomm[ée]e?|appel[ée]e?|pr[ée]nomm[ée]e?|nomm[ée]e?|miss|mister|herr|frau|uncle|aunt|mr\\.|mrs|sir|lady|lord";
const SPEECH_VERBS = "dit|disait|r[ée]pondit|r[ée]pond|r[ée]pondait|demanda|demande|demandait|sourit|souriait|regarda|regardait|murmura|soupira|cria|s'[ée]cria|[ée]cria|ajouta|reprit|r[ée]pliqua|lan[çc]a|chuchota|souffla|grogna|protesta|bredouilla|marmonna|ricana|hochait?|hocha|rit|riait|pleura|pleurait|pensa|pensait|comprit|savait|voulait|hocha|acquies[çc]a|sursauta|se leva|s'arr[êe]ta|haussa|fron[çc]a|haussa|said|asked|replied|answered|smiled|sagte|fragte|antwortete";
const PLACE_PREP = "(?:[àa]|en|sur|vers|depuis|dans|jusqu'[àa]|pr[eè]s de|direction|autour de|hors de|traverser|travers|in|to|from|on|at|nach|aus|bei|von)";
const PLACE_NOUNS = "(?:ville|cit[ée]|plan[eè]te|pays|r[ée]gion|quartier|rue|avenue|gare|p[ée]riph[ée]rie|colonie|base|[îi]le|agglom[ée]ration|continent|bord|bords|port|satellite|faubourg|province|capitale|village|habitants?|habitantes?|city|planet|country|stadt|planet)";
const KINSHIP = "(?:compagne|compagnon|ami|amie|fr[eè]re|s(?:oe|œ)ur|p[eè]re|m[eè]re|femme|mari|fils|fille|cousin|cousine|voisin|voisine|fianc[ée]e?)";
const AUX = "(?:a|avait|est|[ée]tait|ai|ont|[ée]taient|sera|serait|fut|eut|aura|aurait|n['’]\\p{L}+|ne|se|s['’]|m['’]|me|lui|leur|le|la|les|y|en|nous|vous|te|t['’])";
/** Context evidence for one capitalised word (all its occurrences): place uses, person uses, article uses, brand uses. */
function nameEvidence(t, w) {
  const e = { place: 0, strong: 0, weak: 0, article: 0, brand: 0, total: 0 };
  const W = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${W}(?![\\p{L}])`, "gu");
  let m;
  while ((m = re.exec(t))) {
    const before = t.slice(Math.max(0, m.index - 50), m.index);
    const after = t.slice(m.index + w.length, m.index + w.length + 40);
    e.total++;
    if (/^ ?[-–] ?[\p{L}\d]/u.test(after) || /^\s?[™®]/u.test(after) || /^[-–]/.test(before)) e.brand++;
    // "la Loire", "la Vieille Bleue", "les Terriens" — but not "le petit Joao"
    const art = before.match(/(?:^|[\s«"“(,;:])(?:le|la|les|l['’]|du|au|aux|un|une|des)\s+(?:([\p{L}-]+)\s+)?$/iu);
    if (art && !(art[1] && new RegExp(`^(?:${PERSON_TITLES})$`, "iu").test(art[1]) && art[1] === art[1].toLowerCase())) e.article++;
    const noun = new RegExp(`${PLACE_NOUNS}\\s+(?:de\\s+la\\s+|de\\s+l['’]|de\\s+|d['’]|des\\s+|du\\s+)?(?:[\\p{Lu}][\\p{Ll}]+\\s+)?$`, "iu").test(before);
    const prep = new RegExp(`(?:^|[\\s«"“(,;:—–])${PLACE_PREP}\\s+(?:la\\s+|le\\s+|l['’])?(?:[\\p{Lu}][\\p{Ll}]+\\s+)?$`, "iu").test(before);
    const copulaPlace = new RegExp(`^\\s*(?:,[^,]{0,30},)?\\s+(?:est|[ée]tait|c['’]est)\\s+(?:une?|la|le)\\s+(?:\\p{Ll}+\\s+)?${PLACE_NOUNS}`, "iu").test(after);
    if (noun || prep || copulaPlace) e.place++;
    const title = new RegExp(`(?:^|[\\s«"“(,;:—–])(?:${PERSON_TITLES})\\s+$`, "u").test(before) && !/(?:^|\s)[\p{Lu}]/u.test(before.slice(-3, -1));
    const attrib = new RegExp(`(?:^|[^\\p{L}])(?:${SPEECH_VERBS})(?:-(?:t-)?(?:il|elle|ils|elles|on|je))?(?:\\s+(?:le|la|alors|aussit[ôo]t|encore))?\\s+$`, "iu").test(before);
    const voc = (/[«"“—–]\s*$/.test(before) && /^\s*[,!?]/.test(after)) || (/,\s*$/.test(before) && /^\s*[!?»]/.test(after));
    const voc2 = voc && !/^\s*,\s*(?:c['’]est|est|était)/.test(after); // "— Rezé, c'est grand" talks ABOUT the place
    const appos = new RegExp(`^\\s*,\\s*(?:(?:mon|ma|mes|son|sa|le|la|un|une)\\s+)?${KINSHIP}(?![\\p{L}])`, "iu").test(after);
    if (title || attrib || voc2 || appos) { e.strong++; continue; }
    const speech = new RegExp(`^\\s+(?:${SPEECH_VERBS})(?![\\p{L}])`, "iu").test(after);
    const subj = new RegExp(`^\\s+(?:${AUX}|\\p{Ll}+(?:ait|aient|it|irent|a|èrent|era|erait|e|ent|is|it))(?![\\p{L}])`, "u").test(after) && !copulaPlace;
    if (speech || subj) e.weak++;
  }
  return e;
}
/** The characters of a story: capitalised words inside sentences, OCR variants merged ("Jodo" → "Joao"), places and brands left out. */
export function storyNames(text, max = 6) {
  const t = String(text).replace(/\s+/g, " ");
  const lower = new Set((t.match(/(?<![\p{L}])\p{Ll}[\p{Ll}-]{2,}/gu) || []).map((w) => fold(w)));
  const counts = new Map();
  const art = new Map();
  for (const m of t.matchAll(/\b(?:le|la|les|un|une|du|des|au|aux|petit|petite|jeune)\s+(\p{Lu}[\p{Ll}]{2,})/gu)) art.set(m[1], (art.get(m[1]) || 0) + 1);
  for (const m of t.matchAll(/(?<=[\p{Ll},;:»”)] )(\p{Lu}[\p{Ll}]{2,})(?![\p{L}'’])/gu)) {
    const w = m[1];
    if (NAME_STOP.has(w) || lower.has(fold(w)) || (art.get(w) || 0) >= 2) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  const list = [...counts].sort((a, b) => b[1] - a[1]);
  const out = [];
  for (const [w, c] of list) {
    const twin = out.find((o) => o.name.length >= 4 && w.length >= 4 && lev(fold(o.name), fold(w)) <= 1);
    if (twin) { twin.count += c; continue; }
    out.push({ name: w, count: c });
  }
  const kept = out.filter((o) => o.count >= 3).filter((o) => {
    const e = nameEvidence(t, o.name);
    o.evidence = e;
    const person = e.strong + e.weak;
    if (e.strong >= 1 && e.strong * 2 >= e.place) return true; // titles, "dit X", "X, ma compagne", "« X !"
    if (PLACE_STOP.has(o.name) && e.strong === 0) return false;
    if (e.brand >= 1 && e.brand >= e.total / 2 && e.strong === 0) return false; // Soft-Tel
    if (e.article >= 2 && e.article > e.total / 2 && e.strong === 0) return false; // "la Vieille Bleue"
    if (e.place >= 1 && e.place >= person && e.strong === 0) return false; // mostly "à X", "sur X", "ville de X"
    return true;
  });
  return kept.sort((a, b) => b.count - a.count).slice(0, max);
}
const SENT_STOP = new Set("dans pour avec sans mais elle elles avait etait sont etre avoir plus tout tous toute toutes comme meme encore deja jamais quand alors puis apres avant depuis leur leurs cette celui celle ceux aussi bien tres fait faire dit cela peut pouvait entre vers chez sous sur une des les qui que quoi dont nous vous ils lui".split(" "));
function sentencesOfText(text) {
  const out = [];
  for (const p of paragraphsOf(text)) for (const s of p.split(/(?<=[.!?…»])\s+(?=[«"“—–-]?\s?\p{Lu})/u)) { const x = s.trim(); if (x) out.push(x); }
  return out;
}
/**
 * Scenes in reading order with their key sentences. scenes: how many (default from length); charsPerScene: what one AI
 * call may read. Returns [{part, label, text}] — label is Début / Développement / Tournant / Fin.
 */
function sceneBeats(text, { scenes = 0, charsPerScene = 1200, names = null, lang = "fr", maxSentences = 99 } = {}) {
  const sents = sentencesOfText(text);
  const n = scenes || Math.max(4, Math.min(10, Math.round(String(text).length / 2800)));
  const who = (names || storyNames(text)).map((x) => fold(x.name));
  const words = (s) => fold(s).split(" ").filter((w) => w.length >= 4 && !SENT_STOP.has(w)).map((w) => w.replace(/(es|s|x)$/, ""));
  // cut into n scenes of about the same length, in reading order
  const total = sents.reduce((a, s) => a + s.length, 0);
  const sceneOf = [];
  let acc = 0;
  for (const s of sents) { sceneOf.push(Math.min(n - 1, Math.floor((acc / total) * n))); acc += s.length; }
  // TF-IDF with the scenes as documents: words that belong to THIS scene (favela, larmes, pirater…) mark what happens in it
  const df = new Map(), tfs = Array.from({ length: n }, () => new Map());
  sents.forEach((s, i) => { for (const w of new Set(words(s))) tfs[sceneOf[i]].set(w, (tfs[sceneOf[i]].get(w) || 0) + 1); });
  for (const m of tfs) for (const w of m.keys()) df.set(w, (df.get(w) || 0) + 1);
  const opening = sents.map((s, i) => i).filter((i) => i < 12 && who.some((w) => fold(sents[i]).split(" ").includes(w))).slice(0, 2); // the first lines with a character set the story up
  const lastIdx = sents.map((_, i) => i).filter((i) => sceneOf[i] === n - 1);
  const lastFrom = lastIdx.length ? lastIdx[Math.floor(lastIdx.length * 0.6)] : Infinity;
  const score = (s, sc, i = -1) => {
    const ws = words(s);
    if (s.length < 35 || ws.length < 3) return -1;
    let v = 0;
    for (const w of new Set(ws)) v += Math.min(3, tfs[sc].get(w) || 0) * Math.log((n + 1) / (df.get(w) || 1));
    v /= Math.pow(ws.length + 6, 0.8); // short sentences carry more facts per character
    const f = fold(s);
    const named = who.filter((x) => new RegExp(`\\b${x}\\b`).test(f)).length;
    v += 0.6 * Math.min(2, named);
    // French narration tells its EVENTS in the passé simple ("Emna convoqua", "elle coupa", "Joao eut") and its
    // background in the imparfait: a sentence with a passé simple verb after a subject is a plot step
    if (lang === "fr" && /\b(?:il|elle|ils|elles|on|\p{Lu}\p{Ll}+)\s+(?:ne\s+|n['’])?(?:se\s+|s['’]|lui\s+|leur\s+|l['’]|la\s+|le\s+)?\p{L}{2,}(?:a|it|ut|int|èrent|irent|urent|rent)\b/u.test(s) && !/\b\p{L}+ait\b/u.test(s.slice(0, 40))) v += 0.9;
    if (/^[«"“—–-]/.test(s.trim()) && s.length > 70) v += 0.4; // a long line of dialogue: often a revelation
    if (lang === "fr" && /\b(?:a|ont|est|sont|avons|ai|as|avez|suis)\s+(?:\p{L}+\s+)?\p{L}{3,}(?:é|ée|és|ées|i|is|it|u|ue|us|te|ert)\b/u.test(s)) v += 0.5; // passé composé: events told in dialogue
    if (!named && sc !== n - 1 && !/^[«"“—–-]/.test(s.trim()) && !/\b(il|elle|ils|elles)\b/i.test(s)) v -= 0.6; // pure description
    if (/\b(vous|votre|vos)\b/.test(f) && !named && sc !== n - 1) v -= 1.5; // narration that talks to the reader (ads, slogans)
    if (s.length > 330) v -= 0.5;
    if (sc === n - 1 && i >= lastFrom) v += 0.8;
    if (opening.includes(i)) v += 1.5; // the story's first lines set it up (not an ad slogan) // the very end of the story: the outcome / twist
    return v;
  };
  const L = { fr: ["Début", "Développement", "Tournant", "Fin"], en: ["Beginning", "Development", "Turning point", "Ending"], de: ["Anfang", "Entwicklung", "Wendepunkt", "Ende"] }[lang] || ["Début", "Développement", "Tournant", "Fin"];
  const out = [];
  for (let part = 0; part < n; part++) {
    const ranked = sents.map((s, i) => ({ s, i })).filter((x) => sceneOf[x.i] === part).map((x) => ({ ...x, v: score(x.s, part, x.i) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
    const pick = [];
    let len = 0;
    for (const x of ranked) {
      const s = x.s.length > 330 ? `${x.s.slice(0, x.s.lastIndexOf(" ", 320))} …` : x.s;
      if (len + s.length > charsPerScene || pick.length >= maxSentences) continue;
      pick.push({ ...x, s }); len += s.length + 1;
    }
    pick.sort((a, b) => a.i - b.i);
    out.push({ part: part + 1, label: L[Math.min(3, Math.floor((part * 4) / n))], text: pick.map((x) => x.s).join("\n") });
  }
  return out;
}

/**
 * Cleans what OCR left in a story before the AI reads it: footnotes ("1. Allusion à un poème…" + the quoted line),
 * footnote marks read as "?", "!" or "®" after a word, "4" read for "à", and junk tokens like "5tlgtaea".
 */
export function cleanStoryText(text) {
  const lines = String(text).split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (/^\d{1,2}\s?[.)]\s+\p{Lu}/u.test(l) && l.length < 220) { // a footnote; its quoted continuation goes too
      while (i + 1 < lines.length && /^[«"“]/.test(lines[i + 1].trim()) && /[»"”]\s*\.?$/.test(lines[i + 1].trim()) && lines[i + 1].length < 200) i++;
      continue;
    }
    out.push(lines[i]);
  }
  let t = out.join("\n");
  t = t.replace(/^[|¦]\s*/gm, "").replace(/(^|[}|]\s*)\d{0,2}[05]\s+(?=[«"“—\p{L}])/gmu, "$1").replace(/\s[}|]\s/g, " ").replace(/(\p{Ll})[!?®°]+(?=\s+\p{Ll})/gu, "$1") // "Veda! dans", "frein? jusqu'à"
    .replace(/(\p{Ll})[!?®°]+([.,;:])/gu, "$1$2") // "volupté?."
    .replace(/(^|[\s(—–-])4 (?=\p{Ll})/gu, "$1à ") // "4 grand-peine", "tout 4 coup"
    .replace(/(?:\p{Lu}\p{Ll}+,\s?)?\S*(?:\d\p{L}{2,}|\p{L}{2,}\d)\S*/gu, (m) => (/^\d+(e|er|ère|ème|es|ᵉ)\b/.test(m) || /^[A-Z]{1,3}\d/.test(m) || /\d[\/:,.]\d/.test(m) ? m : "")) // "Neagittayemi,5tlgtaea"
    .replace(/(\p{L})%(\p{L})/gu, "$1a$2") // "Jo%o" (ã read as %)
    .replace(/\b(con|re|aper|dé|de|lan|commen|pla|effa|fa|gar|fran|le|ma|rempla|mena|annon|pronon)c(u|us|ue|ues|on|ons|ais|aise|a|ant|ait)\b/giu, (m, a, b) => (/^(c|re|de)$/i.test(a) && /^(on|ons|a)$/.test(b) ? m : `${a}ç${b}`)) // "concu" → "conçu" (ç read as c)
    .replace(/[ \t]{2,}/g, " ");
  return t;
}
/** The k sentences of a long passage that carry the most story-specific facts (rare words, events, "je/nous"), in order. */
export function pickKey(sents, k, counts, keepLast = 0) {
  if (sents.length <= k) return sents;
  const v = sents.map((s, i) => {
    const ws = fold(s).split(" ").filter((w) => w.length >= 5 && !SENT_STOP.has(w));
    const rare = ws.filter((w) => (counts.get(w) || 0) <= 2).length;
    let x = (2 * rare) / (ws.length + 2) + 0.15 * rare + 0.25 * Math.min(3, firstPerson(s)) + (/\b(?:a|ont|est|sont|avons|ai|as|avez|suis)\s+(?:\p{L}+\s+)?\p{L}{3,}(?:é|ée|és|ées|i|is|it|u|ue|us|te|ert)\b/u.test(s) ? 1 : 0);
    if (s.length < 25) x -= 0.6;
    if (i >= sents.length - keepLast) x += 100;
    return { s, i, x };
  });
  return v.sort((a, b) => b.x - a.x).slice(0, k).sort((a, b) => a.i - b.i).map((o) => o.s);
}
const firstPerson = (s) => (fold(s).match(/\b(je|j|nous|mon|ma|mes|notre|nos|moi)\b/g) || []).length;
/**
 * Scenes in reading order with their key sentences, plus two parts that are never left to scoring:
 * the revelation (the densest first-person / dialogue passage in the last part of the story, before the end: where a
 * character tells what was hidden) and the END of the story (its last endChars characters, word for word), so a twist
 * ending can't be missed. Returns [{part, label, text, kind}] — kind: "scene" | "reveal" | "end".
 */
export function keyBeats(text, { scenes = 0, charsPerScene = 1200, names = null, lang = "fr", maxSentences = 99, endChars = 0, revealChars = 0 } = {}) {
  const all = sentencesOfText(text);
  const L = { fr: ["Début", "Développement", "Tournant", "Fin"], en: ["Beginning", "Development", "Turning point", "Ending"], de: ["Anfang", "Entwicklung", "Wendepunkt", "Ende"] }[lang] || ["Début", "Développement", "Tournant", "Fin"];
  if (!endChars) return sceneBeats(text, { scenes, charsPerScene, names, lang, maxSentences }).map((b) => ({ ...b, kind: "scene" }));
  names ||= storyNames(text);
  let tail = all.length, c = 0;
  while (tail > 0 && c + all[tail - 1].length + 1 <= endChars) { c += all[tail - 1].length + 1; tail--; }
  if (tail === all.length) tail = all.length - 1;
  let rev = null;
  if (revealChars) {
    const ds = all.map((s) => Math.min(3, firstPerson(s)) + (/\b(?:a|ont|est|sont|avons|ai|as|avez|suis)\s+(?:\p{L}+\s+)?\p{L}{3,}(?:é|ée|és|ées|i|is|it|u|ue|us|te|ert)\b/u.test(s) ? 1 : 0));
    const lo = Math.floor(tail * 0.55);
    for (let i = lo; i < tail; i++) {
      let len = 0, v = 0, j = i;
      while (j < tail && len + all[j].length + 1 <= revealChars) { len += all[j].length + 1; v += ds[j]; j++; }
      if (j > i && (!rev || v > rev.v)) rev = { i, j, v };
    }
    if (rev && rev.v < 4) rev = null;
  }
  const counts = new Map();
  for (const w of fold(text).split(" ")) if (w.length >= 5) counts.set(w, (counts.get(w) || 0) + 1);
  const join = (a, b) => all.slice(a, b).join(" ");
  const before = rev ? join(0, rev.i) : join(0, tail);
  const between = rev ? join(rev.j, tail) : "";
  const n1 = scenes || Math.max(3, Math.min(8, Math.round(before.length / 2800)));
  const beats = sceneBeats(before, { scenes: n1, charsPerScene, names, lang, maxSentences }).map((b, k) => ({ ...b, kind: "scene", label: L[Math.min(2, Math.floor((k * 3) / n1))] }));
  // the AI rewrites the first lines it sees: give it the 4 sentences that carry the facts, not the whole passage
  // the AI rewrites the first lines it sees: give it the sentences that carry the facts, at most 3-4 per call
  const halves = (list) => { const g = Math.ceil(list.length / 3), out = []; for (let k = 0; k < g; k++) out.push(list.slice(Math.round((k * list.length) / g), Math.round(((k + 1) * list.length) / g))); return out; }; // groups of 2-3: the small model merges facts across more
  if (rev) for (const h of halves(pickKey(all.slice(rev.i, rev.j), 4, counts))) beats.push({ label: L[2], kind: "reveal", text: h.join("\n") });
  if (between.length > 600) beats.push(...sceneBeats(between, { scenes: 1, charsPerScene, names, lang, maxSentences }).map((b) => ({ ...b, kind: "scene", label: L[2] })));
  for (const h of halves(pickKey(all.slice(tail), 7, counts, 1))) beats.push({ label: L[3], kind: "end", text: h.join("\n") });
  return beats.filter((b) => b.text.trim()).map((b, k) => ({ ...b, part: k + 1 }));
}
export const GEN_BEAT = { temperature: 0.1, top_p: 0.9, frequency_penalty: 0.2, presence_penalty: 0, repetition_penalty: 1.1, max_tokens: 90 };
/** One tiny task: what happens in this excerpt, in 1–2 simple sentences, with the names. */
export function beatMessages({ excerpt, lang = "fr", sentences = 2, strict = false }) {
  const lines = String(excerpt).split(/\n+/).map((l, i) => `${i + 1}. ${l}`).join("\n");
  const P = {
    fr: { sys: "Tu réécris des phrases d'un livre en français simple. Tu n'inventes rien.", ask: `Phrases d'un livre :\n${lines}\n\nRéécris-les en ${sentences} phrases simples et courtes. Garde les prénoms.${strict ? " N'ajoute aucun nombre, aucune date, aucun nom." : ""}` },
    en: { sys: "You rewrite sentences from a book in simple English. You invent nothing.", ask: `Sentences from a book:\n${lines}\n\nRewrite them as ${sentences} short, simple sentences. Keep the names.${strict ? " Add no numbers, dates or names." : ""}` },
    de: { sys: "Du schreibst Sätze aus einem Buch in einfaches Deutsch um. Du erfindest nichts.", ask: `Sätze aus einem Buch:\n${lines}\n\nSchreib sie in ${sentences} kurzen, einfachen Sätzen um. Behalte die Namen.${strict ? " Füge keine Zahlen, Daten oder Namen hinzu." : ""}` },
  }[lang] || { sys: "", ask: "" };
  return [{ role: "system", content: P.sys }, { role: "user", content: P.ask }];
}
/** Sentences of an AI beat: list numbers and quotes removed, at most 3 sentences (≈ 320 characters). */
export function cleanBeat(t, max = 3) {
  let s = String(t || "").replace(/^\s*(?:\*\*)?(?:extrait|excerpt|auszug|résumé|summary)\s*:?\s*(?:\*\*)?\s*/i, "");
  s = s.split(/\n+/).map((l) => l.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, "").replace(/^[«"“]\s*|\s*[»"”]$/g, "").trim()).filter((l) => l.length > 2).join(" ").replace(/\s+/g, " ").trim();
  const parts = s.split(/(?<=[.!?])\s+/).filter((x) => x.length > 2);
  let out = "";
  for (const x of parts.slice(0, max)) { if (out && out.length + x.length > (max > 2 ? 420 : 320)) break; out = out ? `${out} ${x}` : x; }
  return out;
}
/** The small model sometimes switches language (Portuguese, Spanish, English) on a French book. */
export function wrongLanguage(t, lang = "fr") {
  const w = ` ${fold(t)} `;
  if (lang !== "fr") return false;
  const fr = (w.match(/ (le|la|les|et|est|une|des|du|que|qui|il|elle|dans|pour|pas) /g) || []).length;
  const other = (w.match(/ (os|com|nao|uma|para|em|dos|das|the|and|el|los|con|una) /g) || []).length + (/[ãõ]/.test(t) ? 3 : 0);
  return other >= 2 && other >= fr / 2;
}
export const GEN_ONE = { temperature: 0.1, top_p: 0.9, frequency_penalty: 0.2, presence_penalty: 0, repetition_penalty: 1.1, max_tokens: 60 };
export function oneLineMessages({ text, lang = "fr", strict = false }) {
  const P = {
    fr: { sys: "Tu résumes en français simple. Tu n'inventes rien.", ask: `Texte :\n${text}\n\nDis en une seule phrase simple ce qui se passe.${strict ? " Utilise seulement les faits du texte. Aucun nombre, aucune date." : ""}` },
    en: { sys: "You summarise in simple English. You invent nothing.", ask: `Text:\n${text}\n\nSay in one simple sentence what happens.${strict ? " Use only facts from the text. No numbers or dates." : ""}` },
    de: { sys: "Du fasst in einfachem Deutsch zusammen. Du erfindest nichts.", ask: `Text:\n${text}\n\nSag in einem einfachen Satz, was passiert.${strict ? " Nur Fakten aus dem Text. Keine Zahlen oder Daten." : ""}` },
  }[lang] || { sys: "", ask: "" };
  return [{ role: "system", content: P.sys }, { role: "user", content: P.ask }];
}
export const GEN_BRIEF = { temperature: 0.2, top_p: 0.9, frequency_penalty: 0.3, presence_penalty: 0, repetition_penalty: 1.1, max_tokens: 150 };
export function briefMessages({ start, key, end, title = "", lang = "fr", strict = false }) {
  const P = {
    fr: { sys: "Tu résumes des histoires en français simple. Tu n'inventes rien.", ask: `Histoire « ${title} ».\nDébut : ${start}\nMoment clé : ${key}\nFin : ${end}\n\n${strict ? "Écris 3 phrases simples avec seulement ces faits : une pour le début, une pour le moment clé, une pour la fin. N'ajoute aucun nombre, aucune date, aucun nom." : "Résume cette histoire en 3 phrases simples : le début, le moment clé, la fin."}` },
    en: { sys: "You summarise stories in simple English. You invent nothing.", ask: `Story “${title}”.\nBeginning: ${start}\nKey moment: ${key}\nEnding: ${end}\n\n${strict ? "Write 3 simple sentences using only these facts: the beginning, the key moment, the ending. Add no numbers, dates or names." : "Summarise this story in 3 simple sentences: the beginning, the key moment, the ending."}` },
    de: { sys: "Du fasst Geschichten in einfachem Deutsch zusammen. Du erfindest nichts.", ask: `Geschichte „${title}“.\nAnfang: ${start}\nWendepunkt: ${key}\nEnde: ${end}\n\n${strict ? "Schreib 3 einfache Sätze nur mit diesen Fakten: Anfang, Wendepunkt, Ende. Keine Zahlen, Daten oder Namen hinzufügen." : "Fasse diese Geschichte in 3 einfachen Sätzen zusammen: Anfang, Wendepunkt, Ende."}` },
  }[lang] || { sys: "", ask: "" };
  return [{ role: "system", content: P.sys }, { role: "user", content: P.ask }];
}
/**
 * The book summary pipeline (v0.7.0): code picks the characters and the key sentences of 4–8 scenes in reading order;
 * the AI writes 1–2 sentences per scene (one tiny task each), then 3 sentences "En bref". The structure (Personnages,
 * Début / Développement / Tournant / Fin) is built by the app, so a small model can't drop the twist or echo a rubric.
 * ≈ 9 AI calls for a 25-page story. Every prompt fits promptBudget.
 */
export async function summarizeBeats({ text, title = "", lang = "fr", promptBudget = 900, gen, onProgress = () => {}, cache = [], brief: cachedBrief = "", onPartial = () => {} }) {
  let raw = String(text).replace(/^\s+/, "");
  const firstLine = raw.split("\n")[0];
  if (title && (titleSim(firstLine, title) >= 0.8 || fold(firstLine).startsWith(fold(title)))) raw = raw.slice(fold(firstLine) === fold(title) ? firstLine.length : title.length).replace(/^\s+/, ""); // the story's own title line (accents may differ: "maître" / "maitre")
  const body = cleanStoryText(raw);
  const names = storyNames(body, 5);
  // small excerpts on purpose: a few key sentences are what a 0.5B model can rewrite faithfully (and it is fast)
  const per = Math.min(800, Math.max(450, Math.floor((promptBudget - 140) * 2.2) - 80));
  const big = Math.min(1300, Math.max(600, Math.floor((promptBudget - 160) * 2.2) - 120)); // the revelation and the end, word for word
  const beats = keyBeats(body, { charsPerScene: per, names, lang, maxSentences: 6, endChars: big, revealChars: big });
  const outs = cache.slice(0, beats.length);
  const fresh = beats.length - outs.length;
  let calls = 0;
  const ask = async (msgs, g) => { calls++; return gen(msgs, g); };
  for (let i = outs.length; i < beats.length; i++) {
    onProgress({ step: "part", i: i + 1, n: beats.length });
    const b = beats[i];
    const n = b.kind === "scene" ? 2 : b.text.split("\n").length;
    const g = b.kind === "scene" ? GEN_BEAT : { ...GEN_BEAT, max_tokens: 130 };
    // a close copy of the key sentences is fine (it is faithful); broken, wrong-language or invented numbers are retried
    const bad = (o) => !o || !partialOk(o).ok || wrongLanguage(o, lang) || unknownNumbers(o, b.text).length > 0;
    let o = cleanBeat(await ask(beatMessages({ excerpt: b.text, lang, sentences: n }), g), n);
    if (bad(o)) o = cleanBeat(await ask(beatMessages({ excerpt: b.text, lang, sentences: n, strict: true }), { ...g, temperature: 0.3, repetition_penalty: 1.15 }), n);
    if (bad(o)) o = cleanBeat(b.text.split("\n").slice(b.kind === "end" ? -3 : 0, b.kind === "end" ? undefined : 2).join(" "), n); // still bad: the book's own key sentences
    outs.push(o);
    onPartial(outs.slice());
  }
  onProgress({ step: "final" });
  let brief = cachedBrief && !fresh ? cachedBrief : "";
  if (!brief) {
    // three one-sentence tasks (the small model mixes facts up when it merges parts): the start, the revelation, the end
    const ki = beats.map((b, i) => (b.kind === "reveal" ? i : -1)).filter((i) => i >= 0);
    const ei = beats.map((b, i) => (b.kind === "end" ? i : -1)).filter((i) => i >= 0);
    const parts = [[0], ki.length ? ki : [Math.max(0, beats.length - 2)], ei.length ? ei : [beats.length - 1]].map((ix) => ix.map((i) => outs[i]).filter(Boolean).join(" "));
    const lines = [];
    for (const p of parts) {
      if (!p) continue;
      const own = p.split(/(?<=[.!?])\s+/)[0];
      const bad = (t) => !t || t.length < 15 || unknownNumbers(t, body).length > 0 || unknownNames(t, body).length > 0 || wrongLanguage(t, lang);
      let t = cleanBeat(await ask(oneLineMessages({ text: p, lang }), GEN_ONE), 1);
      if (bad(t)) t = cleanBeat(await ask(oneLineMessages({ text: p, lang, strict: true }), { ...GEN_ONE, temperature: 0 }), 1);
      lines.push(bad(t) ? own : t); // never absurd: the step's own first sentence
    }
    brief = lines.join(" ");
  }
  return { final: assembleSummary({ names, beats, outs, brief, lang }), brief, outs, beats, names, calls };
}
const cleanBrief = (t) => String(t || "").replace(/\*{0,2}\s*(?:Début|Moment clé|Fin|Beginning|Key moment|Ending|Anfang|Wendepunkt|Ende)\s*:\s*\*{0,2}\s*/g, "").split(/\n+/).map((l) => l.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, "").trim()).filter(Boolean).join(" ").replace(/(^|\s)-\s+/g, "$1").replace(/^\s*(?:\*\*)?(?:en bref|résumé|summary)\s*:?\s*(?:\*\*)?\s*/i, "").split(/(?<=[.!?])\s+/).slice(0, 4).join(" ").trim();
export function assembleSummary({ names, beats, outs, brief, lang = "fr" }) {
  const H = { fr: ["En bref", "Personnages", "L'histoire, étape par étape"], en: ["In short", "Characters", "The story, step by step"], de: ["Kurz gesagt", "Figuren", "Die Geschichte, Schritt für Schritt"] }[lang] || ["En bref", "Personnages", "L'histoire, étape par étape"];
  const parts = [];
  if (brief) parts.push(`**${H[0]}** — ${brief}`);
  if (names.length) parts.push(`**${H[1]}** : ${names.map((x) => x.name).join(", ")}`);
  const rows = [];
  let last = "";
  const seen = new Set();
  beats.forEach((b, i) => { if (!outs[i] || seen.has(fold(outs[i]))) return; seen.add(fold(outs[i])); if (b.label !== last) { rows.push(`\n*${b.label}*`); last = b.label; } rows.push(`- ${outs[i]}`); });
  parts.push(`**${H[2]}**${rows.join("\n")}`);
  return parts.join("\n\n");
}
