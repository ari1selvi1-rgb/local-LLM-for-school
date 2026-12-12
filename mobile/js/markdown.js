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

// v0.6.1: the AIs sometimes write a whole answer as a LaTeX document (ARI's iPhone: "\begin{enumerate} \item
// \textbf{Étape 1 :} …" shown as raw code). Outside the maths, LaTeX text commands are turned into the Markdown this
// renderer knows: lists, bold, italics, headings, line breaks; layout commands are dropped. Maths stays maths.
const TEXT_LIST = /\\begin\{(?:enumerate|itemize|description)\}|\\item\b|\\(?:sub)*section\*?\{|\\textbf\{/;
const MATH_ENV = /\\begin\{(align\*?|aligned|alignat\*?|equation\*?|cases|gather\*?|array|[pbvBV]?matrix|split)\}[\s\S]*?\\end\{\1\}/g;
const ARG = "\\{((?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*)\\}"; // {…} with up to two nested levels
const cmd = (names) => new RegExp(`\\\\(?:${names})\\*?\\s*${ARG}`, "g");
export function latexText(src) {
  let t = String(src ?? "");
  if (!/\\[a-zA-Z]|\\\\/.test(t)) return t;
  // one \item / \begin / \end per line
  t = t.replace(/\s*(\\(?:begin|end)\{(?:enumerate|itemize|description)\}(?:\[[^\]\n]*\])?)\s*/g, "\n$1\n")
    .replace(/[ \t]*\\item\b/g, "\n\\item");
  const out = [];
  const stack = [];
  for (const line of t.split("\n")) {
    let m;
    if ((m = line.match(/^\s*\\begin\{(enumerate|itemize|description)\}/))) { stack.push({ type: m[1], n: 0 }); continue; }
    if (/^\s*\\end\{(enumerate|itemize|description)\}/.test(line)) { stack.pop(); if (!stack.length) out.push(""); continue; }
    if (stack.length && !line.trim()) continue; // no blank line inside a list: it would split it in two
    if ((m = line.match(/^\s*\\item(?:\s*\[([^\]]*)\])?\s*(.*)$/))) {
      const top = stack[stack.length - 1];
      const label = m[1] ? `**${m[1].trim()}** ` : "";
      out.push(top?.type === "enumerate" ? `${++top.n}. ${label}${m[2]}` : `- ${label}${m[2]}`);
      continue;
    }
    out.push(line);
  }
  t = out.join("\n");
  for (let i = 0; i < 3; i++) {
    t = t.replace(cmd("textbf|mathbf|bf"), "**$1**")
      .replace(cmd("textit|emph|textsl|mathit|it"), "*$1*")
      .replace(cmd("texttt"), "`$1`")
      .replace(cmd("underline|text|textrm|textnormal|textsf|textsc|mbox|hbox|textup|textmd"), "$1")
      .replace(cmd("(?:sub){0,2}section|chapter|title"), "\n#### $1\n")
      .replace(cmd("paragraph|subparagraph"), "**$1** ");
  }
  t = t
    .replace(/\\(?:begin|end)\{(?:center|flushleft|flushright|quote|quotation|minipage|document|small|large|footnotesize)\}(?:\{[^}\n]*\})?/g, "")
    .replace(/\\(?:label|vspace|hspace|setlength|footnote)\*?\{[^}\n]*\}(?:\{[^}\n]*\})?/g, "")
    .replace(/\\\\(?:\[[^\]\n]*\])?/g, "\n")
    .replace(/\\(?:newline|par|linebreak)\b\s*/g, "\n")
    .replace(/\\(?:noindent|medskip|bigskip|smallskip|centering|hfill|vfill|clearpage|newpage|maketitle|indent|raggedright)\b\s*/g, "")
    .replace(/\\(?:ldots|dots)\b/g, "…")
    .replace(/\\(?:quad|qquad)\b/g, " ")
    .replace(/\\([&%#_])/g, "$1")
    .replace(/\n{3,}/g, "\n\n");
  return t;
}

export function markdown(src, katex = globalThis.katex) {
  const math = [];
  const hold = (m) => { math.push(m); return `\u0000${math.length - 1}\u0000`; };
  let text = String(src ?? "").replace(MATH, (m) => {
    // a whole LaTeX list put between $$ … $$ is text, not a formula: KaTeX cannot draw it
    if (TEXT_LIST.test(m) && /\\begin\{(?:enumerate|itemize|description)\}|\\item\b|\\(?:sub)*section/.test(m) && /^(?:\$\$|\\\[)/.test(m)) return m.slice(2, -2);
    return hold(m);
  });
  text = text.replace(MATH, hold); // maths inside such a list
  text = text.replace(MATH_ENV, (m) => hold(`$$${m}$$`)); // \begin{cases}…\end{cases} written without $$
  const code = [];
  text = text.replace(/```[\w-]*\n?([\s\S]*?)```/g, (_, c) => { code.push(c); return `\u0001${code.length - 1}\u0001`; });
  text = latexText(text);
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
