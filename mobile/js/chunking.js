// Split lesson text into overlapping passages small enough for a phone-sized AI.
// Same rules as the desktop version (schoolllm/chunking.py), ported to JavaScript.

export function clean(text) {
  const lines = String(text ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/\u0000/g, "")
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").trim());
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function splitLong(paragraph, maxChars) {
  if (paragraph.length <= maxChars) return [paragraph];
  const sentences = paragraph.split(/(?<=[.!?;:])\s+/);
  const out = [];
  let cur = "";
  for (let s of sentences) {
    while (s.length > maxChars) {
      if (cur) { out.push(cur); cur = ""; }
      out.push(s.slice(0, maxChars));
      s = s.slice(maxChars);
    }
    if (cur && cur.length + 1 + s.length > maxChars) { out.push(cur); cur = s; }
    else cur = `${cur} ${s}`.trim();
  }
  if (cur) out.push(cur);
  return out;
}

/**
 * pages: [{page: number|null, text: string}]
 * returns [{text, page, heading}]
 */
export function chunkPages(pages, { maxChars = 900, overlap = 150 } = {}) {
  const chunks = [];
  let heading = null;
  for (const { page = null, text: raw } of pages) {
    const text = clean(raw);
    if (!text) continue;
    let buf = [];
    let size = 0;
    let fresh = 0;
    const flush = () => {
      fresh = 0;
      const body = buf.join("\n\n").trim();
      if (body) {
        chunks.push({ text: body, page, heading });
        let tail = overlap ? body.slice(-overlap) : "";
        if (tail && tail.includes(" ")) tail = tail.slice(tail.indexOf(" ") + 1);
        buf = tail ? [tail] : [];
        size = tail.length;
      } else { buf = []; size = 0; }
    };
    for (let para of text.split("\n\n")) {
      para = para.trim();
      if (!para) continue;
      const first = para.split("\n", 1)[0];
      if (first.startsWith("#")) {
        if (size > overlap) flush();
        buf = []; size = 0;
        heading = first.replace(/^#+/, "").trim() || heading;
      }
      for (const piece of splitLong(para, maxChars)) {
        if (size && size + piece.length > maxChars) flush();
        buf.push(piece);
        size += piece.length + 2;
        fresh += 1;
      }
    }
    const body = buf.join("\n\n").trim();
    if (fresh && body) chunks.push({ text: body, page, heading });
  }
  return chunks;
}
