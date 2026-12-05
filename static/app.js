"use strict";
// Local LLM for school: plain JavaScript, no internet needed.

const $ = (id) => document.getElementById(id);
let lessons = [];
let history = [];
let status = null;

// ---------- small helpers ----------
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderMath(el) {
  if (!window.renderMathInElement) return;
  try {
    window.renderMathInElement(el, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false },
        { left: "$", right: "$", display: false },
      ],
      throwOnError: false,
    });
  } catch (e) { /* keep plain text if maths is broken */ }
}

// Very small Markdown renderer. Maths is protected so * and _ inside formulas are not touched.
function markdown(src) {
  const math = [];
  let text = String(src ?? "").replace(/\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$/g, (m) => {
    math.push(m);
    return `\u0000${math.length - 1}\u0000`;
  });
  const code = [];
  text = text.replace(/```[\w-]*\n?([\s\S]*?)```/g, (_, c) => { code.push(c); return `\u0001${code.length - 1}\u0001`; });
  text = esc(text);
  const inline = (s) => s
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/\[(\d+)\]/g, '<sup class="cite">[$1]</sup>');
  const out = [];
  let list = null;
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    let m;
    if ((m = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/))) {
      const type = m[1] ? "ol" : "ul";
      // keep the real step number even when a formula sits between two steps
      if (list !== type) { if (list) out.push(`</${list}>`); out.push(m[1] ? `<ol start="${+m[1]}">` : "<ul>"); list = type; }
      out.push(`<li>${inline(m[2])}</li>`);
      continue;
    }
    if (list) { out.push(`</${list}>`); list = null; }
    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) out.push(`<h4>${inline(m[2])}</h4>`);
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  if (list) out.push(`</${list}>`);
  let html = out.join("");
  html = html.replace(/\u0001(\d+)\u0001/g, (_, i) => `<pre><code>${esc(code[+i])}</code></pre>`);
  html = html.replace(/\u0000(\d+)\u0000/g, (_, i) => esc(math[+i]));
  return html;
}

async function api(path, opts = {}) {
  const res = await fetch(path, opts);
  let data = null;
  try { data = await res.json(); } catch (e) { /* not JSON */ }
  if (!res.ok) throw new Error((data && data.detail) || `Error ${res.status}`);
  return data;
}

function selectedLessonIds() {
  return [...document.querySelectorAll(".lessons input:checked")].map((c) => c.value);
}

// ---------- status ----------
async function refreshStatus() {
  const pill = $("status");
  try {
    status = await api("/api/status");
  } catch (e) {
    pill.textContent = "App error";
    pill.className = "pill bad";
    return;
  }
  const o = status.ollama;
  const setup = $("setup");
  if (o.chat_ready) {
    pill.textContent = `AI ready · ${status.settings.chat_model}`;
    pill.className = "pill ok";
    setup.classList.add("hidden");
  } else {
    pill.textContent = o.running ? "Model not downloaded" : "AI not running";
    pill.className = o.running ? "pill mid" : "pill bad";
    setup.textContent = o.help + "\n\nYou can still import lessons and search them.";
    setup.classList.remove("hidden");
  }
  $("disclaimer").textContent = status.disclaimer;
  const s = status.settings;
  $("chatModel").value = s.chat_model;
  $("embedModel").value = s.embed_model;
  $("useEmb").checked = s.use_embeddings;
  $("topK").value = s.top_k;
  $("ollamaUrl").value = s.ollama_url;
  $("models").innerHTML = o.models.length ? o.models.map((m) => `<li>${esc(m)}</li>`).join("") : "<li>None found.</li>";
}

// ---------- lessons ----------
async function loadLessons() {
  const data = await api("/api/lessons");
  lessons = data.lessons;
  const ul = $("lessons");
  if (!lessons.length) {
    ul.innerHTML = '<li class="hint">No lessons yet. Import a file to start.</li>';
  } else {
    ul.innerHTML = lessons.map((l) => `
      <li>
        <input type="checkbox" value="${esc(l.id)}" title="Ask only about this lesson">
        <div class="t"><b title="${esc(l.filename)}">${esc(l.title)}</b>
          <small>${l.subject ? esc(l.subject) + " · " : ""}${l.chunks} passages · ${esc(l.added)}</small></div>
        <button data-del="${esc(l.id)}" title="Remove lesson">✕</button>
      </li>`).join("");
  }
  $("quizLesson").innerHTML = lessons.length
    ? lessons.map((l) => `<option value="${esc(l.id)}">${esc(l.title)}</option>`).join("")
    : "<option value=''>Import a lesson first</option>";
}

async function uploadFiles(files) {
  if (!files.length) return;
  const msg = $("importMsg");
  msg.className = "msg";
  msg.textContent = `Importing ${files.length} file(s)…`;
  const form = new FormData();
  for (const f of files) form.append("files", f);
  form.append("subject", $("subject").value);
  try {
    const data = await api("/api/lessons", { method: "POST", body: form });
    const lines = data.added.map((l) => `✅ ${l.title} (${l.chunks} passages)`);
    for (const e of data.errors) lines.push(`❌ ${e.file}: ${e.error}`);
    msg.textContent = lines.join("\n");
    if (data.errors.length) msg.className = "msg err";
  } catch (e) {
    msg.className = "msg err";
    msg.textContent = e.message;
  }
  $("file").value = "";
  await loadLessons();
  refreshStatus();
}

// ---------- chat ----------
function addBubble(cls, html) {
  const chat = $("chat");
  const empty = chat.querySelector(".empty");
  if (empty) empty.remove();
  const div = document.createElement("div");
  div.className = `bubble ${cls}`;
  div.innerHTML = html;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

function sourcesHtml(sources) {
  if (!sources.length) return '<div class="note">No matching passage in your lessons, so this answer is from the AI\'s general knowledge.</div>';
  const items = sources.map((s, i) => {
    const where = [s.page ? `page ${s.page}` : "", s.heading ? esc(s.heading) : ""].filter(Boolean).join(" · ");
    const plain = s.text.replace(/^#{1,6}\s+/gm, "");
    const snippet = plain.length > 600 ? plain.slice(0, 600) + "…" : plain;
    return `<div class="src"><b>[${i + 1}] ${esc(s.lesson_title)}${where ? " · " + where : ""}</b>${esc(snippet)}</div>`;
  }).join("");
  return `<details class="sources"><summary>📄 Lesson passages used (${sources.length})</summary>${items}</details>`;
}

async function ask(question) {
  const mode = $("mode").value;
  addBubble("user", esc(question));
  const bot = addBubble("bot typing", "");
  $("send").disabled = true;
  let answer = "";
  let sources = [];
  let help = "";
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, mode, lesson_ids: selectedLessonIds(), history }),
    });
    if (!res.ok) throw new Error((await res.json()).detail || `Error ${res.status}`);
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    let last = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let nl;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl);
        buf = buf.slice(nl + 1);
        if (!line.trim()) continue;
        const ev = JSON.parse(line);
        if (ev.type === "sources") sources = ev.sources;
        else if (ev.type === "token") answer += ev.text;
        else if (ev.type === "help") help = ev.text;
        else if (ev.type === "error") answer += `\n\n⚠️ ${ev.text}`;
      }
      if (Date.now() - last > 80) { bot.innerHTML = markdown(answer); last = Date.now(); $("chat").scrollTop = $("chat").scrollHeight; }
    }
  } catch (e) {
    answer += `\n\n⚠️ ${e.message}`;
  }
  bot.classList.remove("typing");
  if (help) {
    bot.classList.add("help");
    bot.innerHTML = esc(help) + (sources.length ? "<p><strong>Here is what your lessons say:</strong></p>" : "") + sourcesHtml(sources).replace("<details", "<details open");
  } else {
    bot.innerHTML = markdown(answer) + sourcesHtml(sources) +
      '<div class="note">⚠️ AI answer: it can be wrong. Check it against your lesson.</div>';
    history.push({ role: "user", content: question }, { role: "assistant", content: answer });
    history = history.slice(-8);
  }
  renderMath(bot);
  $("chat").scrollTop = $("chat").scrollHeight;
  $("send").disabled = false;
}

// ---------- quiz ----------
async function makeQuiz() {
  const id = $("quizLesson").value;
  if (!id) return;
  const msg = $("quizMsg");
  msg.className = "msg";
  msg.textContent = "Making your quiz… a small model on a laptop can take a minute.";
  $("quizBtn").disabled = true;
  $("quizOut").innerHTML = "";
  try {
    const data = await api("/api/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lesson_id: id, count: +$("quizCount").value }),
    });
    msg.textContent = data.source === "ai"
      ? "⚠️ Made by the AI from your lesson. It can contain mistakes: check with the lesson."
      : `${data.help}\n\nOffline mode: fill-in-the-blank cards made from your lesson (no AI).`;
    const out = $("quizOut");
    let html = "";
    if (data.questions.length) {
      html += "<h3>Quiz</h3>" + data.questions.map((q, qi) => `
        <div class="q" data-answer="${q.answer}">
          <div><b>${qi + 1}.</b> ${markdown(q.question)}</div>
          ${q.choices.map((c, ci) => `<button class="choice" data-i="${ci}">${esc(c)}</button>`).join("")}
          <div class="note expl hidden">${esc(q.explanation)}</div>
        </div>`).join("");
    }
    if (data.flashcards.length) {
      html += "<h3>Flashcards <small class='hint'>(click to flip)</small></h3><div class='cards'>" +
        data.flashcards.map((c) => `<div class="card" data-front="${esc(c.front)}" data-back="${esc(c.back)}"><div>${esc(c.front)}</div></div>`).join("") + "</div>";
    }
    out.innerHTML = html || "<p class='hint'>Not enough text in this lesson to make questions.</p>";
    renderMath(out);
  } catch (e) {
    msg.className = "msg err";
    msg.textContent = e.message;
  }
  $("quizBtn").disabled = false;
}

// ---------- events ----------
document.addEventListener("click", async (e) => {
  const t = e.target.closest("button, .card");
  if (!t) return;
  if (t.classList.contains("tab")) {
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b === t));
    document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("hidden", p.id !== `tab-${t.dataset.tab}`));
  } else if (t.dataset.del) {
    const l = lessons.find((x) => x.id === t.dataset.del);
    if (l && confirm(`Remove “${l.title}” from your lessons?`)) {
      await api(`/api/lessons/${encodeURIComponent(l.id)}`, { method: "DELETE" });
      loadLessons(); refreshStatus();
    }
  } else if (t.classList.contains("choice")) {
    const q = t.closest(".q");
    if (q.dataset.done) return;
    q.dataset.done = "1";
    const right = +q.dataset.answer;
    q.querySelectorAll(".choice").forEach((b) => { if (+b.dataset.i === right) b.classList.add("right"); });
    if (+t.dataset.i !== right) t.classList.add("wrong");
    q.querySelector(".expl").classList.remove("hidden");
  } else if (t.classList.contains("card")) {
    const flipped = t.classList.toggle("flipped");
    t.firstElementChild.textContent = flipped ? t.dataset.back : t.dataset.front;
    renderMath(t);
  }
});

$("status").onclick = refreshStatus;
$("file").onchange = (e) => uploadFiles([...e.target.files]);
const drop = $("drop");
drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); uploadFiles([...e.dataTransfer.files]); });

$("pasteBtn").onclick = async () => {
  const msg = $("importMsg");
  try {
    const l = await api("/api/lessons/paste", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: $("pasteTitle").value, text: $("pasteText").value, subject: $("subject").value }),
    });
    msg.className = "msg";
    msg.textContent = `✅ ${l.title} (${l.chunks} passages)`;
    $("pasteTitle").value = ""; $("pasteText").value = "";
    loadLessons(); refreshStatus();
  } catch (e) { msg.className = "msg err"; msg.textContent = e.message; }
};

$("ask").onsubmit = (e) => {
  e.preventDefault();
  const q = $("question").value.trim();
  if (!q || $("send").disabled) return;
  $("question").value = "";
  ask(q);
};
$("question").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("ask").requestSubmit(); }
});

$("quizBtn").onclick = makeQuiz;

$("saveSettings").onclick = async () => {
  const msg = $("settingsMsg");
  try {
    await api("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_model: $("chatModel").value, embed_model: $("embedModel").value,
        use_embeddings: $("useEmb").checked, top_k: +$("topK").value, ollama_url: $("ollamaUrl").value,
      }),
    });
    msg.className = "msg"; msg.textContent = "Saved.";
    refreshStatus();
  } catch (e) { msg.className = "msg err"; msg.textContent = e.message; }
};
$("reindex").onclick = async () => {
  const msg = $("settingsMsg");
  msg.className = "msg"; msg.textContent = "Indexing… this can take a while the first time.";
  try {
    const d = await api("/api/reindex", { method: "POST" });
    msg.textContent = d.embedded_now ? `Indexed ${d.embedded_now} passages with ${d.settings.embed_model}.`
      : (d.ollama.embed_ready ? "Everything is already indexed." : "Search model not available: keyword search is used instead (that works fine too).");
  } catch (e) { msg.className = "msg err"; msg.textContent = e.message; }
};

refreshStatus();
loadLessons();
