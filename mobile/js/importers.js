// Turn lesson files into plain text, on the device. Libraries are passed in so the
// same code runs in the browser (vendored copies) and in the Node tests.

export const TEXT_EXT = ["txt", "md", "markdown", "tex", "csv"];
export const IMAGE_EXT = ["png", "jpg", "jpeg", "webp", "heic", "heif", "bmp", "gif"];
export const MAX_FILE_BYTES = 40 * 1024 * 1024;

export class UserError extends Error {}

export function extOf(name) {
  const m = String(name ?? "").toLowerCase().match(/\.([a-z0-9]+)$/);
  return m ? m[1] : "";
}

/** "pdf" | "docx" | "text" | "image" | null */
export function kindOf(name, mime = "") {
  const ext = extOf(name);
  if (ext === "pdf" || mime === "application/pdf") return "pdf";
  if (ext === "docx" || mime.includes("wordprocessingml")) return "docx";
  if (TEXT_EXT.includes(ext) || mime.startsWith("text/")) return "text";
  if (IMAGE_EXT.includes(ext) || mime.startsWith("image/")) return "image";
  return null;
}

export function titleFromName(name) {
  return String(name ?? "Lesson").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "Lesson";
}

/** Decode bytes as UTF-16 (with BOM), UTF-8, or fall back to Windows-1252. */
export function decodeText(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder("utf-16le").decode(b.subarray(2));
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder("utf-16be").decode(b.subarray(2));
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(b).replace(/^\uFEFF/, "");
  } catch {
    return new TextDecoder("windows-1252").decode(b);
  }
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" };
function unescapeHtml(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/** Mammoth's HTML -> lesson text, keeping headings as "# Heading" so chunking can use them. */
export function htmlToLessonText(html) {
  let s = String(html ?? "");
  s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, l, t) => `\n\n${"#".repeat(+l)} ${t}\n\n`);
  s = s.replace(/<\/(td|th)>/gi, " | ");
  s = s.replace(/<li[^>]*>/gi, "\n- ");
  s = s.replace(/<\/(p|tr|li|ul|ol|table)>|<br\s*\/?>/gi, "\n\n");
  s = s.replace(/<[^>]+>/g, "");
  s = unescapeHtml(s);
  return s.split("\n").map((l) => l.replace(/\s*\|\s*$/, "").trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export async function docxText(mammoth, arrayBuffer) {
  try {
    const res = await mammoth.convertToHtml({ arrayBuffer });
    return htmlToLessonText(res.value);
  } catch (e) {
    throw new UserError(`Could not read this Word file (${e.message || e}).`);
  }
}

/** pdf.js text of every page: [{page, text}] */
export async function pdfPages(pdfjsLib, arrayBuffer, onProgress) {
  let doc;
  try {
    doc = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer), isEvalSupported: false, useSystemFonts: true }).promise;
  } catch (e) {
    if (e?.name === "PasswordException") throw new UserError("This PDF is password-protected.");
    throw new UserError(`Could not read this PDF (${e.message || e}).`);
  }
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    let text = "";
    for (const item of content.items) {
      if (typeof item.str !== "string") continue;
      text += item.str;
      text += item.hasEOL ? "\n" : (item.str && !item.str.endsWith(" ") ? " " : "");
    }
    pages.push({ page: i, text });
    onProgress?.(i, doc.numPages);
  }
  await doc.destroy?.();
  return pages;
}

export function totalText(pages) {
  return pages.map((p) => p.text).join("\n").trim();
}
