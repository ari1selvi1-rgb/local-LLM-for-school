// v0.6: photos and files attached in the chat (pure helpers, tested in tests/attach.test.mjs).
// An attachment is read on the device (OCR for photos, the PDF's own text, OCR for scanned PDFs), then the app's
// maths / physics engines try to solve it, then a lesson card, then the AI explains. NOTHING is saved: no lesson,
// no IndexedDB, the file lives only in memory until the page is closed.

export const MAX_ATTACH_BYTES = 25 * 1024 * 1024;
export const MAX_PDF_PAGES = 10;      // pages read from a text PDF
export const MAX_OCR_PDF_PAGES = 3;   // pages read with OCR from a scanned PDF (slow)
export const MAX_PROBLEM_CHARS = 4000;

const IMG_EXT = /\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i;
/** "image" | "pdf" | null */
export function attachKind(name = "", type = "") {
  if (type === "application/pdf" || /\.pdf$/i.test(name)) return "pdf";
  if (/^image\//.test(type) || IMG_EXT.test(name)) return "image";
  return null;
}

export function attachError(file, lang = "fr") {
  const kind = attachKind(file?.name, file?.type);
  const T = {
    fr: { type: "Ce type de fichier n'est pas pris en charge ici. Utilise une photo (JPEG, PNG, HEIC, WebP) ou un PDF.", big: "Ce fichier est trop gros (25 Mo au maximum)." },
    de: { type: "Dieser Dateityp geht hier nicht. Nimm ein Foto (JPEG, PNG, HEIC, WebP) oder ein PDF.", big: "Diese Datei ist zu gross (höchstens 25 MB)." },
    en: { type: "This file type isn't supported here. Use a photo (JPEG, PNG, HEIC, WebP) or a PDF.", big: "This file is too big (25 MB max)." },
  }[lang] || null;
  const t = T || { type: "Unsupported file.", big: "File too big." };
  if (!kind) return t.type;
  if (file.size > MAX_ATTACH_BYTES) return t.big;
  return null;
}

/** OCR clean-up: unify maths signs, drop lines that are only noise. */
export function cleanOcr(text) {
  return String(text ?? "")
    .replace(/\r/g, "")
    .replace(/[−–—]/g, "-").replace(/÷/g, "/").replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'")
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").trim())
    .filter((l) => (l.match(/[\p{L}\p{N}]/gu) || []).length >= 2)
    .join("\n")
    .slice(0, MAX_PROBLEM_CHARS)
    .trim();
}

/** "Exercice 3 :", "2)", "a." in front of a line → removed, so the engines see just the maths. */
export function stripEnumerator(line) {
  return String(line).replace(/^\s*(?:(?:exercice|exercise|aufgabe|ex\.?|question|frage)\s*\d+\s*[:.)-]?\s*|\(?\d{1,2}[.)]\s+|\(?[a-h][.)]\s+)/i, "").trim();
}

const looksMath = (s) => /\d/.test(s) && /[=+\-*/^×·²³√]|\b(sin|cos|tan|racine|sqrt|calcule|résous|resous|solve|löse|berechne|simplifie|développe|factorise)\b/i.test(s);

/**
 * Try the app's engines on what was read. Returns { kind: "physics"|"math", res, line } or null.
 * The physics engine gets the whole text first (it needs the sentence: "le poids d'une masse de 50 kg"),
 * then each line goes to the physics and maths engines.
 */
export function solveFromText(text, { lang = "fr", solveMath, solvePhysics } = {}) {
  const whole = String(text ?? "").replace(/\s*\n\s*/g, " ").trim();
  if (!whole) return null;
  const tryPhys = (s) => { try { return solvePhysics?.(s, { lang }) || null; } catch { return null; } };
  const tryMath = (s) => { try { const r = solveMath?.(s, { lang }); return r && r.kind !== "error" ? r : null; } catch { return null; } };
  if (whole.length <= 400) {
    const p = tryPhys(whole);
    if (p) return { kind: "physics", res: p, line: whole };
  }
  const lines = String(text).split("\n").map(stripEnumerator).filter(Boolean);
  // v0.6: a system of inequalities written on several lines (a photo of "2x-1>3" above "x+4≤9") → solved together
  const ineqLines = lines.filter((l) => /[<>≤≥]/.test(l) && looksMath(l));
  if (ineqLines.length >= 2) {
    const m = tryMath(ineqLines.join(" ; "));
    if (m?.kind === "ineqsys") return { kind: "math", res: m, line: ineqLines.join(" ; ") };
  }
  for (const line of lines) {
    const p = tryPhys(line);
    if (p) return { kind: "physics", res: p, line };
    if (!looksMath(line)) continue;
    const m = tryMath(line);
    if (m) return { kind: "math", res: m, line };
  }
  if (whole.length <= 400 && looksMath(whole)) {
    const m = tryMath(whole);
    if (m) return { kind: "math", res: m, line: whole };
  }
  return null;
}

/** The text the rest of the app sees: what the student typed, then what was read. */
export function combinedQuestion(typed, read) {
  const t = String(typed ?? "").trim();
  const r = String(read ?? "").trim();
  if (!r) return t;
  return t ? `${t}\n${r}` : r;
}

/** OCR languages: from the question's language when it is clear, else the student's setting. */
export function ocrLangsFor(lang, fallback = "fra+eng") {
  if (lang === "de") return "deu+eng";
  if (lang === "fr") return "fra+eng";
  if (lang === "en") return "eng";
  return fallback;
}

// ---------- v0.6.2 (ARI's iPhone, t170): "Corrige mon expression écrite" + a photo of his handwritten page ----------
// The photo request went down the "problem" path: OCR noise matched a lesson card (the IDH card he had seen before,
// so its "review" was shown) and the AI was then asked to explain that card. Neither the student's instruction nor
// "Check my work" was ever used. A correction request is now its own path: the text read, the correction instruction,
// no lesson card, and an honest "I can't read it" when the photo gives only noise.

const foldText = (s) => String(s ?? "").toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[’']/g, " ");
const WORK = "travail|texte|textes|redaction|expression ecrite|expression|production ecrite|production|devoir|devoirs|exercice|exercices|reponse|reponses|phrase|phrases|orthographe|grammaire|conjugaison|copie|dissertation|essai|lettre|paragraphe|resume|histoire|recit|work|text|writing|essay|homework|answer|answers|spelling|grammar|sentence|sentences|paragraph|letter|story|composition|mistakes|errors|text|aufsatz|arbeit|hausaufgabe|hausaufgaben|antwort|antworten|satz|satze|brief|rechtschreibung|grammatik|fehler|aufgabe|aufgaben|geschichte";
const CORRECT_RES = [
  // fr: "corrige mon texte", "corrige-moi", "corriger ma rédaction", "corrigez ce texte" (not "le corrigé", not "comment corriger")
  /(?<!\b(?:le|un|du|les|des|comment|how to) )\bcorrig(?:e|er|ez|es)\b/,
  /\bcorrection (?:de |du |d )?(?:mon|ma|mes|ce|cette|ces)\b/,
  new RegExp(`\\b(?:verifie|verifier|verifiez|relis|relire|relisez|regarde|controle)\\b.{0,20}\\b(?:mon|ma|mes|ce|cette|ces)\\b.{0,25}\\b(?:${WORK})\\b`),
  /\b(?:trouve|souligne|corrige|montre|cherche)\w* (?:les |mes )?fautes\b|\bmes fautes\b|\bfautes d orthographe\b/,
  // en
  new RegExp(`\\b(?:correct|check|proofread|fix|mark|grade|review|look over)\\b.{0,15}\\b(?:my|this|these|the)\\b.{0,20}\\b(?:${WORK})\\b`),
  /\bproofread\b|\bcorrect me\b/,
  // de
  /\bkorrigier(?:e|en|t|st)?\b|\bkorrektur\b/,
  new RegExp(`\\b(?:verbesser\\w*|uberpruf\\w*|pruf\\w*|kontrollier\\w*|durchsehen|schau)\\b.{0,25}\\b(?:mein\\w*|den|die|das|diese\\w*)\\b.{0,25}\\b(?:${WORK})\\b`),
  new RegExp(`\\b(?:mein\\w*|diese\\w*)\\b.{0,25}\\b(?:${WORK})\\b.{0,25}\\b(?:korrigier\\w*|verbesser\\w*|uberpruf\\w*|pruf\\w*|kontrollier\\w*|durchsehen|durchlesen)`),
];

/** Does the student ask to correct / check their own work ("Corrige mon expression écrite", "check my essay", "korrigiere meinen Text")? */
export function wantsCorrection(text) {
  const f = foldText(text).replace(/[-_]/g, " ").replace(/\s+/g, " ");
  return CORRECT_RES.some((re) => re.test(f));
}

/** The student's own text in a typed correction request: everything except the sentence/line that asks for it. */
export function correctionBody(text) {
  const t = String(text ?? "").trim();
  const colon = /^([^\n:]{0,80}):\s*([\s\S]+)$/.exec(t);
  if (colon && wantsCorrection(colon[1])) return colon[2].trim();
  const lines = t.split("\n");
  if (lines.length > 1 && wantsCorrection(lines[0])) return lines.slice(1).join("\n").trim();
  const sentences = t.split(/(?<=[.!?])\s+/);
  if (wantsCorrection(sentences[0])) return sentences.slice(1).join(" ").trim();
  return wantsCorrection(t) ? "" : t;
}

const STOP = new Set(("le la les l un une des du de d et est sont a à au aux en dans sur pour par avec pas ne n que qu qui il elle ils elles on je j tu nous vous me m te t se s ce c cet cette ces mon ma mes ton ta tes son sa ses leur leurs mais ou où donc car y plus très tout tous comme si était avait fait été être avoir ai as avons ont " +
  "der die das den dem des ein eine einen einem einer und ist sind war ich du er sie es wir ihr nicht mit von zu im in auf für an auch als wie dass aber oder so noch nach bei aus hat haben " +
  "the a an and is are was were i you he she it we they of to in on for with not but or that this my your his her at by from as be have has had").split(" "));
const VOWEL = /[aeiouyàâäéèêëîïôöùûüÿœæ]/i;
/** A token that looks like a real word: a vowel, no 4 consonants in a row, no "xxx", not shouty ALL CAPS noise. */
function wordLike(w) {
  if (w.length < 2 || !VOWEL.test(w)) return false;
  if (/[bcdfghjklmnpqrstvwxzß]{5,}/i.test(w) || /(.)\1\1/i.test(w)) return false;
  if (w.length >= 3 && w === w.toUpperCase() && w !== w.toLowerCase()) return false; // "TTT", "WTR", "LARRY"
  if (/\p{Ll}\p{Lu}/u.test(w)) return false; // "eT", "hyE"
  return true;
}

/**
 * Is the text read from a photo usable, or only OCR noise ("| | 'J F TEN) - | | 4", "Ne me aid dés ton: eat wok")?
 * Real writing has many longer real-looking words and the usual small words; noise has short fragments, ALL CAPS
 * clumps and stray symbols. `confidence` = the OCR's own mean confidence (0-100) when known: blurry handwriting
 * comes out at 40-50 (ARI's page: 48) against 85-95 for a clear page. Returns { ok, words, long, stop, symbols, reason }.
 */
export const MIN_OCR_CONFIDENCE = 55;
export function ocrQuality(text, { confidence = null } = {}) {
  const t = String(text ?? "");
  const tokens = t.match(/\p{L}+/gu) || [];
  const words = tokens.length;
  const nonSpace = t.replace(/\s+/g, "").length || 1;
  const symbols = (t.match(/[|©®¥{}[\]<>~_#\\@^`"=+*%$£€§]/g) || []).length / nonSpace;
  const long = tokens.filter((w) => w.length >= 5 && wordLike(w)).length / (words || 1);
  const stop = tokens.filter((w) => STOP.has(w.toLowerCase())).length / (words || 1);
  const like = tokens.filter((w) => w.length >= 2 && wordLike(w)).length / (words || 1);
  const r = (x) => Math.round(x * 100) / 100;
  const out = { words, long: r(long), stop: r(stop), like: r(like), symbols: r(symbols), confidence };
  if (words < 3) return { ...out, ok: false, reason: "too-little" };
  if (typeof confidence === "number" && confidence < MIN_OCR_CONFIDENCE) return { ...out, ok: false, reason: "low-confidence" };
  if (words < 6) return like >= 0.8 && symbols <= 0.12 ? { ...out, ok: true, reason: "" } : { ...out, ok: false, reason: "noise" }; // "Il fait beau."
  if (long < 0.08 || like < 0.5 || symbols > 0.12 || (long < 0.2 && stop < 0.12)) return { ...out, ok: false, reason: "noise" };
  return { ...out, ok: true, reason: "" };
}
