// Very small, safe Markdown renderer (everything is escaped first). Maths is protected so
// * and _ inside formulas are not touched, then drawn with KaTeX. Same as the desktop app.

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const MATH = /\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$/g;

function renderTex(src, katex) {
  let display = false; let tex = src;
  if (src.startsWith("$$")) { display = true; tex = src.slice(2, -2); }
  else if (src.startsWith("\\[")) { display = true; tex = src.slice(2, -2); }
  else if (src.startsWith("\\(")) tex = src.slice(2, -2);
  else tex = src.slice(1, -1);
  if (!katex) return `<code>${esc(src)}</code>`;
  try { return katex.renderToString(tex, { displayMode: display, throwOnError: false, output: "html" }); }
  catch { return `<code>${esc(src)}</code>`; }
}

export function markdown(src, katex = globalThis.katex) {
  const math = [];
  let text = String(src ?? "").replace(MATH, (m) => { math.push(m); return `\u0000${math.length - 1}\u0000`; });
  const code = [];
  text = text.replace(/```[\w-]*\n?([\s\S]*?)```/g, (_, c) => { code.push(c); return `\u0001${code.length - 1}\u0001`; });
  text = esc(text);
  const inline = (s) => s
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/\[(\d+)\]/g, '<button type="button" class="cite" data-cite="$1">$1</button>');
  const out = [];
  let list = null;
  let table = null; // rows of a Markdown table being read
  const flushTable = () => {
    if (!table) return;
    const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim()));
    const [head, ...body] = table;
    out.push(`<table><thead><tr>${cells(head).map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
    table = null;
  };
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    let m;
    if (/^\s*\|.*\|\s*$/.test(line)) {
      if (list) { out.push(`</${list}>`); list = null; }
      if (!/^\s*\|[\s:|-]+\|\s*$/.test(line)) (table ||= []).push(line.trim());
      continue;
    }
    flushTable();
    if ((m = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/))) {
      const type = m[1] ? "ol" : "ul";
      if (list !== type) { if (list) out.push(`</${list}>`); out.push(m[1] ? `<ol start="${+m[1]}">` : "<ul>"); list = type; }
      out.push(`<li>${inline(m[2])}</li>`);
      continue;
    }
    if (list) { out.push(`</${list}>`); list = null; }
    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) out.push(`<h4>${inline(m[2])}</h4>`);
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  if (list) out.push(`</${list}>`);
  flushTable();
  let html = out.join("");
  html = html.replace(/\u0001(\d+)\u0001/g, (_, i) => `<pre><code>${esc(code[+i])}</code></pre>`);
  html = html.replace(/\u0000(\d+)\u0000/g, (_, i) => renderTex(math[+i], katex));
  return html;
}

/** Highlight query words in a passage (search-only mode). Input is plain text. */
export function highlight(text, terms, foldFn) {
  if (!terms?.length) return esc(text);
  return String(text ?? "").split(/([\p{L}\p{N}_]+)/u).map((part, i) => {
    if (i % 2 === 0) return esc(part);
    let f = foldFn(part);
    if (f.length > 4 && f.endsWith("s")) f = f.slice(0, -1);
    return terms.includes(f) ? `<mark>${esc(part)}</mark>` : esc(part);
  }).join("");
}
