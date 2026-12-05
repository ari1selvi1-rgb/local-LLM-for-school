// Local LLM for school, phone version. Everything runs on the device.
import { chunkPages } from "./chunking.js";
import { search, matchedTerms, fold } from "./retrieval.js";
import { buildMessages, quizMessages } from "./prompts.js";
import { cleanQuiz, offlineCards, parseJsonLoose } from "./quiz.js";
import { kindOf, titleFromName, decodeText, docxText, pdfPages, UserError, MAX_FILE_BYTES } from "./importers.js";
import { markdown, esc, highlight } from "./markdown.js";
import * as store from "./store.js";
import * as llm from "./llm.js";

export const APP_VERSION = "0.1.0";
const $ = (id) => document.getElementById(id);
const base = new URL("..", import.meta.url); // the app folder, works under any path (GitHub Pages)
const asset = (p) => new URL(p, base).href;

const state = {
  gpu: null, f16: true, modelKey: "small", engine: null, engineId: null, loading: false,
  downloaded: {}, lessons: [], selected: new Set(), history: [], busy: false,
};

// ---------- small helpers ----------
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const fmtMB = (mb) => (mb >= 1000 ? `${(mb / 1000).toFixed(1)} GB` : `${Math.round(mb)} MB`);
function setMsg(el, text, cls = "") { el.textContent = text; el.className = `msg ${cls}`; }

function showSheet(html) {
  $("sheetContent").innerHTML = html;
  $("sheet").classList.remove("hidden");
}
$("sheetClose").onclick = () => $("sheet").classList.add("hidden");
$("sheet").onclick = (e) => { if (e.target.id === "sheet") $("sheet").classList.add("hidden"); };

// ---------- tabs ----------
function showTab(name) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("hidden", p.id !== `tab-${name}`));
  if (name === "quiz") fillQuizLessons();
  if (name === "ai") renderAi();
}
document.querySelectorAll(".tab").forEach((t) => (t.onclick = () => showTab(t.dataset.tab)));

// ---------- status pill ----------
function updateStatus() {
  const pill = $("status");
  pill.className = "pill";
  if (state.loading) pill.textContent = "⏳ AI loading…";
  else if (state.engine) { pill.textContent = "🟢 AI ready"; pill.classList.add("ok"); }
  else if (state.gpu && !state.gpu.ok) { pill.textContent = "🔎 Search only"; pill.classList.add("bad"); }
  else if (state.gpu && state.downloaded[currentId()]) pill.textContent = "AI downloaded";
  else pill.textContent = "⬇️ Get the AI";
  $("ob-install")?.classList.toggle("done", isStandalone() || !isIOS());
  $("ob-ai")?.classList.toggle("done", !!state.engine || !!state.downloaded[currentId()]);
  $("ob-lessons")?.classList.toggle("done", state.lessons.length > 0);
}
$("status").onclick = () => showTab("ai");

const currentId = () => llm.modelId(state.modelKey, state.f16);

// ---------- install tip (iPhone/iPad in Safari, not yet on the home screen) ----------
async function setupInstallTip() {
  const hidden = await store.getSetting("hideInstallTip");
  if (isIOS() && !isStandalone() && !hidden) $("installTip").classList.remove("hidden");
  $("installTipClose").onclick = () => { $("installTip").classList.add("hidden"); store.setSetting("hideInstallTip", true); };
}

// ---------- AI tab ----------
function gpuMessage() {
  const g = state.gpu;
  if (!g) return "Checking your device…";
  if (g.ok) {
    return `<h3>✅ This device can run the AI</h3><p class="hint">It runs on your ${isIOS() ? "iPhone/iPad" : "device"}'s graphics chip (WebGPU)${g.mock ? " — test mode" : ""}.${g.f16 ? "" : " Using the compatible (f32) model build."}</p>`;
  }
  const how = isIOS()
    ? "Update your iPhone/iPad to <b>iOS 26 or newer</b> (Settings → General → Software Update), then open this app again."
    : "Use a recent Chrome or Edge on a computer or Android phone, or Safari 26 on Apple devices.";
  return `<h3>⚠️ The AI can't run in this browser</h3>
    <p class="hint">This browser has no WebGPU, which the AI needs. ${how}</p>
    <p class="hint">You can still use the app: questions show the matching parts of your lessons (search only), and you can make flashcards without AI.</p>`;
}

function renderAi() {
  $("gpuBox").innerHTML = gpuMessage();
  $("gpuBox").className = `card ${state.gpu && !state.gpu.ok ? "bad" : ""}`;
  const list = $("modelList");
  list.innerHTML = "";
  if (!state.gpu?.ok) { renderStorage(); return; }
  for (const m of Object.values(llm.MODELS)) {
    const id = llm.modelId(m.key, state.f16);
    const selected = state.modelKey === m.key;
    const running = state.engine && state.engineId === id;
    const have = state.downloaded[id];
    const div = document.createElement("div");
    div.className = `model ${selected ? "selected" : ""}`;
    div.innerHTML = `<div class="head"><h3>${esc(m.label)}${running ? '<span class="badge">running</span>' : have ? '<span class="badge">downloaded</span>' : ""}</h3>
      <span class="size">${fmtMB(m.downloadMB)} download</span></div>
      <p>${esc(m.detail)} Needs about ${fmtMB(m.memoryMB)} of memory while running.</p>`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = running ? "In use" : have ? "Use this AI" : `Download (${fmtMB(m.downloadMB)})`;
    btn.disabled = running || state.loading;
    btn.onclick = () => startModel(m.key, !have);
    div.append(btn);
    list.append(div);
  }
  renderStorage();
}

async function renderStorage() {
  let text = "";
  try {
    const est = await navigator.storage?.estimate?.();
    if (est) text = `Used by this app: ${fmtMB((est.usage || 0) / 1e6)}${est.quota ? ` (space allowed: ${fmtMB(est.quota / 1e6)})` : ""}.`;
  } catch { /* not available */ }
  $("storageInfo").textContent = `${text} Lessons: ${state.lessons.length}.`;
}

async function startModel(key, isDownload) {
  if (state.loading) return;
  if (isDownload) {
    const m = llm.MODELS[key];
    const conn = navigator.connection;
    const cell = conn && (conn.type === "cellular" || conn.saveData);
    if (!confirm(`Download the “${m.label}” AI (${fmtMB(m.downloadMB)})?\n\nUse Wi-Fi${cell ? " (you seem to be on mobile data!)" : ""}. This happens only once; after that it works offline.`)) return;
  }
  state.modelKey = key;
  await store.setSetting("modelKey", key);
  const id = currentId();
  state.loading = true; updateStatus(); renderAi();
  $("loadBox").classList.remove("hidden");
  $("loadText").textContent = "Starting…"; $("loadBar").value = 0;
  try {
    if (state.engine) { try { await state.engine.unload(); } catch { /* ignore */ } state.engine = null; }
    state.engine = await llm.loadEngine(id, (r) => {
      $("loadBar").value = r.progress ?? 0;
      $("loadText").textContent = friendlyProgress(r);
    });
    state.engineId = id;
    state.downloaded[id] = true;
    $("loadText").textContent = "✅ The AI is ready. It now works without internet.";
    $("loadBar").value = 1;
    // While we are on Wi-Fi anyway, also save the photo-reading files for offline use.
    navigator.serviceWorker?.controller?.postMessage("warm-lazy");
  } catch (e) {
    console.error(e);
    $("loadText").textContent = `❌ ${llm.explainError(e)}`;
    state.engine = null;
  } finally {
    state.loading = false; updateStatus(); renderAi();
  }
}

function friendlyProgress(r) {
  const t = String(r.text || "");
  const pct = Math.round((r.progress || 0) * 100);
  if (/Fetching param cache|Loading model from cache|fetch/i.test(t)) {
    const mb = t.match(/(\d+)MB (?:fetched|loaded)/);
    return `${/cache\[/.test(t) && !/Fetching/.test(t) ? "Loading" : "Downloading"} the AI… ${pct}%${mb ? ` (${mb[1]} MB)` : ""}`;
  }
  if (/shader|compil/i.test(t)) return `Preparing the AI for your device… ${pct}%`;
  return `${t.slice(0, 120)}${pct ? ` (${pct}%)` : ""}`;
}

$("deleteModel").onclick = async () => {
  const ids = Object.values(llm.MODELS).map((m) => llm.modelId(m.key, state.f16)).filter((id) => state.downloaded[id]);
  if (!ids.length) { alert("No AI is downloaded."); return; }
  if (!confirm("Delete the downloaded AI from this device? You can download it again later.")) return;
  if (state.engine) { try { await state.engine.unload(); } catch { /* ignore */ } state.engine = null; }
  for (const id of ids) { await llm.deleteDownloaded(id); state.downloaded[id] = false; }
  updateStatus(); renderAi();
};
$("wipeAll").onclick = async () => {
  if (!confirm("Delete ALL lessons and settings from this device? This cannot be undone.")) return;
  await store.wipeEverything();
  state.selected.clear(); state.history = [];
  await refreshLessons();
  alert("Your lessons and settings were deleted. (The downloaded AI is kept; use “Delete downloaded AI” to remove it too.)");
};

// ---------- lessons ----------
async function refreshLessons() {
  state.lessons = await store.listLessons();
  for (const id of [...state.selected]) if (!state.lessons.some((l) => l.id === id)) state.selected.delete(id);
  const ul = $("lessons");
  ul.innerHTML = "";
  if (!state.lessons.length) ul.innerHTML = '<li class="hint">No lessons yet. Add a PDF, a Word file, a photo of your notes or paste text.</li>';
  for (const l of state.lessons) {
    const li = document.createElement("li");
    li.innerHTML = `<label class="switch" title="Ask only about selected lessons"><input type="checkbox" ${state.selected.has(l.id) ? "checked" : ""}><span></span></label>
      <div class="info"><div class="t">${esc(l.title)}</div><div class="s">${esc([l.subject, l.source, `${l.pages} page${l.pages === 1 ? "" : "s"}`, `${l.chunkCount} passages`].filter(Boolean).join(" · "))}</div></div>
      <button type="button" class="lesson-del" aria-label="Delete ${esc(l.title)}">🗑️</button>`;
    li.querySelector("input").onchange = (e) => { e.target.checked ? state.selected.add(l.id) : state.selected.delete(l.id); };
    li.querySelector(".lesson-del").onclick = async () => {
      if (!confirm(`Delete “${l.title}”?`)) return;
      await store.deleteLesson(l.id);
      state.selected.delete(l.id);
      refreshLessons();
    };
    ul.append(li);
  }
  updateStatus();
}

let pdfjs = null, mammothP = null, tesseractP = null;
async function getPdfjs() {
  if (!pdfjs) {
    pdfjs = await import(asset("vendor/pdfjs/pdf.min.mjs"));
    pdfjs.GlobalWorkerOptions.workerSrc = asset("vendor/pdfjs/pdf.worker.min.mjs");
  }
  return pdfjs;
}
function loadScript(src, globalName) {
  return new Promise((resolve, reject) => {
    if (window[globalName]) return resolve(window[globalName]);
    const s = document.createElement("script");
    s.src = src; s.onload = () => resolve(window[globalName]); s.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.append(s);
  });
}
const getMammoth = () => (mammothP ||= loadScript(asset("vendor/mammoth/mammoth.browser.min.js"), "mammoth"));
const getTesseract = () => (tesseractP ||= loadScript(asset("vendor/tesseract/tesseract.min.js"), "Tesseract"));

/** Read a photo of notes with OCR (Tesseract), fully on the device. */
async function ocrImage(file, onProgress) {
  const Tesseract = await getTesseract();
  const langs = $("ocrLangSel").value;
  const worker = await Tesseract.createWorker(langs.split("+"), 1, {
    workerPath: asset("vendor/tesseract/worker.min.js"),
    corePath: asset("vendor/tesseract/core/"),
    langPath: asset("vendor/tesseract/lang"),
    workerBlobURL: false,
    gzip: true,
    cacheMethod: "none", // our service worker already keeps these files offline
    logger: (m) => { if (m.status === "recognizing text") onProgress?.(m.progress); },
  });
  try {
    const bitmap = await downscale(file);
    const { data } = await worker.recognize(bitmap);
    return data.text || "";
  } finally {
    await worker.terminate();
  }
}

/** Phone photos are huge; 2000 px on the long side is plenty for OCR and saves memory. */
async function downscale(file) {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close?.();
    return c;
  } catch {
    return file; // let Tesseract try the original
  }
}

async function importOne(file, msg) {
  if (file.size > MAX_FILE_BYTES) throw new UserError(`${file.name}: file is too big (max 40 MB).`);
  const kind = kindOf(file.name, file.type);
  let pages;
  let source = kind;
  if (kind === "pdf") {
    const lib = await getPdfjs();
    pages = await pdfPages(lib, await file.arrayBuffer(), (i, n) => setMsg(msg, `Reading ${file.name}: page ${i}/${n}…`));
    if (pages.reduce((a, p) => a + p.text.trim().length, 0) < 20) {
      throw new UserError(`${file.name}: this PDF has no text (it is probably scanned). Take photos of the pages and use “Photo of notes”.`);
    }
    source = "PDF";
  } else if (kind === "docx") {
    pages = [{ page: null, text: await docxText(await getMammoth(), await file.arrayBuffer()) }];
    source = "Word";
  } else if (kind === "text") {
    pages = [{ page: null, text: decodeText(new Uint8Array(await file.arrayBuffer())) }];
    source = "text";
  } else if (kind === "image") {
    setMsg(msg, `Reading the photo ${file.name}… (first time can take a minute)`);
    const text = await ocrImage(file, (p) => setMsg(msg, `Reading the photo ${file.name}… ${Math.round(p * 100)}%`));
    pages = [{ page: null, text }];
    source = "photo";
  } else {
    throw new UserError(`${file.name}: this file type is not supported. Use PDF, Word (.docx), text or a photo.`);
  }
  return saveLesson(titleFromName(file.name), source, pages);
}

async function saveLesson(title, source, pages) {
  const chunks = chunkPages(pages);
  if (!chunks.length) throw new UserError(`${title}: no readable text found.`);
  return store.addLesson({ title, subject: $("subject").value.trim(), source, pages, chunks });
}

async function importFiles(files) {
  const msg = $("importMsg");
  const done = [], failed = [];
  for (const file of files) {
    setMsg(msg, `Reading ${file.name}…`);
    try { const l = await importOne(file, msg); done.push(`${l.title} (${l.chunkCount} passages)`); }
    catch (e) { console.error(e); failed.push(e instanceof UserError ? e.message : `${file.name}: ${e.message || e}`); }
  }
  const lines = [];
  if (done.length) lines.push(`✅ Added: ${done.join(", ")}`);
  if (failed.length) lines.push(...failed.map((f) => `❌ ${f}`));
  setMsg(msg, lines.join("\n"), failed.length ? "bad" : "ok");
  await refreshLessons();
}
$("fileInput").onchange = (e) => { importFiles([...e.target.files]); e.target.value = ""; };
$("photoInput").onchange = (e) => { importFiles([...e.target.files]); e.target.value = ""; };
$("pasteOpen").onclick = () => { $("pasteBox").classList.remove("hidden"); $("pasteTitle").focus(); };
$("pasteCancel").onclick = () => $("pasteBox").classList.add("hidden");
$("pasteAdd").onclick = async () => {
  const text = $("pasteText").value;
  const title = $("pasteTitle").value.trim() || `Notes ${new Date().toLocaleDateString()}`;
  try {
    const l = await saveLesson(title, "notes", [{ page: null, text }]);
    setMsg($("importMsg"), `✅ Added: ${l.title} (${l.chunkCount} passages)`, "ok");
    $("pasteText").value = ""; $("pasteTitle").value = ""; $("pasteBox").classList.add("hidden");
    refreshLessons();
  } catch (e) { setMsg($("importMsg"), `❌ ${e.message}`, "bad"); }
};

// ---------- ask ----------
function addBubble(cls, html) {
  $("emptyChat")?.remove();
  const div = document.createElement("div");
  div.className = `bubble ${cls}`;
  div.innerHTML = html;
  $("chat").append(div);
  div.scrollIntoView({ block: "end", behavior: "smooth" });
  return div;
}

function whereOf(p) {
  return [p.lessonTitle, p.page ? `page ${p.page}` : "", p.heading ? `“${p.heading}”` : ""].filter(Boolean).join(", ");
}

function sourcesHtml(passages, terms) {
  if (!passages.length) return "";
  const items = passages.map((p, i) => `<div class="src" id="src-${i + 1}"><b>[${i + 1}] ${esc(whereOf(p))}</b>${terms ? highlight(p.text, terms, fold) : `<div class="src-md">${markdown(p.text)}</div>`}</div>`).join("");
  return `<details class="sources"><summary>📖 From your lessons (${passages.length})</summary>${items}</details>`;
}

async function relevantPassages(question) {
  let chunks = await store.allChunks();
  if (state.selected.size) chunks = chunks.filter((c) => state.selected.has(c.lessonId));
  return search(chunks, question, { k: 3 });
}

const mode = () => document.querySelector('input[name="mode"]:checked').value;

async function ask(question) {
  state.busy = true; setSend(true);
  addBubble("user", esc(question));
  const passages = await relevantPassages(question);

  if (!state.engine) {
    // search-only answer
    const terms = matchedTerms(question);
    let html;
    if (passages.length) {
      html = `<p>${state.gpu?.ok ? "The AI is not started yet, so here is" : "AI is not available on this device, so here is"} what your lessons say:</p>`
        + passages.map((p, i) => `<div class="src"><b>[${i + 1}] ${esc(whereOf(p))}</b>${highlight(p.text, terms, fold)}</div>`).join("");
    } else {
      html = state.lessons.length ? "<p>I found nothing in your lessons that matches. Try other words.</p>" : "<p>You have no lessons yet. Add some in the <b>Lessons</b> tab.</p>";
    }
    if (state.gpu?.ok) html += `<p class="meta">Tip: ${state.downloaded[currentId()] ? "start" : "download"} the AI in the <b>AI</b> tab to get real explanations.</p>`;
    addBubble("ai", html);
    state.busy = false; setSend(false);
    return;
  }

  const bubble = addBubble("ai typing", "");
  const messages = buildMessages(question, passages, mode(), state.history);
  let text = "";
  let frame = 0;
  const t0 = performance.now();
  try {
    text = await llm.streamChat(state.engine, messages, (full) => {
      text = full;
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        bubble.innerHTML = markdown(text);
        const chat = $("chat");
        if (chat.scrollHeight - chat.scrollTop - chat.clientHeight < 160) chat.scrollTop = chat.scrollHeight;
      });
    });
  } catch (e) {
    console.error(e);
    text += `\n\n⚠️ ${llm.explainError(e)}`;
  }
  cancelAnimationFrame(frame);
  bubble.classList.remove("typing");
  const secs = ((performance.now() - t0) / 1000).toFixed(0);
  bubble.innerHTML = markdown(text || "(no answer)") + sourcesHtml(passages) + `<div class="meta">On-device AI · ${secs}s · check important answers</div>`;
  bubble.querySelectorAll(".cite").forEach((b) => (b.onclick = () => {
    const d = bubble.querySelector("details"); if (d) { d.open = true; bubble.querySelector(`#src-${b.dataset.cite}`)?.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }));
  state.history.push({ role: "user", content: question }, { role: "assistant", content: text });
  state.busy = false; setSend(false);
}

function setSend(busy) {
  const b = $("send");
  b.classList.toggle("stop", busy && !!state.engine);
  b.textContent = busy && state.engine ? "■" : "➤";
  b.setAttribute("aria-label", busy && state.engine ? "Stop" : "Send");
}

$("ask").onsubmit = (e) => {
  e.preventDefault();
  if (state.busy) { state.engine?.interruptGenerate?.(); return; }
  const q = $("question").value.trim();
  if (!q) return;
  $("question").value = ""; autosize();
  ask(q);
};
function autosize() { const t = $("question"); t.style.height = "auto"; t.style.height = `${Math.min(t.scrollHeight, 140)}px`; }
$("question").addEventListener("input", autosize);
$("question").addEventListener("keydown", (e) => {
  // On a computer: Enter sends, Shift+Enter makes a new line. On phones the keyboard's Send/return key adds a line.
  if (e.key === "Enter" && !e.shiftKey && !isIOS() && matchMedia("(pointer: fine)").matches) { e.preventDefault(); $("ask").requestSubmit(); }
});

// ---------- quiz ----------
function fillQuizLessons() {
  const sel = $("quizLesson");
  const keep = sel.value;
  sel.innerHTML = state.lessons.length ? state.lessons.map((l) => `<option value="${esc(l.id)}">${esc(l.title)}</option>`).join("") : "<option value=''>No lessons yet</option>";
  if (keep && state.lessons.some((l) => l.id === keep)) sel.value = keep;
  $("quizAi").disabled = !state.engine;
  $("quizAi").title = state.engine ? "" : "Start the AI first (AI tab)";
}

function renderQuiz(quiz) {
  const out = $("quizOut");
  out.innerHTML = "";
  quiz.questions.forEach((q, qi) => {
    const div = document.createElement("div");
    div.className = "q";
    div.innerHTML = `<div><b>${qi + 1}.</b> ${markdown(q.question)}</div><div class="choices"></div><div class="expl hidden">${markdown(q.explanation)}</div>`;
    q.choices.forEach((c, ci) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "choice"; b.innerHTML = markdown(c);
      b.onclick = () => {
        div.querySelectorAll(".choice").forEach((x, xi) => { x.disabled = true; if (xi === q.answer) x.classList.add("right"); });
        if (ci !== q.answer) b.classList.add("wrong");
        div.querySelector(".expl").classList.remove("hidden");
      };
      div.querySelector(".choices").append(b);
    });
    out.append(div);
  });
  if (quiz.flashcards.length) {
    const h = document.createElement("h3"); h.textContent = "Flashcards (tap to flip)"; h.style.marginTop = "14px";
    const grid = document.createElement("div"); grid.className = "cards";
    for (const c of quiz.flashcards) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "flash";
      b.innerHTML = `<div class="inner"><div class="face front">${markdown(c.front)}</div><div class="face back">${markdown(c.back)}</div></div>`;
      b.onclick = () => b.classList.toggle("flipped");
      grid.append(b);
    }
    out.append(h, grid);
  }
}

async function currentQuizLesson() {
  const id = $("quizLesson").value;
  if (!id) { setMsg($("quizMsg"), "Add a lesson first (Lessons tab).", "bad"); return null; }
  return store.getLesson(id);
}

$("quizOffline").onclick = async () => {
  const l = await currentQuizLesson(); if (!l) return;
  const cards = offlineCards(l.text, Number($("quizCount").value));
  if (!cards.length) { setMsg($("quizMsg"), "This lesson is too short to make flashcards.", "bad"); return; }
  setMsg($("quizMsg"), `${cards.length} fill-in-the-blank cards, made without AI.`, "ok");
  renderQuiz({ questions: [], flashcards: cards });
};

$("quizAi").onclick = async () => {
  if (!state.engine) { setMsg($("quizMsg"), "Start the AI first (AI tab), or use flashcards without AI.", "bad"); return; }
  if (state.busy) { setMsg($("quizMsg"), "Wait until the current answer is finished.", "bad"); return; }
  const l = await currentQuizLesson(); if (!l) return;
  const n = Number($("quizCount").value);
  state.busy = true; $("quizAi").disabled = true;
  setMsg($("quizMsg"), "✨ The AI is writing your quiz… (can take a minute on a phone)");
  try {
    const raw = await llm.jsonChat(state.engine, quizMessages(l.title, l.text, n));
    const quiz = cleanQuiz(parseJsonLoose(raw), n);
    if (!quiz.questions.length && !quiz.flashcards.length) throw new Error("the AI did not give a usable quiz");
    setMsg($("quizMsg"), `${quiz.questions.length} questions, ${quiz.flashcards.length} flashcards. Made by AI: check them!`, "ok");
    renderQuiz(quiz);
  } catch (e) {
    console.error(e);
    const cards = offlineCards(l.text, n);
    setMsg($("quizMsg"), `The AI quiz failed (${e.message || e}). Here are flashcards made without AI instead.`, "bad");
    renderQuiz({ questions: [], flashcards: cards });
  } finally { state.busy = false; $("quizAi").disabled = false; }
};

// ---------- start ----------
async function registerSW() {
  if (!("serviceWorker" in navigator) || new URLSearchParams(location.search).has("no-sw")) return;
  try { await navigator.serviceWorker.register(asset("sw.js"), { scope: asset("./") }); }
  catch (e) { console.warn("Offline mode not available:", e); }
}

async function init() {
  $("version").textContent = APP_VERSION;
  registerSW();
  setupInstallTip();
  state.modelKey = (await store.getSetting("modelKey")) || "small";
  await refreshLessons();
  state.gpu = await llm.checkWebGPU();
  state.f16 = state.gpu.f16 !== false;
  updateStatus();
  if (state.gpu.ok) {
    for (const m of Object.values(llm.MODELS)) {
      const id = llm.modelId(m.key, state.f16);
      state.downloaded[id] = await llm.isDownloaded(id);
    }
    updateStatus();
    // The model is already on the phone: start it in the background so the first answer is quick.
    if (state.downloaded[currentId()]) startModel(state.modelKey, false);
  }
  renderAi();
  document.documentElement.dataset.ready = "1";
}
init();
window.__app = { state, ask, importFiles, showTab };
