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
