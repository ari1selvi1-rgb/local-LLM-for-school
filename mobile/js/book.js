// Book import (v0.5): chapters, accurate extractive summaries, characters/places/key terms, questions about the book.
// Everything is deterministic and works only from the PDF's own text — nothing is invented. Pure functions (tested in Node);
// the PDF reading itself takes pdf.js as an argument, like importers.js.

// ---------- reading a PDF page by page ----------
const lineY = (it) => Math.round(it.transform[5] / 2);

/** Group pdf.js text items into lines [{t, size}] (top to bottom, left to right). */
export function itemsToLines(items) {
  const rows = new Map();
  for (const it of items) {
    if (typeof it.str !== "string" || !it.str.trim() && !it.str) continue;
    const y = lineY(it);
    let key = y;
    for (const k of [y, y + 1, y - 1]) if (rows.has(k)) { key = k; break; }
    if (!rows.has(key)) rows.set(key, []);
    rows.get(key).push(it);
  }
  const lines = [];
  for (const [, row] of [...rows].sort((a, b) => b[0] - a[0])) {
    row.sort((a, b) => a.transform[4] - b.transform[4]);
    let t = "";
    let size = 0;
    let prevEnd = null;
    for (const it of row) {
      const sz = Math.abs(it.height || it.transform[3] || 0);
      if (it.str.trim()) size = Math.max(size, sz);
      if (prevEnd !== null && it.transform[4] - prevEnd > sz * 0.15 && !t.endsWith(" ") && !it.str.startsWith(" ")) t += " ";
      t += it.str;
      prevEnd = it.transform[4] + (it.width || 0);
    }
    t = t.replace(/\s+/g, " ").trim();
    if (t) lines.push({ t, size });
  }
  return lines;
}

/** Outline → [{title, page, level}] (pages are 1-based). */
export async function readOutline(doc) {
  let outline = null;
  try { outline = await doc.getOutline(); } catch { return []; }
  if (!outline?.length) return [];
  const out = [];
  const resolve = async (dest) => {
    try {
      const d = typeof dest === "string" ? await doc.getDestination(dest) : dest;
      if (!Array.isArray(d) || !d.length) return null;
      const ref = d[0];
      if (typeof ref === "number") return ref + 1;
      return (await doc.getPageIndex(ref)) + 1;
    } catch { return null; }
  };
  const walk = async (items, level) => {
    for (const it of items) {
      const page = it.dest ? await resolve(it.dest) : null;
      if (page && it.title?.trim()) out.push({ title: it.title.replace(/\s+/g, " ").trim(), page, level });
      if (it.items?.length) await walk(it.items, level + 1);
    }
  };
  await walk(outline, 0);
  return out;
}

/**
 * Read a PDF: {pages:[{page, text, lines:[{t,size}]}], outline, numPages, scanned}.
 * opts.ocrPage(pdfPage) → text, used for pages without a text layer (browser only). opts.onProgress(i, n). opts.shouldStop().
 * opts.onPage(pageRecord) is called as soon as a page is read, so the caller can store it and keep memory low.
 */
export async function readBookPdf(pdfjsLib, arrayBuffer, opts = {}) {
  let doc;
  try {
    doc = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer), isEvalSupported: false, useSystemFonts: true }).promise;
  } catch (e) {
    if (e?.name === "PasswordException") throw new Error("This PDF is password-protected.");
    throw new Error(`Could not read this PDF (${e.message || e})`);
  }
  const n = doc.numPages;
  const outline = await readOutline(doc);
  // scanned? sample up to 8 pages spread over the book
  const sample = [...new Set([1, 2, 3, Math.ceil(n * 0.25), Math.ceil(n * 0.5), Math.ceil(n * 0.75), n - 1, n].filter((p) => p >= 1 && p <= n))];
  let chars = 0;
  for (const p of sample) {
    const pg = await doc.getPage(p);
    const tc = await pg.getTextContent();
    chars += tc.items.reduce((a, it) => a + (it.str?.trim().length || 0), 0);
    pg.cleanup?.();
  }
  const scanned = chars / sample.length < 25;
  await opts.onScan?.({ scanned, numPages: n });
  const pages = [];
  for (let i = 1; i <= n; i++) {
    if (opts.shouldStop?.()) break;
    const pg = await doc.getPage(i);
    let lines = itemsToLines((await pg.getTextContent()).items);
    if (scanned && opts.ocrPage && lines.map((l) => l.t).join("").length < 15) {
      const text = await opts.ocrPage(pg);
      lines = String(text || "").split("\n").map((t) => ({ t: t.replace(/\s+/g, " ").trim(), size: 0 })).filter((l) => l.t);
    }
    pg.cleanup?.();
    const rec = { page: i, text: lines.map((l) => l.t).join("\n"), lines };
    pages.push(rec);
    opts.onPage?.(rec);
    opts.onProgress?.(i, n);
  }
  await doc.destroy?.();
  return { pages, outline, numPages: n, scanned };
}

// ---------- chapter detection ----------
const ROMAN = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };
export function romanToInt(s) {
  s = String(s).toLowerCase();
  if (!/^[ivxlcdm]+$/.test(s)) return null;
  let t = 0;
  for (let i = 0; i < s.length; i++) { const v = ROMAN[s[i]], nx = ROMAN[s[i + 1]] || 0; t += v < nx ? -v : v; }
  return t > 0 && t < 400 ? t : null;
}
const WORD_NUM = {
  premier: 1, premiere: 1, first: 1, erstes: 1, erster: 1, erste: 1, primo: 1, prima: 1, primero: 1, un: 1, one: 1, eins: 1,
  deuxieme: 2, second: 2, two: 2, zwei: 2, troisieme: 3, three: 3, drei: 3, quatrieme: 4, four: 4, vier: 4, cinquieme: 5, five: 5, funf: 5,
  six: 6, sechs: 6, sept: 7, seven: 7, sieben: 7, huit: 8, eight: 8, acht: 8, neuf: 9, nine: 9, neun: 9, dix: 10, ten: 10, zehn: 10,
};
const foldLine = (s) => String(s).toLowerCase().replace(/ß/g, "ss").normalize("NFKD").replace(/\p{M}/gu, "").replace(/[’'`]/g, "'");
const DE_ORD = { erst: 1, zweit: 2, dritt: 3, viert: 4, funft: 5, fuenft: 5, sechst: 6, siebt: 7, siebent: 7, acht: 8, neunt: 9, zehnt: 10, elft: 11, zwolft: 12, zwoelft: 12,
  dreizehnt: 13, vierzehnt: 14, funfzehnt: 15, fuenfzehnt: 15, sechzehnt: 16, siebzehnt: 17, achtzehnt: 18, neunzehnt: 19, zwanzigst: 20, dreissigst: 30, vierzigst: 40, funfzigst: 50 };
const DE_UNIT = { ein: 1, zwei: 2, drei: 3, vier: 4, funf: 5, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 };
export function germanOrdinal(word) {
  const w = foldLine(word).replace(/(es|er|en|em|e)$/, "");
  if (DE_ORD[w]) return DE_ORD[w];
  const m = w.match(/^(ein|zwei|drei|vier|funf|fuenf|sechs|sieben|acht|neun)und(zwanzigst|dreissigst|vierzigst|funfzigst)$/);
  return m ? DE_UNIT[m[1]] + DE_ORD[m[2]] : null;
}
const numOf = (tok) => {
  const t = foldLine(tok).replace(/[.:]$/, "");
  if (/^\d{1,3}$/.test(t)) return parseInt(t, 10);
  if (WORD_NUM[t] != null) return WORD_NUM[t];
  return romanToInt(t) ?? germanOrdinal(t);
};

const CH_WORDS = "chapitre|chapter|kapitel|capitolo|capitulo|cap\\.?";
const PART_WORDS = "partie|part|livre|book|buch|teil|parte|acte|act|section";
const RE_CHAPTER = new RegExp(`^(${CH_WORDS})\\s+([ivxlcdm]{1,8}|\\d{1,3}|[a-zéèêë]{3,12})\\b[\\s.:—–-]*(.*)$`, "i");
const RE_ORD_CHAPTER = /^([\p{L}]{3,30})\s+(kapitel|chapitre|chapter|capitolo)\b[\s.:—–-]*(.*)$/iu;
const RE_PART = new RegExp(`^(${PART_WORDS})\\s+([ivxlcdm]{1,8}|\\d{1,3}|[a-zéèêë]{3,12})\\b[\\s.:—–-]*(.*)$`, "i");
const RE_ROMAN_ALONE = /^([IVXLCDM]{1,8})[.)]?$/;
const RE_ROMAN_TITLE = /^([IVXLCDM]{1,8})[.)]\s+(\S.{2,70})$/;
const RE_NUM_TITLE = /^(\d{1,3})[.)]?\s+(\p{Lu}[^.!?]{2,70})$/u;
const SPECIAL = /^(prologue|epilogue|épilogue|preface|préface|introduction|conclusion|avant-propos|avertissement|vorwort|nachwort|einleitung|prolog|epilog|foreword|afterword)\b[\s.:—–-]*(.*)$/i;
const FRONT_MATTER = /^(table|sommaire|contents|inhalt|inhaltsverzeichnis|copyright|license|licence|project gutenberg|index|bibliograph|notes?$|colophon|couverture|cover|title page|page de titre)/i;

function cleanTitle(s) {
  return String(s).replace(/\s*\[\d+\]\s*$/, "").replace(/\s+\d{1,4}$/, "").replace(/[.\s]+$/, "").trim();
}
const isHeadingLike = (t) => t.length > 0 && t.length <= 70 && !/[.]$/.test(t) && !/^[a-zé]/.test(t) && t.split(/\s+/).length <= 10;

/** Candidate headings of every family, in reading order. */
function candidates(pages) {
  const sizes = pages.flatMap((p) => (p.lines || []).map((l) => l.size).filter((s) => s > 0)).sort((a, b) => a - b);
  const body = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 0;
  const out = [];
  for (const pg of pages) {
    const lines = pg.lines?.length ? pg.lines : pg.text.split("\n").map((t) => ({ t, size: 0 }));
    lines.forEach((ln, li) => {
      const t = ln.t.trim();
      if (!t || t.length > 90) return;
      const next = lines[li + 1]?.t.trim() || "";
      let m;
      const push = (family, num, title, extra = {}) => out.push({ family, num, title, page: pg.page, line: li, size: ln.size, rawLine: t, ...extra });
      if ((m = t.match(RE_CHAPTER)) && numOf(m[2]) != null) {
        let title = cleanTitle(m[3]);
        const nextT = cleanTitle(next);
        const caps = nextT && nextT === nextT.toUpperCase() && /\p{L}/u.test(nextT) && nextT.length < 60 && !RE_CHAPTER.test(next);
        const sub = !title && next && !RE_CHAPTER.test(next) && (caps || isHeadingLike(nextT)) ? (caps ? nextT.charAt(0) + nextT.slice(1).toLowerCase() : nextT) : "";
        const consumed = !!sub;
        push("chapter", numOf(m[2]), `${m[1].replace(/\.$/, "")[0].toUpperCase()}${m[1].replace(/\.$/, "").slice(1).toLowerCase()} ${m[2].toUpperCase() === m[2] ? m[2] : m[2]}${title ? ` — ${title}` : sub ? ` — ${sub}` : ""}`, { toc: /\.{3,}\s*\d+$|\s\d{1,4}$/.test(t), consumedNext: consumed });
      } else if ((m = t.match(RE_ORD_CHAPTER)) && numOf(m[1]) != null && !/^(le|la|les|ce|ce|du|des|the|this|next|last|dernier|nach|im|ein|das)$/i.test(m[1])) {
        const title = cleanTitle(m[3]);
        const nextT = cleanTitle(next);
        const sub = !title && next && next.length <= 45 && next.split(/\s+/).length <= 6 && /^\p{Lu}/u.test(next) && !RE_ORD_CHAPTER.test(next) && !/[.!?,;]$/.test(next) ? nextT : "";
        push("chapter", numOf(m[1]), `${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2][0].toUpperCase()}${m[2].slice(1).toLowerCase()}${title ? ` — ${title}` : sub ? ` — ${sub}` : ""}`, { toc: /\.{3,}\s*\d+$|\s\d{1,4}$/.test(t) });
      } else if ((m = t.match(RE_ORD_CHAPTER)) && numOf(m[1]) == null && /^[\p{L}]+(stes|tes|ster|ter)$/iu.test(m[1]) && /^(kapitel)$/i.test(m[2]) && t.length < 40) {
        push("chapter", NaN, `${m[1][0].toUpperCase()}${m[1].slice(1)} Kapitel${cleanTitle(m[3]) ? ` — ${cleanTitle(m[3])}` : ""}`, { fuzzy: true });
      } else if ((m = t.match(RE_PART)) && numOf(m[2]) != null) {
        push("part", numOf(m[2]), `${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()} ${m[2]}${cleanTitle(m[3]) ? ` — ${cleanTitle(m[3])}` : ""}`);
      } else if ((m = t.match(RE_ROMAN_ALONE)) && romanToInt(m[1]) != null && t === t.toUpperCase() && !(body && ln.size > 0 && ln.size < body * 0.95)) {
        const sub = isHeadingLike(next) && !RE_ROMAN_ALONE.test(next) && next === next.toUpperCase() ? cleanTitle(next) : "";
        const sub2 = sub || (next.length <= 80 && /^\p{Lu}/u.test(next) && !RE_ROMAN_ALONE.test(next) && li <= 3 && /\p{L}{3,}/u.test(next) ? cleanTitle(next) : "");
        push("roman", romanToInt(m[1]), `${m[1]}${sub2 ? ` — ${sub2}` : ""}`);
      } else if ((m = t.match(RE_ROMAN_TITLE)) && romanToInt(m[1]) != null) {
        push("roman", romanToInt(m[1]), `${m[1]}. ${cleanTitle(m[2])}`, { toc: /\.{3,}\s*\d+$|\s\d{1,4}$/.test(t) });
      } else if ((m = t.match(RE_NUM_TITLE)) && !/\d{4}/.test(t)) {
        push("numbered", parseInt(m[1], 10), `${m[1]}. ${cleanTitle(m[2])}`, { toc: /\.{3,}\s*\d+$/.test(t) });
      } else if ((m = t.match(SPECIAL))) {
        push("special", 0, `${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()}${cleanTitle(m[2]) ? ` — ${cleanTitle(m[2])}` : ""}`);
      }
      if (body && ln.size >= body * 1.3 && t.length >= 3 && t.length <= 80 && !/^\d+$/.test(t) && !/[.!?,;]$/.test(t)) {
        push("font", 0, cleanTitle(t), { big: ln.size / body });
      }
    });
  }
  return out;
}

/** Longest chain of numbers 1,2,3,… (a restart at 1 is allowed, for books whose parts restart the numbering). */
/** Longest increasing run of heading numbers, gaps allowed (scans with damaged headings: some chapters are not recognised). */
function increasingChain(list) {
  const n = list.length;
  if (!n) return [];
  const len = new Array(n).fill(1), prev = new Array(n).fill(-1);
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
    if (list[j].num < list[i].num && list[i].num - list[j].num <= 8 && len[j] + 1 > len[i]) { len[i] = len[j] + 1; prev[i] = j; }
  }
  let bi = 0;
  for (let i = 1; i < n; i++) if (len[i] > len[bi]) bi = i;
  const out = [];
  for (let i = bi; i >= 0; i = prev[i]) out.unshift(list[i]);
  return out;
}
/** A damaged ordinal ("Einunddreißgstes Kapitel") that sits exactly where one number is missing from the chain. */
function fillFuzzy(chain, all) {
  const out = [];
  for (let i = 0; i < chain.length; i++) {
    out.push(chain[i]);
    const nx = chain[i + 1];
    if (nx && nx.num === chain[i].num + 2) {
      const fz = all.find((c) => c.fuzzy && (c.page > chain[i].page || (c.page === chain[i].page && c.line > chain[i].line)) && (c.page < nx.page || (c.page === nx.page && c.line < nx.line)));
      if (fz) out.push({ ...fz, num: chain[i].num + 1 });
    }
  }
  return out;
}
function bestChain(list) {
  // greedy by document order with lookahead is enough: take items whose num continues the sequence
  const out = [];
  let expected = 1;
  let lastNum = 0;
  for (const c of list) {
    if (c.num === lastNum && out.length) continue; // running header repeating the same heading
    if (c.num === expected || (c.num === 1 && out.length >= 2)) { out.push(c); lastNum = c.num; expected = c.num + 1; }
    else if (c.num === expected + 1 && out.length >= 2) { out.push(c); lastNum = c.num; expected = c.num + 1; } // one number missed (skipped / damaged heading)
  }
  return out;
}

/**
 * Detect chapters. Order: PDF outline (bookmarks) → heading patterns with a consistent numbering → big-font lines.
 * Returns { method: "outline"|"pattern"|"font"|"none", chapters: [{title, page, line}] , note }.
 */
export function detectChapters(pages, outline = []) {
  const nPages = pages.length;
  // 1. outline
  if (outline.length) {
    const junk = /gutenberg|licen[sc]e|^by\s|^the end$|^fin$|^contents$|^copyright|^table\b|^sommaire|^inhalt/i;
    const clean = outline.filter((o) => !junk.test(o.title) && !FRONT_MATTER.test(o.title));
    const levels = [...new Set(clean.map((o) => o.level))].sort((a, b) => a - b);
    const chapterLike = (o) => RE_CHAPTER.test(o.title.replace(/\.(?=\p{L})/gu, ". ")) || RE_ORD_CHAPTER.test(o.title) || RE_PART.test(o.title) || /^[IVXLCDM]{1,8}[.)]?(\s|$)/.test(o.title) || /^\d{1,3}[.)]?\s+\p{L}/u.test(o.title);
    let pick = null;
    for (const lv of levels) {
      const items = clean.filter((o) => o.level === lv);
      const like = items.filter(chapterLike);
      if (like.length >= 3) { pick = like; break; }
      if (items.length >= 3) { pick = items; break; }
    }
    if (pick) {
      const chapters = pick.map((o) => ({ title: o.title.replace(/\.(?=\p{L})/gu, " — ").replace(/\s+—\s+/, " — ").replace(/^(chapter|chapitre|kapitel)\b/i, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()), page: o.page, line: 0 })).sort((a, b) => a.page - b.page);
      for (const c of chapters) {
        const pg = pages.find((p) => p.page === c.page);
        if (!pg) continue;
        const key = foldLine(c.title.split(" — ").pop()).replace(/[^a-z0-9' ]+/g, "").trim().slice(0, 18);
        const lines = pg.text.split("\n");
        const li = key.length >= 4 ? lines.findIndex((l) => foldLine(l).replace(/[^a-z0-9' ]+/g, "").includes(key)) : -1;
        if (li >= 0) c.line = li;
      }
      return { method: "outline", chapters: dedupeStarts(chapters) };
    }
  }
  // 2. heading patterns
  const cand = candidates(pages);
  const tocPages = new Set();
  const perPage = new Map();
  for (const c of cand.filter((x) => x.family !== "font" && x.family !== "special")) perPage.set(`${c.page}|${c.family}`, (perPage.get(`${c.page}|${c.family}`) || 0) + 1);
  for (const [k, n] of perPage) if (n >= 5) tocPages.add(+k.split("|")[0]);
  const families = {};
  const gappedFam = {};
  for (const fam of ["chapter", "roman", "numbered", "part"]) {
    const fuzzyAll = cand.filter((c) => c.family === fam && c.fuzzy);
    let list = cand.filter((c) => c.family === fam && !c.fuzzy);
    if (fam === "numbered") { // "34 CANDIDE": page number + running title, repeated on many pages — not chapters
      const cnt = new Map();
      for (const c of list) { const k = foldLine(c.title.replace(/^\d+\.?\s*/, "")); cnt.set(k, (cnt.get(k) || 0) + 1); }
      list = list.filter((c) => cnt.get(foldLine(c.title.replace(/^\d+\.?\s*/, ""))) < Math.max(3, list.length * 0.1));
    }
    const noToc = list.filter((c) => !tocPages.has(c.page) && !c.toc);
    const chain = fillFuzzy(bestChain(noToc), fuzzyAll);
    const chainWithToc = fillFuzzy(bestChain(list), fuzzyAll);
    families[fam] = chain.length >= 3 || !chainWithToc.length ? chain : chainWithToc;
    if (fam === "chapter" || fam === "roman") {
      const gapped = increasingChain(noToc);
      if (gapped.length >= 4 && gapped.length > families[fam].length) { families[fam] = gapped; gappedFam[fam] = true; }
    }
  }
  // a numbered heading ("1 Introduction") or lone roman numeral needs more evidence than "Chapitre N"
  const order = ["chapter", "roman", "numbered", "part"];
  let best = null;
  for (const fam of order) {
    const need = fam === "chapter" || fam === "part" ? 2 : 4;
    const ch = families[fam];
    if (ch.length >= need && (!best || ch.length > families[best].length * (best === "part" ? 1 : 1.0) || (best === "part" && fam !== "part" && ch.length >= 2))) best = fam;
  }
  if (best === "part" && families.chapter.length >= 2) best = "chapter";
  if (best) {
    let chapters = families[best].map((c) => ({ title: c.title, page: c.page, line: c.line }));
    // The text before the first chapter (title page, preface) is not a chapter. A "Préface/Introduction" right before is kept.
    const first = chapters[0];
    const consumedAt = new Set(cand.filter((c) => c.consumedNext).map((c) => `${c.page}|${c.line + 1}`));
    const specials = cand.filter((c) => c.family === "special" && !consumedAt.has(`${c.page}|${c.line}`) && (c.page < first.page || (c.page === first.page && c.line < first.line)) && !tocPages.has(c.page) && c.page <= first.page && !FRONT_MATTER.test(c.title));
    const pre = specials.length ? [{ title: specials[specials.length - 1].title, page: specials[specials.length - 1].page, line: specials[specials.length - 1].line }] : [];
    const post = cand.filter((c) => c.family === "special" && !consumedAt.has(`${c.page}|${c.line}`) && /conclusion|epilog|épilog|afterword|nachwort/i.test(c.title) && (c.page > chapters[chapters.length - 1].page || (c.page === chapters[chapters.length - 1].page && c.line > chapters[chapters.length - 1].line)) && !tocPages.has(c.page))
      .slice(0, 1).map((c) => ({ title: c.title, page: c.page, line: c.line }));
    chapters = [...pre, ...chapters, ...post];
    const res = { method: "pattern", family: best, chapters: dedupeStarts(chapters) };
    const nums = families[best].map((c) => c.num);
    const maxN = Math.max(...nums);
    const missing = [];
    if (maxN <= 200) for (let k = 1; k <= maxN; k++) if (!nums.includes(k)) missing.push(k);
    if (missing.length && best !== "part") res.missing = missing;
    if (missing.length && !res.note && best !== "part") res.note = `Chapter number(s) ${missing.slice(0, 12).join(", ")} not found automatically (heading damaged or missing). Add them with “Mark a chapter start” if needed.`;
    if (gappedFam[best] && missing.length) res.note = `Some headings are damaged in this scan: ${missing.length} chapter(s) were not recognised (${missing.slice(0, 12).join(", ")}${missing.length > 12 ? "…" : ""}). Add them with “Mark a chapter start”.`;
    return res;
  }
  // 3. big-font lines (only when several of them look like one family of headings)
  const fonts = cand.filter((c) => c.family === "font" && !tocPages.has(c.page) && (c.title.match(/\p{L}/gu) || []).length / Math.max(c.title.length, 1) >= 0.8 && /\p{L}{3,}/u.test(c.title));
  if (fonts.length >= 3 && fonts.length <= Math.max(60, nPages)) {
    const top = fonts.filter((c) => c.big >= 1.3);
    // headings of a book are rare: reject if nearly every page has one (running headers)
    const pagesWith = new Set(top.map((c) => c.page)).size;
    if (top.length >= 3 && pagesWith <= nPages * 0.45) {
      const seen = new Set();
      const chapters = top.filter((c) => { const k = foldLine(c.title); if (seen.has(k)) return false; seen.add(k); return true; }).map((c) => ({ title: c.title, page: c.page, line: c.line }));
      if (chapters.length >= 3) return { method: "font", chapters: dedupeStarts(chapters) };
    }
  }
  return { method: "none", chapters: [], note: "No chapter headings found automatically." };
}

function dedupeStarts(chs) {
  const out = [];
  for (const c of chs) {
    const prev = out[out.length - 1];
    if (prev && prev.page === c.page && prev.line === c.line) continue;
    out.push({ ...c });
  }
  return out.map((c, i) => ({ ...c, id: i + 1 }));
}

/** Manual editing: add a chapter start (page + optional text on the page), rename, remove, split every N pages. */
export function addChapterStart(chapters, pages, { page, title = "", contains = "" }) {
  const pg = pages.find((p) => p.page === page);
  if (!pg) return chapters;
  let line = 0;
  if (contains) { const k = foldLine(contains); const li = pg.text.split("\n").findIndex((l) => foldLine(l).includes(k)); if (li >= 0) line = li; }
  const t = title.trim() || (pg.text.split("\n").slice(line).find((l) => l.trim())?.trim().slice(0, 60)) || `Page ${page}`;
  const next = [...chapters.filter((c) => !(c.page === page && c.line === line)), { title: t, page, line, manual: true }]
    .sort((a, b) => a.page - b.page || a.line - b.line);
  return next.map((c, i) => ({ ...c, id: i + 1 }));
}
export const removeChapter = (chapters, id) => chapters.filter((c) => c.id !== id).map((c, i) => ({ ...c, id: i + 1 }));
export function splitEvery(pages, n) {
  const out = [];
  for (let i = 0; i < pages.length; i += n) out.push({ title: `Pages ${pages[i].page}–${pages[Math.min(i + n, pages.length) - 1].page}`, page: pages[i].page, line: 0, manual: true });
  return out.map((c, i) => ({ ...c, id: i + 1 }));
}

/** The text of chapter i (0-based): [{page, text}] in order. getPageText(page) → string (pages may come from IndexedDB). */
export function chapterRange(chapters, i, lastPage) {
  const c = chapters[i], nx = chapters[i + 1];
  return { page: c.page, line: c.line, endPage: nx ? nx.page : lastPage, endLine: nx ? nx.line : Infinity, lastIsExclusive: !!nx };
}
export function chapterPages(chapters, i, pagesByNum, lastPage) {
  const r = chapterRange(chapters, i, lastPage);
  const out = [];
  for (let p = r.page; p <= r.endPage; p++) {
    let lines = (pagesByNum(p) || "").split("\n");
    if (p === r.endPage && r.lastIsExclusive) lines = lines.slice(0, r.endLine);
    if (p === r.page) lines = lines.slice(r.line);
    if (lines.length) out.push({ page: p, text: lines.join("\n") });
  }
  return out;
}

// ---------- language, sentences ----------
const STOPS = {
  fr: "le la les un une des du de d l et en à au aux a ce cet cette ces se sa son ses leur leurs qui que quoi dont où ne pas plus par pour sur sous dans avec sans mais ou donc or ni car il elle ils elles on nous vous je tu me te lui y est sont était étaient fut être avoir avait avaient eu été fait faire dit comme si très tout tous toute toutes même aussi bien ainsi puis alors encore déjà jamais rien cela ça là ici cet entre vers chez après avant depuis pendant lorsque quand parce".split(/\s+/),
  en: "the a an and or but of to in on at by for with from as is are was were be been being have has had do does did not no it its he she they them his her their we you i me my our your this that these those there here who whom which what when where why how all any some more most very so than then too also just into out up down over under again about after before while because if would could should will shall can may might must said say says".split(/\s+/),
  de: "der die das den dem des ein eine einen einem einer eines und oder aber von zu in im an auf aus bei mit nach für über unter vor durch gegen um ohne als wie wenn dass weil ist sind war waren sein hat haben hatte hatten wird werden wurde wurden nicht kein keine es er sie wir ihr ich du sich auch noch schon nur sehr dann denn doch so da hier dort mehr alle man was wer wo wann warum".split(/\s+/),
};
const STOPSET = Object.fromEntries(Object.entries(STOPS).map(([k, v]) => [k, new Set(v)]));
const ALLSTOP = new Set(Object.values(STOPS).flat());
export function detectBookLang(text) {
  const words = foldWords(text.slice(0, 30000));
  const score = { fr: 0, en: 0, de: 0 };
  for (const w of words) for (const l of Object.keys(STOPS)) if (STOPSET[l].has(w)) score[l] += 1;
  return Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];
}
function foldWords(text) { return (String(text).toLowerCase().match(/[\p{L}][\p{L}'’-]*/gu) || []).map((w) => w.replace(/’/g, "'")); }
const ABBR = /\b(M|Mme|Mmes|Mlle|MM|Dr|Dre|Pr|St|Ste|Mgr|Mr|Mrs|Ms|Messrs|Sr|Jr|vs|etc|cf|ex|p|pp|chap|fig|no|n°|Hr|Fr|Prof)\.$/;

/** Join wrapped lines into running text and cut it into sentences with their pages. */
export function sentencesOf(pagesList) {
  const out = [];
  let buf = "";
  let startPage = null;
  const flush = (page) => {
    const parts = buf.split(/(?<=[.!?…»”"])\s+(?=[«"“”'‘—–\-]?\s?[\p{Lu}\d])/u);
    let acc = "";
    for (const part of parts) {
      acc = acc ? `${acc} ${part}` : part;
      if (ABBR.test(acc.trim()) || /\b\p{Lu}\.$/u.test(acc.trim())) continue; // "M." / "J." initials: not the end of a sentence
      out.push({ text: acc.trim(), page: startPage ?? page });
      acc = "";
    }
    if (acc) out.push({ text: acc.trim(), page: startPage ?? page });
    buf = "";
    startPage = null;
  };
  for (const { page, text } of pagesList) {
    for (let line of text.split("\n")) {
      line = line.trim();
      if (!line) continue;
      if (/^\d{1,4}$/.test(line) || /^[ivxlc]{1,6}$/i.test(line) && line.length < 6 && !/[a-z]{2,}/.test(line.replace(/[ivxlc]/gi, ""))) continue; // page numbers
      if (startPage === null) startPage = page;
      if (buf.endsWith("-") && /^[a-zàâäçéèêëîïôöùûüÿœ]/.test(line)) buf = buf.slice(0, -1) + line; // hyphenated word split over two lines
      else buf = buf ? `${buf} ${line}` : line;
      // a long run: cut at sentence ends so each sentence keeps its own starting page
      if (/[.!?…»”"]$/.test(line) && buf.length > 400) flush(page);
    }
  }
  if (buf) flush(pagesList[pagesList.length - 1]?.page);
  return out.filter((s) => s.text.length > 1);
}

// ---------- extractive summary ----------
const BOILER = /project gutenberg|gutenberg|www\.|http|all rights reserved|tous droits|digitized by|internet archive|google|copyright|\bebook\b|numérisé|scanned by/i;
function contentWords(text, lang) {
  const st = STOPSET[lang] || ALLSTOP;
  return foldWords(text).map((w) => w.replace(/^[-']+|[-']+$/g, "")).filter((w) => w.length >= 4 && !st.has(w) && !ALLSTOP.has(w));
}
const stemW = (w) => (w.length > 5 ? w.replace(/(ements?|ations?|ement|ments?|ment|aient|ions?|ées?|és?|es|er|ez|ant|ent|s|x)$/, "") : w.replace(/s$/, ""));

/** Document frequency of words over a list of texts (chapters) → idf function. */
export function buildIdf(texts, lang) {
  const df = new Map();
  for (const t of texts) for (const w of new Set(contentWords(t, lang).map(stemW))) df.set(w, (df.get(w) || 0) + 1);
  const n = Math.max(texts.length, 1);
  return (w) => Math.log(1 + n / (df.get(stemW(w)) || 1));
}

/**
 * The key sentences of a chapter, in reading order, each with its page. Never rewrites anything: the sentences are the book's own.
 * opts: { lang, k, idf }.
 */
export function summarize(pagesList, opts = {}) {
  const all = sentencesOf(pagesList);
  const lang = opts.lang || detectBookLang(pagesList.map((p) => p.text).join("\n"));
  const sents = all.filter((s) => s.text.length >= 40 && s.text.length <= 420 && !BOILER.test(s.text) && contentWords(s.text, lang).length >= 4
    && (s.text.match(/\p{Lu}/gu) || []).length / s.text.length < 0.45);
  const totalWords = all.reduce((a, s) => a + s.text.split(/\s+/).length, 0);
  const k = opts.k || Math.max(3, Math.min(10, Math.round(Math.sqrt(totalWords / 60))));
  if (sents.length <= k) return { lang, sentences: sents, totalSentences: all.length, words: totalWords };
  const idf = opts.idf || buildIdf(sents.map((s) => s.text), lang);
  const tf = new Map();
  for (const s of sents) for (const w of contentWords(s.text, lang).map(stemW)) tf.set(w, (tf.get(w) || 0) + 1);
  const names = new Map();
  for (const e of findEntities(pagesList, lang).characters) names.set(foldWords(e.name)[0], e.count);
  const vec = sents.map((s) => {
    const ws = contentWords(s.text, lang).map(stemW);
    return new Set(ws);
  });
  const score = sents.map((s, i) => {
    let sc = 0;
    for (const w of vec[i]) sc += (tf.get(w) || 0) * idf(w);
    const len = Math.max(vec[i].size, 1);
    let v = sc / Math.sqrt(len * 10);
    const dialogue = /^[«"“—–-]/.test(s.text);
    if (dialogue) v *= 0.8;
    if (i === 0) v *= 1.08;
    // sentences that carry a named character count a little more (the story is about them)
    for (const nm of names.keys()) if (nm && foldWords(s.text).includes(nm)) { v *= 1.1; break; }
    return v;
  });
  const chosen = [];
  const pool = sents.map((_, i) => i);
  while (chosen.length < k && pool.length) {
    let bi = -1, bv = -1;
    for (const i of pool) {
      let red = 0;
      for (const j of chosen) { const a = vec[i], b = vec[j]; let inter = 0; for (const w of a) if (b.has(w)) inter++; red = Math.max(red, inter / Math.max(Math.min(a.size, b.size), 1)); }
      const v = score[i] * (1 - 0.7 * red);
      if (v > bv) { bv = v; bi = i; }
    }
    chosen.push(bi); pool.splice(pool.indexOf(bi), 1);
  }
  chosen.sort((a, b) => a - b);
  return { lang, sentences: chosen.map((i) => sents[i]), totalSentences: all.length, words: totalWords };
}

// ---------- characters, places, key terms ----------
const CAP_STOP = new Set(`le la les un une des du de au aux ce cet cette ces il elle ils elles on nous vous je tu mais et ou donc or ni car si quand comme que qui quoi dont où
 en dans par pour sur sous avec sans chez entre vers lorsque puis alors enfin voici voilà oui non ah oh eh hélas monsieur madame mademoiselle messieurs
 lundi mardi mercredi jeudi vendredi samedi dimanche janvier février mars avril mai juin juillet août septembre octobre novembre décembre dieu seigneur
 the a an and but or if when then he she it they we you i his her their our your this that these those there here what who where why how so as at by for from in of on to with oh yes no
 monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december lord god mr mrs miss sir
 der die das ein eine und oder aber wenn dann er sie es wir ihr ich du sein ihre als wie was wer wo warum doch ja nein herr frau fräulein montag dienstag mittwoch donnerstag freitag samstag sonntag januar februar märz april mai juni juli august september oktober november dezember gott`.split(/\s+/).map((w) => w.toLowerCase()));
const HONORIFIC = /^(m|mm|mme|mmes|mlle|dr|dre|pr|st|ste|mgr|mr|mrs|ms|sir|lady|lord|herr|frau|fräulein|monsieur|madame|mademoiselle|docteur|professeur|abbé|père|sœur|saint|sainte|don|doña|dona|capitaine|colonel|général|baron|baronne|comte|comtesse|marquis|marquise|duc|duchesse|prince|princesse|roi|reine|miss|captain|professor|king|queen)$/i;
const PARTICLE = new Set(["de", "du", "des", "d'", "la", "le", "von", "van", "der", "den", "of", "ten", "ter", "del", "della", "di", "da", "zu"]);
const PLACE_PREP = new Set(["à", "au", "aux", "en", "dans", "vers", "près", "in", "at", "near", "into", "nach", "bei", "toward", "towards"]);

/** Names found in the text: characters (people) and places, with how many times they appear. */
export function findEntities(pagesList, lang = "fr") {
  const text = pagesList.map((p) => p.text).join("\n").replace(/-\n(?=[a-zàâäçéèêëîïôöùûü])/g, "").replace(/\s*\n\s*/g, " ");
  const toks = text.match(/[\p{L}][\p{L}'’.-]*|[.!?…:;,«»"“”—–()]/gu) || [];
  const stat = new Map(); // phrase → {count, prepCount, honor}
  const capMid = new Set();
  const lowerSeen = new Set(toks.filter((w) => /^\p{Ll}[\p{Ll}'’-]+$/u.test(w)));
  const isCap = (w) => /^\p{Lu}[\p{Ll}'’-]{2,}$/u.test(w) && !CAP_STOP.has(w.toLowerCase()) && !lowerSeen.has(w.toLowerCase());
  let sentStart = true;
  for (let i = 0; i < toks.length; i++) {
    const w = toks[i];
    if (/^[.!?…]$/.test(w) || /^[«"“—–:]$/.test(w) && false) { sentStart = true; continue; }
    if (/^[«"“”—–()]$/.test(w)) { continue; }
    if (/^[,;:]$/.test(w)) { sentStart = false; continue; }
    const hon = HONORIFIC.test(w.replace(/\.$/, "")) && /^\p{Lu}/u.test(w);
    if (isCap(w) && !sentStart || hon && !sentStart) capMid.add(w);
    sentStart = false;
  }
  sentStart = true;
  for (let i = 0; i < toks.length; i++) {
    const w = toks[i];
    if (/^[.!?…]$/.test(w)) { sentStart = true; continue; }
    if (/^[«"“”—–()]$/.test(w) || /^[,;:]$/.test(w)) { if (/^[,;:]$/.test(w)) sentStart = false; continue; }
    const wasStart = sentStart;
    sentStart = false;
    const hon = HONORIFIC.test(w.replace(/\.$/, "")) && /^\p{Lu}/u.test(w);
    if (!(isCap(w) && (!wasStart || capMid.has(w))) && !hon) continue;
    // extend over following capitalised words (and particles between them): "Jean Valjean", "Mme de Rênal"
    const parts = [w];
    let j = i + 1;
    while (j < toks.length) {
      const nx = toks[j];
      if (isCap(nx) || (HONORIFIC.test(nx.replace(/\.$/, "")) && /^\p{Lu}/u.test(nx) && parts.length === 0)) { parts.push(nx); j++; continue; }
      if (PARTICLE.has(nx.toLowerCase()) && isCap(toks[j + 1] || "")) { parts.push(nx, toks[j + 1]); j += 2; continue; }
      break;
    }
    const core = parts.filter((p) => !HONORIFIC.test(p.replace(/\.$/, "")));
    if (!core.length) { i = j - 1; continue; }
    const name = parts.join(" ").replace(/\.$/, "");
    const prev = toks[i - 1]?.toLowerCase();
    const prevPrev = toks[i - 2]?.toLowerCase();
    const s = stat.get(name) || { count: 0, prep: 0, honor: 0, name };
    s.count++;
    if (prev && PLACE_PREP.has(prev) && !hon) s.prep++;
    if (hon || (parts.length > 1 && HONORIFIC.test(parts[0].replace(/\.$/, "")))) s.honor++;
    stat.set(name, s);
    i = j - 1;
  }
  // merge a surname/first name that is part of a longer name ("Candide" vs "Candide Pangloss" stays separate, "Valjean" into "Jean Valjean")
  const entries = [...stat.values()].filter((s) => s.count >= 2);
  const isPlace = (s) => s.prep / s.count >= 0.6 && !s.honor;
  const people = entries.filter((s) => !isPlace(s)).sort((a, b) => b.count - a.count);
  const places = entries.filter(isPlace).sort((a, b) => b.count - a.count);
  const keep = (list) => {
    const out = [];
    for (const s of list) {
      const longer = out.find((o) => o.name.includes(s.name) && o.name !== s.name);
      if (longer && s.count <= longer.count * 1.5) { longer.count += s.count; continue; }
      out.push({ ...s });
    }
    return out.sort((a, b) => b.count - a.count);
  };
  return {
    characters: keep(people).slice(0, 10).map((s) => ({ name: s.name, count: s.count })),
    places: keep(places).slice(0, 8).map((s) => ({ name: s.name, count: s.count })),
  };
}

/** Frequent, distinctive words of a chapter (compared with the other chapters). */
export function keyTerms(pagesList, { lang, idf, n = 8, exclude = [] } = {}) {
  const text = pagesList.map((p) => p.text).join(" ");
  const l = lang || detectBookLang(text);
  const ex = new Set(exclude.flatMap((e) => foldWords(e)));
  const tf = new Map();
  const surface = new Map();
  for (const w of contentWords(text, l)) {
    if (w.length < 5 || ex.has(w)) continue;
    const s = stemW(w);
    tf.set(s, (tf.get(s) || 0) + 1);
    surface.set(s, surface.get(s) || w);
  }
  const f = idf || (() => 1);
  return [...tf].filter(([, c]) => c >= 2).map(([s, c]) => ({ word: surface.get(s), score: c * f(s), count: c })).sort((a, b) => b.score - a.score).slice(0, n);
}

// ---------- questions about the book ----------
const ORD = { premier: 1, premiere: 1, first: 1, erste: 1, ersten: 1, deuxieme: 2, second: 2, zweite: 2, zweiten: 2, troisieme: 3, third: 3, dritte: 3, dritten: 3, quatrieme: 4, fourth: 4, vierte: 4, cinquieme: 5, fifth: 5, funfte: 5, sixieme: 6, sixth: 6, septieme: 7, seventh: 7, huitieme: 8, eighth: 8, neuvieme: 9, ninth: 9, dixieme: 10, tenth: 10 };
/** "résume le chapitre 3" → {n:3}; "le dernier chapitre" → {last:true}; null if no chapter is named. */
export function parseChapterRef(question) {
  const f = foldLine(question);
  if (/\b(dernier|derniere|last|letzte|letzten|final)\s+(chapitre|chapter|kapitel)\b|\b(chapitre|chapter|kapitel)\s+(final|last|dernier)\b/.test(f)) return { last: true };
  let m = f.match(new RegExp(`\\b(?:${CH_WORDS})\\s+([ivxlcdm]{1,8}|\\d{1,3}|[a-z]{3,12})\\b`));
  if (m) { const n = numOf(m[1]) ?? ORD[m[1]]; if (n) return { n }; }
  m = f.match(new RegExp(`\\b([a-z]{4,12})\\s+(?:${CH_WORDS})\\b`));
  if (m && ORD[m[1]]) return { n: ORD[m[1]] };
  m = f.match(/\b(\d{1,3})(?:er|e|eme|st|nd|rd|th)?\s+(chapitre|chapter|kapitel)\b/);
  if (m) return { n: parseInt(m[1], 10) };
  return null;
}
export const chapterNumber = (title) => { const m = String(title).match(/^(?:\p{L}+\.?\s+)?([IVXLCDM]{1,8}|\d{1,3})\b/iu); return m ? numOf(m[1]) : null; };

/** Which chapter (index) does {n} / {last} mean? Prefers the number in the title ("Chapitre 3"), else the n-th entry. */
export function chapterIndex(chapters, ref) {
  if (!ref) return -1;
  if (ref.last) return chapters.length - 1;
  const byTitle = chapters.findIndex((c) => chapterNumber(c.title) === ref.n && /^(chapitre|chapter|kapitel|capitolo|capitulo|cap|[ivxlcdm]+\b|\d)/i.test(c.title));
  if (byTitle >= 0) return byTitle;
  return ref.n >= 1 && ref.n <= chapters.length ? ref.n - 1 : -1;
}

export const SUMMARY_WORDS = /\b(resum\w*|resume\w*|summar\w*|summary|zusammenfass\w*|riassunt\w*|de quoi (parle|traite)|what is .* about|worum geht|raconte|synopsis|recap\w*)\b/;
export const LIST_WORDS = /\b(liste|list|quels|quelles|which|combien de|how many|wie viele|welche|table des matieres|table of contents|inhalt|sommaire|plan du livre|structure)\b.*\b(chapitres?|chapters?|kapitel|parties|parts)\b|\b(chapitres?|chapters?|kapitel)\b.*\b(liste|list|du livre|of the book|in the book|im buch)\b/;
export const WHO_RE = /^(?:et\s+)?(?:qui\s+(?:est|etait|sont|sont-ils|c'est)|c'est qui|who\s+(?:is|was|are)|wer\s+(?:ist|war|sind)|chi e|chi era)\s+(?:le |la |les |l'|l |the |der |die |das )?(.{2,60}?)\s*\??$/;

/** Sentences of the book that mention a name, best first (the first mention is always included). */
export function mentions(name, pageTexts, { lang, k = 4 } = {}) {
  const rx = new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu");
  const out = [];
  const byChapter = new Map();
  const sents = sentencesOf(pageTexts);
  const hit = sents.filter((s) => rx.test(s.text));
  return { sentences: hit, count: hit.length, pick: pickMentions(hit, k, lang) };
}
function pickMentions(hit, k, lang) {
  if (hit.length <= k) return hit;
  const good = hit.filter((s) => s.text.length >= 40 && s.text.length <= 320 && !BOILER.test(s.text));
  const pool = good.length >= k ? good : hit;
  const idf = buildIdf(pool.map((s) => s.text), lang || "fr");
  const sc = pool.map((s) => contentWords(s.text, lang || "fr").reduce((a, w) => a + idf(w), 0) / Math.sqrt(Math.max(contentWords(s.text, lang || "fr").length, 1)));
  const first = 0;
  const idx = pool.map((_, i) => i).filter((i) => i !== first).sort((a, b) => sc[b] - sc[a]).slice(0, k - 1);
  return [pool[first], ...idx.sort((a, b) => a - b).map((i) => pool[i])];
}

// ---------- texts shown to the student ----------
const BT = {
  fr: { key: "Phrases clés du livre (extraites telles quelles, dans l'ordre)", chars: "Personnages", places: "Lieux", terms: "Mots-clés", pages: "pages", page: "p.", note: "Résumé extrait mot à mot du livre : rien n'est inventé. Les noms sont ceux qui reviennent le plus souvent dans le texte.", checked: "📖 Extrait du livre importé, sans IA", none: "Je n'ai trouvé aucune phrase assez longue dans ce passage pour en faire un résumé.", chapters: "Chapitres détectés", method: { toc: "d'après la table des matières (récits / sections)", outline: "d'après les signets du PDF", pattern: "d'après les titres du texte", font: "d'après la taille des titres", none: "aucun détecté", manual: "marqués à la main" }, who: "Ce que dit le livre sur", times: "mentions", inCh: "Surtout dans", notFound: "Je ne trouve pas « {x} » dans ce livre." },
  en: { key: "Key sentences from the book (quoted as they are, in order)", chars: "Characters", places: "Places", terms: "Key terms", pages: "pages", page: "p.", note: "Extractive summary, quoted from the book: nothing is invented. Names are the ones that appear most often in the text.", checked: "📖 From the imported book, no AI", none: "I found no sentence long enough in this passage to summarise.", chapters: "Chapters found", method: { toc: "from the table of contents (stories / sections)", outline: "from the PDF bookmarks", pattern: "from the headings in the text", font: "from heading sizes", none: "none found", manual: "marked by hand" }, who: "What the book says about", times: "mentions", inCh: "Mostly in", notFound: "I can't find “{x}” in this book." },
};
export const bt = (lang) => (lang === "en" ? BT.en : BT.fr);
const range = (pages) => (pages.length ? (pages[0].page === pages[pages.length - 1].page ? `${pages[0].page}` : `${pages[0].page}–${pages[pages.length - 1].page}`) : "");

/** Markdown of a chapter summary: key sentences with pages, characters, places, key terms. */
export function summaryMarkdown({ bookTitle, chapterTitle, pagesList, summary, entities, terms }, lang = "fr") {
  const t = bt(lang);
  const head = `📖 **${bookTitle} › ${chapterTitle}** (${t.pages} ${range(pagesList)})`;
  if (!summary.sentences.length) return `${head}\n\n${t.none}`;
  const lines = summary.sentences.map((s, i) => `${i + 1}. « ${s.text} » *(${t.page} ${s.page})*`);
  const parts = [head, `**${t.key} :**`, lines.join("\n")];
  if (entities.characters.length) parts.push(`**${t.chars} :** ${entities.characters.slice(0, 8).map((e) => `${e.name} (×${e.count})`).join(", ")}`);
  if (entities.places.length) parts.push(`**${t.places} :** ${entities.places.slice(0, 6).map((e) => `${e.name} (×${e.count})`).join(", ")}`);
  if (terms.length) parts.push(`**${t.terms} :** ${terms.slice(0, 8).map((x) => x.word).join(", ")}`);
  parts.push(`*${t.note}*`);
  return parts.join("\n\n");
}

/** Markdown for "qui est X ?": the book's own sentences that mention X. */
export function whoMarkdown({ bookTitle, name, found, chapterCounts }, lang = "fr") {
  const t = bt(lang);
  if (!found.count) return `📖 ${t.notFound.replace("{x}", name)}`;
  const top = [...chapterCounts].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, n]) => `${c} (×${n})`).join(", ");
  const lines = found.pick.map((s, i) => `${i + 1}. « ${s.text} » *(${t.page} ${s.page})*`);
  return `📖 **${t.who} ${name}** — ${bookTitle}\n\n*${found.count} ${t.times}*${top ? ` · ${t.inCh} ${top}` : ""}\n\n${lines.join("\n")}\n\n*${t.note}*`;
}

export function chapterListMarkdown(book, lang = "fr") {
  const t = bt(lang);
  const rows = book.chapters.map((c) => `${c.id}. ${c.title} *(${t.page} ${c.page})*`);
  return `📖 **${book.title}** — ${t.chapters} : ${book.chapters.length} (${t.method[book.method] || book.method})\n\n${rows.join("\n")}${book.note ? `\n\n⚠️ ${book.note}` : ""}`;
}
