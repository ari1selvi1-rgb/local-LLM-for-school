// Local LLM for school, phone version. Everything runs on the device.
import { chunkPages } from "./chunking.js";
import { search, matchedTerms, fold } from "./retrieval.js";
import { buildMessages, nativeMessages, quizMessages, GEN, GEN_RETRY, GEN_CARD, isRepeat, isLooping, trimLoop, explainMessages, explainOk, GEN_EXPLAIN, GEN_EXPLAIN_RETRY, GEN_EXPLAIN_LOOP, GEN_LOOP, sizeOf, genFor, isDegenerate, correctionMessages } from "./prompts.js";
import { asksHow, bestHowSection, practiceHead, findCard, nearestCards, nextSection, focusedPart, isAnaphoric, pointsBack, ASKS_VALUE, renderCard, cardMeta, cardFacts, cardHistoryText, groundedCheck, cardsBySubject, cardTitle, searchCards, SUBJECTS, CARDS } from "./knowledge.js";
import { solveMath, renderSolution, factsFor, contradicts } from "./mathengine.js";
import { solvePhysics, renderPhysics } from "./physics.js";
import { checkAi, numbersOk } from "./aicheck.js";
import { DEVICES, TIERS, deviceById, guessDevice, tierOf, modelsForTier, guardModel, mustUnloadForOcr, migrateSettings } from "./devices.js";
import { attachKind, attachError, cleanOcr, solveFromText, combinedQuestion, ocrLangsFor, MAX_PDF_PAGES, MAX_OCR_PDF_PAGES, wantsCorrection, correctionBody, ocrQuality } from "./attach.js";
import { createBooks, MAX_BOOK_BYTES } from "./bookui.js";
import { chunkSection, mapMessages, reduceMessages, mergeMessages, groupPartials, partialOk, unknownNames, questionMessages, GEN_MAP, GEN_REDUCE, GEN_ANSWER, trimRepeatedSections, summarizeBeats, unknownNumbers } from "./bookmode.js";
import { BUILD } from "./build.js";
import { FEEDBACK_EMAIL, fbT, fbLang, techInfo, composeFeedback } from "./feedback.js";
import { cleanQuiz, offlineCards, parseJsonLoose } from "./quiz.js";
import { kindOf, titleFromName, decodeText, docxText, pdfPages, UserError, MAX_FILE_BYTES } from "./importers.js";
import { markdown, esc, highlight } from "./markdown.js";
import * as store from "./store.js";
import * as llm from "./llm.js";
import { tr, langFrom, errorKey, errorDetail } from "./errors.js";
import { detectLanguage } from "./lang.js";

export const APP_VERSION = "0.8.0";
const $ = (id) => document.getElementById(id);
const base = new URL("..", import.meta.url); // the app folder, works under any path (GitHub Pages)
const asset = (p) => new URL(p, base).href;

const state = {
  gpu: null, f16: true, modelKey: "small", engine: null, engineId: null, loading: false,
  downloaded: {}, lessons: [], selected: new Set(), history: [], busy: false,
  lang: langFrom(typeof navigator !== "undefined" ? navigator.language : "en"), // language of error messages
  autoReloads: 0, lastMath: null, lastPhys: null, swBuild: null, reloadWhenIdle: false, convLang: null, lastCard: null,
  deviceId: null, explainMode: false, lastAiError: null,
};
const isFree = (key = state.modelKey) => !!llm.MODELS[key]?.free; // models trusted to answer without a lesson card
// v0.8.0: fine-tuned Asai weights that learnt the lessons: they answer from their own weights (no lesson text in the prompt)
const isNative = (key = state.modelKey) => llm.isNativeKey(key);
/** v0.6.0: answer size of the chosen model ("s" 0.5B, "m" 1.5B / 0.8B, "l" 4B): longer, structured answers for bigger models. */
const ansSize = () => sizeOf(state.modelKey);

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
  if (name === "ai") { renderAi(); renderFeedbackEntry(); }
  if (name === "feedback") renderFeedback();
}
document.querySelectorAll(".tab").forEach((t) => (t.onclick = () => showTab(t.dataset.tab)));

// ---------- status pill ----------
const cached = (key = state.modelKey) => !!(state.downloaded[llm.modelId(key, true)] || state.downloaded[llm.modelId(key, false)]);
function updateStatus() {
  const pill = $("status");
  pill.className = "pill";
  const kind = llm.statusKind({ loading: state.loading, loaded: !!state.engine, gpuOk: state.gpu ? state.gpu.ok : undefined, downloaded: cached() });
  // "Ready" only when the model is really in memory in this session, never just because it is on disk.
  if (kind === "loading") pill.textContent = "Loading AI…"; // the app chrome is English; chat messages follow the question's language
  else if (kind === "ready") { pill.textContent = "AI ready"; pill.classList.add("ok"); }
  else if (kind === "nogpu") { pill.textContent = "Search only"; pill.classList.add("bad"); }
  else if (kind === "downloaded") pill.textContent = "AI downloaded";
  else pill.textContent = "Get the AI";
  pill.dataset.kind = kind;
  $("ob-install")?.classList.toggle("done", isStandalone() || !isIOS());
  $("ob-ai")?.classList.toggle("done", !!state.engine || cached());
  $("ob-lessons")?.classList.toggle("done", state.lessons.length > 0);
}
$("status").onclick = () => showTab("ai");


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
    return `<h3>This device can run the AI</h3><p class="hint">It runs on your ${isIOS() ? "iPhone/iPad" : "device"}'s graphics chip (WebGPU)${g.mock ? " — test mode" : ""}.${g.f16 ? "" : " Using the compatible (f32) model build."}</p>`;
  }
  const how = isIOS()
    ? "Update your iPhone/iPad to <b>iOS 26 or newer</b> (Settings → General → Software Update), then open this app again."
    : "Use a recent Chrome or Edge on a computer or Android phone, or Safari 26 on Apple devices.";
  return `<h3>The AI can't run in this browser</h3>
    <p class="hint">This browser has no WebGPU, which the AI needs. ${how}</p>
    <p class="hint">You can still use the app: questions show the matching parts of your lessons (search only), and you can make flashcards without AI.</p>`;
}

function renderAi() {
  renderFeedbackEntry();
  $("gpuBox").innerHTML = gpuMessage();
  $("gpuBox").className = `card ${state.gpu && !state.gpu.ok ? "bad" : ""}`;
  const list = $("modelList");
  list.innerHTML = "";
  renderDevice();
  if (!state.gpu?.ok) { renderStorage(); return; }
  const tier = currentTier();
  const { shown, hidden } = modelsForTier(tier, llm.MODELS);
  for (const key of shown) {
    const m = llm.MODELS[key];
    const selected = state.modelKey === m.key;
    const running = !!state.engine && llm.keyFromId(state.engineId) === m.key;
    const have = cached(m.key);
    const div = document.createElement("div");
    div.className = `model ${selected ? "selected" : ""}`;
    div.dataset.key = m.key;
    div.innerHTML = `<div class="head"><h3>${esc(m.label)}${running ? '<span class="badge">running</span>' : have ? '<span class="badge">downloaded</span>' : ""}${m.experimental ? '<span class="badge">experimental</span>' : ""}</h3>
      <span class="size">${fmtMB(m.downloadMB)} download</span></div>
      <p>${esc(m.detail)} ${esc(m.params)} parameters. Needs about ${fmtMB(m.memoryMB)} of memory while running.</p>`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = running ? "In use" : have ? "Use this AI" : `Download (${fmtMB(m.downloadMB)})`;
    btn.disabled = running || state.loading;
    btn.onclick = () => userStartModel(m.key, !have);
    div.append(btn);
    list.append(div);
  }
  for (const { key, why } of hidden) {
    const m = llm.MODELS[key];
    const div = document.createElement("div");
    div.className = "model unavailable";
    div.dataset.key = key;
    div.innerHTML = `<div class="head"><h3>${esc(m.label)}</h3><span class="size">${esc(m.params)}</span></div><p class="hidden-why">${esc(why)}</p>`;
    list.append(div);
  }
  renderStorage();
}

// ---------- device picker (v0.6): which AI sizes fit this device ----------
const screenGuess = () => guessDevice({ width: screen.width, height: screen.height, ios: isIOS(), touch: navigator.maxTouchPoints || 0 });
function currentTier() {
  if (state.deviceId) return tierOf(state.deviceId, { ios: isIOS() });
  if (!isIOS()) return TIERS.computer;
  const g = screenGuess();
  return g.tier ? TIERS[g.tier] : TIERS.unknown;
}
function renderDevice() {
  const sel = $("deviceSel");
  if (!sel) return;
  if (!sel.options.length) {
    const groups = { iPhone: DEVICES.filter((d) => d.id.startsWith("iphone")), iPad: DEVICES.filter((d) => d.id.startsWith("ipad")), Other: DEVICES.filter((d) => d.id === "computer") };
    sel.innerHTML = `<option value="">Choose your device…</option>` + Object.entries(groups).map(([g, list]) => `<optgroup label="${g}">${list.map((d) => `<option value="${d.id}">${esc(d.name)}${d.ramGB ? ` (${d.ramGB} GB)` : ""}</option>`).join("")}</optgroup>`).join("");
    sel.onchange = () => chooseDevice(sel.value || null);
  }
  sel.value = state.deviceId || "";
  const tier = currentTier();
  const d = deviceById(state.deviceId);
  let note;
  if (d) note = `${d.name}${d.ramGB ? ` · ${d.ramGB} GB of RAM` : ""}. ${tier.note}`;
  else {
    const g = screenGuess();
    const names = g.candidates.map((c) => deviceById(c)?.name).filter(Boolean);
    note = names.length ? `From the screen size this could be: ${names.join(", ")}.${g.tier ? ` They all get the same AI sizes. ${tier.note}` : " Please choose."}` : tier.note;
  }
  $("deviceNote").textContent = note;
  $("deviceBox").dataset.tier = tier.key;
}
/** v0.6.1: an iPhone (not an iPad / computer): the bigger AIs load with the smaller iPhone memory settings. */
function syncPhone() { const k = currentTier().key; llm.setPhone(isIOS() && k !== "ipad" && k !== "computer"); }
async function chooseDevice(id) {
  state.deviceId = deviceById(id) ? id : null;
  syncPhone();
  store.setSetting("deviceId", state.deviceId).catch(() => {});
  const tier = currentTier();
  if (!tier.models.includes(state.modelKey)) {
    // The model in use is too big for this device: back to the small one (and free its memory now).
    if (state.engine) await llm.unloadSession();
    state.modelKey = "small";
    store.setSetting("modelKey", "small").catch(() => {});
    setMsg($("aiMsg"), "This device can't run the AI you had chosen, so the app switched to the small one.", "");
  }
  updateStatus(); renderAi();
}

async function renderStorage() {
  let text = "";
  try {
    const est = await navigator.storage?.estimate?.();
    if (est) text = `Used by this app: ${fmtMB((est.usage || 0) / 1e6)}${est.quota ? ` (space allowed: ${fmtMB(est.quota / 1e6)})` : ""}.`;
  } catch { /* not available */ }
  $("storageInfo").textContent = `${text} Lessons: ${state.lessons.length}.`;
}

/** Show an error in a box: friendly text in the user's language, raw technical text behind "Details". */
function rememberAiError(e) {
  if (!e) return;
  state.lastAiError = { key: errorKey(e, { modelKey: state.modelKey }), detail: errorDetail(e).slice(0, 200), at: Date.now() };
}
function showFriendlyError(el, e, { retry } = {}) {
  console.error(e);
  rememberAiError(e);
  const key = errorKey(e, { modelKey: state.modelKey });
  el.className = "msg bad";
  el.textContent = "";
  const p = document.createElement("div");
  p.textContent = `${tr(key, state.lang)}`;
  const d = document.createElement("details");
  d.className = "err-details";
  d.innerHTML = `<summary>${esc(tr("err.details", state.lang))}</summary><pre></pre>`;
  d.querySelector("pre").textContent = errorDetail(e);
  el.append(p, d);
  if (retry) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = tr("err.retry", state.lang); b.onclick = retry;
    el.append(b);
  }
}

/** Load the cached/downloaded model into memory (or download it). Joins a load that is already running. */
let loadPromise = null;
async function startModel(key, { forceReload = false } = {}) {
  if (loadPromise && !forceReload) return loadPromise;
  state.modelKey = key;
  state.loading = true; // before any await, so the pill never flashes Ready/downloaded
  updateStatus(); renderAi();
  $("loadBox").classList.remove("hidden");
  $("loadText").textContent = tr("ui.loadingAi", state.lang); $("loadBar").value = 0;
  setMsg($("aiMsg"), "");
  store.setSetting("modelKey", key).catch(() => {});
  const work = (async () => {
    try {
      const id = await llm.resolveModelId(key, state.f16);
      // v0.8.0: on the phone already → "Loading from your phone", never "Downloading" (and nothing is downloaded)
      state.loadFromDisk = !!(state.downloaded[id] || await llm.isDownloaded(id));
      llm.keepStorage(); // ask iOS to keep the model (best effort)
      const engine = await llm.ensureEngine(id, { forceReload, onProgress: showLoadProgress });
      state.engine = engine; state.engineId = llm.currentEngineId();
      state.downloaded[state.engineId] = true; state.downloaded[id] = true;
      llm.rememberDownload(state.engineId || id);
      state.autoReloads = 0;
      $("loadText").textContent = "The AI is ready. It now works without internet.";
      $("loadBar").value = 1;
      // While we are on Wi-Fi anyway, also save the photo-reading files for offline use.
      navigator.serviceWorker?.controller?.postMessage("warm-lazy");
    } catch (e) {
      state.engine = null; state.engineId = null;
      if (String(e?.message) !== "cancelled") {
        $("loadText").textContent = "";
        $("loadBox").classList.add("hidden");
        showFriendlyError($("aiMsg"), e, { retry: () => startModel(key, { forceReload: true }) });
      }
    } finally {
      loadPromise = null;
      state.loading = llm.isLoading();
      updateStatus(); renderAi();
    }
  })();
  loadPromise = work;
  return work;
}

function showLoadProgress(r) {
  $("loadBar").value = r.progress ?? 0;
  $("loadText").textContent = friendlyProgress(r);
}

/** The user tapped a model button: confirm big downloads first. */
async function userStartModel(key, isDownload) {
  if (state.loading) return;
  const m = llm.MODELS[key];
  const f16 = state.gpu?.f16 !== false && state.f16 !== false;
  const guard = guardModel(currentTier(), m, { f16 });
  if (!guard.ok) {
    alert(guard.reason === "f32"
      ? `${m.label}: this device's graphics chip has no 16-bit mode, so this AI would need about ${fmtMB(m.memoryMB32)}: too much, iPadOS would close the app. Use a smaller AI.`
      : `${m.label}: too big for this device. iOS would close the app.`);
    return;
  }
  if (m.risky && !confirm(`${tr(/^ipad/.test(m.key) ? "model.bigWarnIpad" : "model.bigWarn", state.lang)}\n\n(${fmtMB(!f16 && m.memoryMB32 ? m.memoryMB32 : m.memoryMB)}${guard.atLimit ? " — at the limit of what this device allows: close other apps first" : ""})`)) return;
  if (isDownload) {
    const conn = navigator.connection;
    const cell = conn && (conn.type === "cellular" || conn.saveData);
    if (!confirm(`Download the “${m.label}” AI (${fmtMB(m.downloadMB)})?\n\nUse Wi-Fi${cell ? " (you seem to be on mobile data!)" : ""}. This happens only once; after that it works offline.`)) return;
  }
  if (state.engine && llm.keyFromId(state.engineId) !== key) await llm.unloadSession();
  return startModel(key);
}

// The AI is never started by itself (not at launch, not when the app comes back): only when you send a
// question or tap a model button. Loading it at launch is what turned an out-of-memory kill into a crash
// loop on iPhone ("A problem repeatedly occurred") in Local Friend 0.1.3.
function watchLifecycle() {
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    // Coming back: the engine may be gone. It is reloaded when you next ask, not now (no memory spike on resume).
    if (hiddenAt && Date.now() - hiddenAt > 3000) llm.markSuspect();
  });
  // A normal close or navigation is not a crash: remove the crash note.
  window.addEventListener("pagehide", () => { llm.markSuspect(); llm.clearCrash(); });
  window.addEventListener("freeze", () => llm.markSuspect());
  window.addEventListener("pageshow", (e) => { if (e.persisted) llm.markSuspect(); });
}

// ---------- safe mode after a crash ----------
function showSafeMode(crashed) {
  llm.clearCrash(); // shown once; the next open is normal (the AI still waits for you)
  const bigCrash = !!crashed.id && !!llm.keyFromId(crashed.id) && llm.keyFromId(crashed.id) !== "small";
  if (bigCrash) { state.modelKey = "small"; store.setSetting("modelKey", "small").catch(() => {}); }
  const L = state.lang;
  $("safeTitle").textContent = tr("safe.title", L);
  $("safeText").textContent = tr(bigCrash ? "safe.textBig" : "safe.text", L);
  $("safeRetry").textContent = tr("safe.retry", L);
  $("safeDelete").textContent = tr("safe.delete", L);
  $("safeRescue").textContent = tr("safe.rescue", L);
  $("safeBox").classList.remove("hidden");
  document.body.dataset.safe = "1";
  $("safeRetry").onclick = () => { $("safeBox").classList.add("hidden"); startModel("small"); };
  $("safeDelete").onclick = async () => {
    $("safeDelete").disabled = true;
    for (const key of Object.keys(llm.MODELS)) {
      for (const f16 of [true, false]) {
        const mid = llm.modelId(key, f16);
        try { await llm.deleteDownloaded(mid); } catch { /* not there */ }
        state.downloaded[mid] = false;
      }
    }
    setMsg($("safeMsg"), tr("safe.deleted", L), "ok");
    $("safeRetry").classList.add("hidden");
    updateStatus(); renderAi();
  };
}

function friendlyProgress(r) { return llm.progressLabel(r.text, r.progress, state.loadFromDisk); }

$("deleteModel").onclick = async () => {
  const keys = Object.keys(llm.MODELS).filter((k) => cached(k));
  if (!keys.length) { alert("No AI is downloaded."); return; }
  if (!confirm("Delete the downloaded AI from this device? You can download it again later.")) return;
  await llm.unloadSession();
  for (const k of keys) { await llm.deleteDownloaded(llm.modelId(k, state.f16)); state.downloaded[llm.modelId(k, true)] = false; state.downloaded[llm.modelId(k, false)] = false; }
  updateStatus(); renderAi();
};
$("wipeAll").onclick = async () => {
  if (!confirm("Delete ALL lessons and settings from this device? This cannot be undone.")) return;
  await store.wipeEverything();
  state.selected.clear(); state.history = []; state.lastMath = null; state.lastPhys = null; state.lastCard = null;
  await refreshLessons();
  alert("Your lessons and settings were deleted. (The downloaded AI is kept; use “Delete downloaded AI” to remove it too.)");
};

// ---------- built-in lesson cards (Lessons tab) ----------
const packState = { subject: null, query: "" };
function packCardEl(c, lang, withSubject = false) {
  const cd = document.createElement("details");
  cd.className = "pack-card";
  cd.dataset.card = c.id;
  cd.innerHTML = `<summary>${esc(cardTitle(c, lang))}${withSubject ? ` <small class="pack-sub">${esc(SUBJECTS[c.s]?.[lang] || c.s)}</small>` : ""}</summary>`;
  cd.addEventListener("toggle", () => {
    if (cd.open && !cd.querySelector(".pack-body")) cd.insertAdjacentHTML("beforeend", `<div class="pack-body">${markdown(renderCard(c, lang).replace(/^[^\n]*\n\n/, ""))}</div>`);
  });
  return cd;
}
function renderPackList() {
  const box = $("pack");
  if (!box) return;
  const lang = cardLang(state.lang);
  box.textContent = "";
  const { subject, query } = packState;
  if (query.trim()) {
    const found = searchCards(query, subject);
    if (!found.length) {
      box.innerHTML = `<p class="hint pack-none">${esc(lang === "fr" ? "Aucune fiche trouvée." : "No card found.")}</p>`;
      return;
    }
    for (const c of found) box.append(packCardEl(c, lang, !subject));
    return;
  }
  for (const [s, cards] of Object.entries(cardsBySubject())) {
    if (subject && s !== subject) continue;
    const d = document.createElement("details");
    d.className = "pack-subject";
    d.dataset.subject = s;
    if (subject) d.open = true;
    d.innerHTML = `<summary>${esc(SUBJECTS[s]?.[lang] || s)} <small>${cards.length}</small></summary>`;
    for (const c of cards) d.append(packCardEl(c, lang));
    box.append(d);
  }
}
function renderPack() {
  const chips = $("packChips");
  if (!$("pack") || (chips && chips.childElementCount)) return;
  const lang = cardLang(state.lang);
  if (chips) {
    const by = cardsBySubject();
    const mk = (s, label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (s === packState.subject ? " on" : "");
      b.dataset.subject = s || "";
      b.textContent = label;
      b.setAttribute("aria-pressed", String(s === packState.subject));
      b.onclick = () => {
        packState.subject = s;
        for (const x of chips.children) { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); }
        renderPackList();
      };
      return b;
    };
    chips.append(mk(null, `${lang === "fr" ? "Toutes" : "All"} (${CARDS.length})`));
    for (const s of Object.keys(by)) chips.append(mk(s, `${SUBJECTS[s]?.[lang] || s} (${by[s].length})`));
  }
  const input = $("packSearch");
  if (input) {
    let timer = 0;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => { packState.query = input.value; renderPackList(); }, 120);
    });
  }
  renderPackList();
}

// ---------- lessons ----------
async function refreshLessons() {
  state.lessons = await store.listLessons();
  const bookList = await store.listBooks();
  state.hasBooks = bookList.length > 0;
  const bookOf = new Map(bookList.map((b) => [b.lessonId, b]));
  for (const id of [...state.selected]) if (!state.lessons.some((l) => l.id === id)) state.selected.delete(id);
  const ul = $("lessons");
  ul.innerHTML = "";
  if (!state.lessons.length) ul.innerHTML = '<li class="hint">No lessons yet. Add a PDF, a Word file, a photo of your notes or paste text.</li>';
  for (const l of state.lessons) {
    const li = document.createElement("li");
    li.innerHTML = `<label class="switch" title="Ask only about selected lessons"><input type="checkbox" ${state.selected.has(l.id) ? "checked" : ""}><span></span></label>
      <div class="info"><div class="t">${esc(l.title)}</div><div class="s">${esc([l.subject, l.source, `${l.pages} page${l.pages === 1 ? "" : "s"}`, `${l.chunkCount} passages`].filter(Boolean).join(" · "))}</div></div>
      ${bookOf.has(l.id) ? '<button type="button" class="lesson-chapters ghost">Chapters</button>' : ""}
      <button type="button" class="lesson-del" aria-label="Delete ${esc(l.title)}"><svg class="ico-svg ico-sm" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button>`;
    li.querySelector("input").onchange = (e) => { e.target.checked ? state.selected.add(l.id) : state.selected.delete(l.id); };
    li.querySelector(".lesson-del").onclick = async () => {
      if (!confirm(`Delete “${l.title}”?`)) return;
      await store.deleteLesson(l.id);
      state.selected.delete(l.id);
      refreshLessons();
    };
    ul.append(li);
    if (bookOf.has(l.id)) {
      const host = document.createElement("li");
      host.className = "book-host hidden";
      ul.append(host);
      li.querySelector(".lesson-chapters").onclick = async () => {
        if (!host.classList.contains("hidden")) { host.classList.add("hidden"); return; }
        host.classList.remove("hidden");
        await books.renderPanel(host, bookOf.get(l.id), l.title);
      };
    }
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

/** v0.6.2: the OCR's own confidence for the pages read for the current attachment (blurry handwriting ≈ 40-50). */
let ocrConfidences = [];
/** Read a photo of notes with OCR (Tesseract), fully on the device. */
async function ocrImage(file, onProgress, langs = $("ocrLangSel").value) {
  const Tesseract = await getTesseract();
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
    try {
      const { data } = await worker.recognize(bitmap);
      if (typeof data.confidence === "number" && (data.text || "").trim()) ocrConfidences.push(data.confidence); // v0.6.2
      return data.text || "";
    } finally {
      if (bitmap && "width" in bitmap && bitmap !== file) { bitmap.width = 0; bitmap.height = 0; } // free the canvas memory now
    }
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

// ---------- books (v0.5) ----------
/** One OCR worker for a whole scanned book (created once, one page at a time, canvases freed straight away: no memory pile-up). */
async function bookOcrWorker() {
  const Tesseract = await getTesseract();
  const langs = $("ocrLangSel").value;
  const worker = await Tesseract.createWorker(langs.split("+"), 1, {
    workerPath: asset("vendor/tesseract/worker.min.js"), corePath: asset("vendor/tesseract/core/"), langPath: asset("vendor/tesseract/lang"),
    workerBlobURL: false, gzip: true, cacheMethod: "none",
  });
  return {
    async recognize(pdfPage) {
      const v1 = pdfPage.getViewport({ scale: 1 });
      const scale = Math.min(2, 1800 / Math.max(v1.width, v1.height));
      const vp = pdfPage.getViewport({ scale });
      const c = document.createElement("canvas");
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      try {
        await pdfPage.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
        const { data } = await worker.recognize(c);
        return data.text || "";
      } finally { c.width = 0; c.height = 0; }
    },
    close: () => worker.terminate(),
  };
}
const books = createBooks({
  $, esc, markdown, store, setMsg, state,
  addRewriteButton: (out, s, chapterTitle) => addRewriteButton(out, s, chapterTitle),
});
async function importBooks(files) {
  const msg = $("importMsg");
  for (const file of files) {
    try {
      const { book } = await books.importBook(file, msg, {
        getPdfjs, ocrWorker: bookOcrWorker,
        confirmOcr: async (pages) => confirm(`This PDF is a scan (no text). Reading it needs OCR, about 10 seconds per page: ${pages} pages ≈ ${Math.ceil(pages * 10 / 60)} min. Keep the app open and the phone plugged in. Continue? (You can stop at any time; the pages read so far are kept.)`),
      });
      setMsg(msg, `Book added: ${book.title} — ${book.readPages} pages, ${book.chapters.length} chapters${book.note ? `\n${book.note}` : ""}${book.scanned ? "\n(scanned book, read with OCR)" : ""}`, "ok");
    } catch (e) { console.error(e); setMsg(msg, `${e instanceof UserError ? e.message : `${file.name}: ${e.message || e}`}`, "bad"); }
  }
  await refreshLessons();
}
$("bookInput").onchange = async (e) => {
  const files = [...e.target.files]; e.target.value = "";
  const f = files[0];
  if (!f) return;
  importBooks(files);
};

async function importFiles(files) {
  const msg = $("importMsg");
  const done = [], failed = [];
  for (const file of files) {
    setMsg(msg, `Reading ${file.name}…`);
    try { const l = await importOne(file, msg); done.push(`${l.title} (${l.chunkCount} passages)`); }
    catch (e) { console.error(e); failed.push(e instanceof UserError ? e.message : `${file.name}: ${e.message || e}`); }
  }
  const lines = [];
  if (done.length) lines.push(`Added: ${done.join(", ")}`);
  if (failed.length) lines.push(...failed.map((f) => `${f}`));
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
    setMsg($("importMsg"), `Added: ${l.title} (${l.chunkCount} passages)`, "ok");
    $("pasteText").value = ""; $("pasteTitle").value = ""; $("pasteBox").classList.add("hidden");
    refreshLessons();
  } catch (e) { setMsg($("importMsg"), `${e.message}`, "bad"); }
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
  return `<details class="sources"><summary>From your lessons (${passages.length})</summary>${items}</details>`;
}

async function relevantPassages(question) {
  let chunks = await store.allChunks();
  if (state.selected.size) chunks = chunks.filter((c) => state.selected.has(c.lessonId));
  return search(chunks, question, { k: 3 });
}

const mode = () => document.querySelector('input[name="mode"]:checked').value;

function searchOnlyHtml(passages, question, intro) {
  const terms = matchedTerms(question);
  let html;
  if (passages.length) {
    html = `<p>${intro} what your lessons say:</p>`
      + passages.map((p, i) => `<div class="src"><b>[${i + 1}] ${esc(whereOf(p))}</b>${highlight(p.text, terms, fold)}</div>`).join("");
  } else {
    html = state.lessons.length ? "<p>I found nothing in your lessons that matches. Try other words.</p>" : "<p>You have no lessons of your own yet. Send your course (PDF or photo) with the attach button below.</p>";
  }
  return html;
}

// v0.5.2: ONE box per answer for the AI explanation (a second tap used to add a second box, so the same error showed
// twice), and after the GPU stopped the AI ("device lost": already retried once in light mode) no button to tap again.
function explainBox(host) {
  let box = [...host.children].find((el) => el.classList.contains("ai-explain"));
  if (!box) { box = document.createElement("div"); box.className = "ai-explain"; host.append(box); }
  box.innerHTML = "";
  delete box.dataset.hidden;
  return box;
}
function explainFailed(e, box, button, lang) {
  rememberAiError(e);
  box.innerHTML = errorBubbleHtml(e, lang, "x").replace(/<button[\s\S]*<\/button>/, "");
  box.dataset.error = errorKey(e, { modelKey: state.modelKey });
  if (llm.isDeviceLost(e)) button?.remove();
  else if (button) button.disabled = false;
}

// v0.5.2: when the AI's explanation is not shown after an answer that is already complete and checked (a card, a
// calculation), say so quietly: a small grey line, not a big warning. The reason is kept (Details + this device's log).
const AI_OFF = {
  fr: { line: "IA indisponible pour cette question.", sub: "La réponse ci-dessus est complète et vérifiée.", why: "Pourquoi ?" },
  de: { line: "KI für diese Frage nicht verfügbar.", sub: "Die Antwort oben ist vollständig und geprüft.", why: "Warum?" },
  en: { line: "AI not available for this question.", sub: "The answer above is complete and checked.", why: "Why?" },
};
const AI_LOG = "school-ai-rejects";
function aiUnavailable(box, lang, reason, text = "", sub = "") {
  const t = AI_OFF[lang] || AI_OFF.en;
  const why = aiL(lang).garbage[reason] || reason;
  box.innerHTML = `<p class="meta ai-off">${esc(t.line)} ${esc(why)} ${esc(sub || t.sub)}</p>`;
  box.dataset.hidden = reason;
  try {
    const log = JSON.parse(localStorage.getItem(AI_LOG) || "[]").slice(-19);
    log.push({ t: Date.now(), build: BUILD, model: state.engineId || state.modelKey, reason, words: String(text).split(/\s+/).filter(Boolean).length, start: String(text).slice(0, 120) });
    localStorage.setItem(AI_LOG, JSON.stringify(log));
  } catch { /* ignore */ }
  console.info("AI answer not shown:", reason);
}

// v0.5.3 (ARI: "Don't suppress the AI's answer anymore"): the AI's answer is ALWAYS shown, labelled
// "🤖 IA (peut se tromper)". If the app's checks have doubts, a small amber note goes ABOVE it; nothing is hidden.
// Only truly empty / garbage output (blank, a lone word like "POURQUOI ?", the same words over and over) is not shown,
// and the reason is said.
const AI_LABEL = {
  fr: { title: "IA (peut se tromper)", doubtFree: "À vérifier : l'app a un doute sur cette réponse de l'IA (peut-être incomplète ou à côté de la question). Vérifie dans ton cours.", doubt: "À vérifier : la réponse de l'IA s'éloigne peut-être de la fiche.", doubtBook: "À vérifier : l'IA a peut-être ajouté des noms ou des faits qui ne sont pas dans le livre.", wrong: (r) => `À vérifier : l'IA donne un autre résultat. Le résultat vérifié par l'app est $${r}$ : c'est celui-là qui est juste.`,
    cut: "J'ai coupé la suite : l'IA s'est mise à répéter les mêmes phrases en boucle.",
    garbage: { empty: "L'IA n'a rien répondu.", short: "L'IA n'a donné qu'un mot ou deux, rien d'utile.", question: "L'IA a seulement posé une question au lieu de répondre.", looping: "L'IA a répété les mêmes phrases en boucle, deux fois." } },
  de: { title: "KI (kann sich irren)", doubtFree: "Bitte prüfen: Die App zweifelt an dieser Antwort der KI (vielleicht unvollständig oder an der Frage vorbei). Schau in deinen Unterlagen nach.", doubt: "Bitte prüfen: Die Antwort der KI weicht vielleicht von der Lernkarte ab.", doubtBook: "Bitte prüfen: Die KI hat vielleicht Namen oder Fakten hinzugefügt, die nicht im Buch stehen.", wrong: (r) => `Bitte prüfen: Die KI nennt ein anderes Ergebnis. Das von der App geprüfte Ergebnis ist $${r}$: das ist das richtige.`,
    cut: "Den Rest habe ich abgeschnitten: die KI hat dieselben Sätze immer wiederholt.",
    garbage: { empty: "Die KI hat nichts geantwortet.", short: "Die KI hat nur ein, zwei Wörter gegeben.", question: "Die KI hat nur eine Frage gestellt statt zu antworten.", looping: "Die KI hat dieselben Sätze immer wiederholt, zweimal." } },
  en: { title: "AI (may be wrong)", doubtFree: "Check this: the app has doubts about this AI answer (maybe incomplete or beside the question). Check your course.", doubt: "Check this: the AI's answer may drift away from the card.", doubtBook: "Check this: the AI may have added names or facts that are not in the book.", wrong: (r) => `Check this: the AI gives a different result. The result checked by the app is $${r}$: that one is right.`,
    cut: "I cut the rest: the AI started repeating the same sentences over and over.",
    garbage: { empty: "The AI gave no answer.", short: "The AI only gave a word or two, nothing useful.", question: "The AI only asked a question instead of answering.", looping: "The AI repeated the same sentences over and over, twice." } },
};
const aiL = (lang) => AI_LABEL[lang] || AI_LABEL.en;
/** Blank, a lone word or question, or a loop: the only AI output that is not shown. Returns the reason or "". */
function aiGarbage(text, question = "") {
  const t = String(text ?? "").trim();
  if (!t) return "empty";
  const words = (t.match(/[\p{L}\p{N}]+/gu) || []).length;
  if (words <= 3) return /\?\s*$/.test(t) ? "question" : "short";
  if (words <= 8 && t.split(/(?<=[.!?])\s+/).every((x) => /\?\s*$/.test(x))) return "question";
  if (isLooping(t)) return "looping";
  void question;
  return "";
}
/** Show the AI's text (always), with an amber note above it when the app has doubts. */
function showAi(box, lang, text, { doubt = "", verifiedTex = "", meta = "", book = false, cut = false } = {}) {
  const L = aiL(lang);
  // v0.6.2: a muddled answer (lists restarting, one value for everything) gets the general "check this" note
  const note = verifiedTex ? L.wrong(verifiedTex) : doubt ? (/^degenerate/.test(doubt) ? L.doubtFree : book ? L.doubtBook : L.doubt) : "";
  box.innerHTML = `${note ? `<p class="meta ai-doubt">${markdown(note).replace(/^<p>|<\/p>$/g, "")}</p>` : ""}<h4>${esc(L.title)}</h4>${markdown(text)}${cut ? `<p class="meta ai-cut">${esc(L.cut)}</p>` : ""}${meta ? `<div class="meta">${esc(meta)}</div>` : ""}`;
  if (cut) box.dataset.cut = "1"; else delete box.dataset.cut;
  if (doubt || verifiedTex) box.dataset.doubt = doubt || "different result";
  else delete box.dataset.doubt;
  if (doubt) logAi(doubt, text, "doubt");
}
function logAi(reason, text, kind) {
  try {
    const log = JSON.parse(localStorage.getItem(AI_LOG) || "[]").slice(-19);
    log.push({ t: Date.now(), build: BUILD, kind, model: state.engineId || state.modelKey, reason, words: String(text).split(/\s+/).filter(Boolean).length, start: String(text).slice(0, 120) });
    localStorage.setItem(AI_LOG, JSON.stringify(log));
  } catch { /* ignore */ }
  console.info(`AI ${kind}:`, reason);
}

function errorBubbleHtml(e, lang, retryId) {
  const key = errorKey(e, { modelKey: state.modelKey });
  return `<p>${esc(tr(key, lang))}</p><details class="err-details"><summary>${esc(tr("err.details", lang))}</summary><pre>${esc(errorDetail(e))}</pre></details>`
    + `<button type="button" class="retry" data-retry="${retryId}">${esc(tr("err.retry", lang))}</button>`;
}

// One question is answered at a time. A question typed while another one is still being answered
// (or while the AI is loading) waits in line and is answered afterwards, in order.
const queue = [];
let running = null;
const retryTexts = new Map();

function submitQuestion(question) {
  const item = { question, userBubble: addBubble("user", esc(question)), note: null };
  if (running || queue.length) item.note = addBubble("note", `${tr("ui.queued", detectLanguage(question))}`);
  queue.push(item);
  updateComposer();
  pump();
}

async function pump() {
  if (running) return;
  const item = queue.shift();
  if (!item) { updateComposer(); return; }
  running = item;
  state.busy = true; updateComposer();
  item.note?.remove();
  try { await (item.run ? item.run() : answer(item.question)); }
  catch (e) { console.error(e); addBubble("ai", `<p>${esc(String(e?.message || e))}</p>`); }
  running = null; state.busy = false; updateComposer();
  if (state.reloadWhenIdle && !queue.length) { state.reloadWhenIdle = false; reloadForUpdate(); }
  pump();
}

function updateComposer() {
  // v0.8.0: ONE button. It is "Send" when idle, and while the AI writes an answer with nothing new typed it becomes "Stop".
  // If the student types a new question (or attaches a file) while the AI writes, it is "Send" again, so the question can wait in the queue.
  const busy = !!(running && !running.quiz && !running.instant);
  const stopMode = busy && !$("question").value.trim() && !pending.file;
  const b = $("send");
  b.dataset.mode = stopMode ? "stop" : "send";
  b.classList.toggle("stop", stopMode);
  b.type = stopMode ? "button" : "submit";
  b.querySelector(".ic-send").hidden = stopMode;
  b.querySelector(".ic-stop").hidden = !stopMode;
  b.setAttribute("aria-label", stopMode ? "Stop" : queue.length ? `Send (${queue.length} waiting)` : "Send");
}
$("send").addEventListener("click", (e) => {
  if ($("send").dataset.mode === "stop") { e.preventDefault(); llm.stopGenerating(); }
});

/** Language of the conversation: from the question, or (for "2x+3=11") from the previous question or the phone. */
function chatLang(question) {
  const l = detectLanguage(question, null);
  if (l) { state.convLang = l; return l; }
  return state.convLang || langFrom(navigator.language || "fr");
}

/** Text kept in the chat history for a verified maths answer: the facts, not the AI's words (nothing wrong to copy). */
function mathHistoryText(math, lang) {
  const head = lang === "fr" ? "Résultat vérifié par la calculatrice" : lang === "de" ? "Vom Rechner geprüftes Ergebnis" : "Result checked by the calculator";
  return `${head} : $${factsFor(math)}$`;
}

const EXPLAIN = {
  fr: { btn: "Explique-moi la méthode (IA)", title: "Explication de l'IA", hidden: "L'IA s'est trompée dans son explication (elle contredisait le calcul vérifié), je l'ai cachée. Le calcul ci-dessus est juste.", meta: "Le calcul est vérifié par l'app ; l'explication vient de l'IA." },
  de: { btn: "Erklär mir den Weg (KI)", title: "Erklärung der KI", hidden: "Die KI hat sich in der Erklärung geirrt (sie widersprach der geprüften Rechnung), ich habe sie ausgeblendet. Die Rechnung oben stimmt.", meta: "Die Rechnung prüft die App; die Erklärung kommt von der KI." },
  en: { btn: "Explain the method (AI)", title: "AI explanation", hidden: "The AI got its explanation wrong (it contradicted the checked calculation), so I hid it. The calculation above is right.", meta: "The calculation is checked by the app; the explanation comes from the AI." },
};

let prevQuestionText = "";

/** A "💬 explain" button under an answer. Explain mode (🧠) presses it by itself. */
// auto: Explain mode starts the AI by itself — only for a calculation or a photo/PDF problem, never after a lesson card
// (the card already explains it fully; on ARI's iPhone the automatic AI after a card was what crashed or got hidden).
function addExplainButton(bubble, label, run, lang, { auto = true } = {}) {
  const b = document.createElement("button");
  b.type = "button"; b.className = "explain"; b.textContent = label;
  b.onclick = () => {
    if (b.disabled) return; // single flight (v0.5.2)
    b.disabled = true;
    let box = [...bubble.children].find((el) => el.classList.contains("ai-explain"));
    if (!box) { box = document.createElement("div"); box.className = "ai-explain"; bubble.insertBefore(box, bubble.querySelector(".answer-meta")); }
    box.innerHTML = ""; delete box.dataset.hidden; delete box.dataset.error;
    const item = { question: "", userBubble: null, note: null, run: () => run(box, b) };
    if (running || queue.length) box.innerHTML = `<p class="loading-note">${esc(tr("ui.queued", lang))}</p>`;
    queue.push(item); updateComposer(); pump();
  };
  bubble.insertBefore(b, bubble.querySelector(".answer-meta"));
  if (state.explainMode && auto) b.click();
  return b;
}

function answerMath(question, math, lang, { problem = "" } = {}) {
  const bubble = addBubble("ai math", markdown(renderSolution(math, lang)));
  if (math.value) state.lastMath = { inputTex: math.inputTex, value: math.value };
  state.history.push({ role: "user", content: question }, { role: "assistant", content: mathHistoryText(math, lang) });
  const t = EXPLAIN[lang] || EXPLAIN.en;
  bubble.insertAdjacentHTML("beforeend", `<div class="meta answer-meta">${esc(lang === "fr" ? "Calculé par l'app, sans IA" : lang === "de" ? "Von der App gerechnet, ohne KI" : "Worked out by the app, no AI")}</div>`);
  if (state.gpu?.ok && cached() && math.kind !== "error") addExplainButton(bubble, t.btn, (box, b) => explainMath(question, math, lang, box, b, problem), lang);
  return bubble;
}

const stepsText = (md) => String(md || "").replace(/\*\*/g, "").replace(/\n{2,}/g, "\n").trim();
function mathResultText(math) {
  if (math.finalTex) return `$${math.finalTex}$`;
  if (!math.resultTex) return "";
  return math.kind === "solve" ? `$${math.resultTex}$` : `$${math.inputTex} = ${math.resultTex}$`;
}

const EXPLAIN_MORE = {
  fr: "(Suis le plan : plusieurs étapes numérotées avec le pourquoi, pas une seule phrase.)",
  de: "(Halte dich an den Plan: mehrere nummerierte Schritte mit dem Warum, nicht nur ein Satz.)",
  en: "(Follow the plan: several numbered steps with the why, not a single sentence.)",
};
const EXPLAIN_SHORT = { fr: "explication courte (le petit modèle n'a pas fait mieux)", de: "kurze Erklärung (das kleine Modell konnte es nicht besser)", en: "short explanation (the small model couldn't do better)" };

/** v0.6.1: words left once a loop is cut off. Fewer than LOOP_MIN_WORDS = nothing useful left: say the AI looped. */
const usableLength = (t) => (String(t || "").match(/[\p{L}\p{N}]+/gu) || []).length;
const LOOP_MIN_WORDS = 25;

/**
 * v0.6 Explain mode: a detailed, multi-step AI explanation in `box`. validate(text) → {ok, reason}: a text that fails is
 * hidden (hiddenText(v)). A one-liner is asked again once with the plan repeated.
 */
async function runExplain({ box, button, messages, lang, title, meta, validate, hiddenText, verified = "", book = false, shallowRetry = true, offSub = "" }) {
  box.innerHTML = `<p class="loading-note">${esc(tr("ui.loadingAi", lang))}</p>`;
  let text = "";
  let frame = 0;
  const onTok = (full) => {
    text = full;
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; box.innerHTML = `<h4>${esc(aiL(lang).title)}</h4>${markdown(text)}`; });
  };
  void title; void hiddenText; // v0.5.3: nothing is hidden any more; the AI label replaces the old titles
  try {
    const id = await llm.resolveModelId(state.modelKey, state.f16);
    const opts = {
      id, gen: genFor(GEN_EXPLAIN, ansSize(), "explain"),
      onProgress: (r) => { if (!text) box.innerHTML = `<p class="loading-note">${esc(tr("ui.loadingAi", lang))} ${Math.round((r.progress || 0) * 100)}%</p>`; },
      onRetry: () => { if (!text) box.innerHTML = `<p class="loading-note">${esc(tr("ui.reloading", lang))}</p>`; },
      stopWhen: isLooping, // v0.6.1: stop as soon as the AI goes round in circles
    };
    text = await llm.streamChat(messages, onTok, opts);
    cancelAnimationFrame(frame); frame = 0;
    // v0.6.1 (ARI's iPhone, t168): a looping answer is asked again ONCE with stronger anti-repetition settings. If that
    // one loops too, the better of the two is shown WITHOUT its repeated tail (with a note), or the honest "looped" note.
    let cut = false;
    const firstLoop = trimLoop(text);
    if (firstLoop.looped) {
      box.innerHTML = `<p class="loading-note">${esc(tr("ui.loopRetry", lang))}</p>`;
      text = await llm.streamChat(messages, onTok, { ...opts, gen: genFor(GEN_EXPLAIN_LOOP, ansSize(), "explain") });
      cancelAnimationFrame(frame); frame = 0;
      const second = trimLoop(text);
      if (second.looped) {
        cut = true;
        text = usableLength(second.text) >= usableLength(firstLoop.text) ? second.text : firstLoop.text;
        logAi("loop", text, "cut");
      }
    }
    // v0.6.2 (ARI's iPhone, t170): a muddled answer that is not a loop (lists starting again at 1, "0,96" for
    // everything) is asked again ONCE with the anti-repetition settings. If it is still muddled it is shown anyway
    // (never hidden), with the amber "check this" note above it.
    let degenerate = false;
    if (!cut && isDegenerate(text)) {
      box.innerHTML = `<p class="loading-note">${esc(tr("ui.messyRetry", lang))}</p>`;
      const first = text;
      text = await llm.streamChat(messages, onTok, { ...opts, gen: genFor(GEN_EXPLAIN_LOOP, ansSize(), "explain") });
      cancelAnimationFrame(frame); frame = 0;
      const again = trimLoop(text);
      if (again.looped) text = usableLength(again.text) >= LOOP_MIN_WORDS ? again.text : first;
      if (!text.trim()) text = first;
      cut = again.looped && text === again.text;
      degenerate = isDegenerate(text);
    }
    let v = text.trim() ? validate(text) : { ok: false, reason: "empty" };
    let shallow = shallowRetry && !degenerate && v.ok && !explainOk(text).ok;
    if (shallow) {
      box.innerHTML = `<p class="loading-note">${esc(tr("ui.rethink", lang))}</p>`;
      const last = messages[messages.length - 1];
      const again = [...messages.slice(0, -1), { role: "user", content: `${last.content}\n${EXPLAIN_MORE[lang] || EXPLAIN_MORE.en}` }];
      const first = text;
      text = await llm.streamChat(again, onTok, { ...opts, gen: genFor(cut ? GEN_EXPLAIN_LOOP : GEN_EXPLAIN_RETRY, ansSize(), "explain") });
      cancelAnimationFrame(frame); frame = 0;
      const t2 = trimLoop(text);
      text = t2.text;
      const v2 = text.trim() ? validate(text) : { ok: false, reason: "empty" };
      if (!v2.ok || (!explainOk(text).ok && first.length > text.length)) text = first;
      else { v = v2; cut = t2.looped; }
      shallow = !explainOk(text).ok;
    }
    degenerate = isDegenerate(text);
    if (degenerate && v.ok) v = { ok: false, reason: "degenerate" };
    box.dataset.steps = String(explainOk(text).ok);
    // v0.5.3 (ARI): never hide the AI's answer — label + amber note when in doubt; only garbage is left out (with why)
    const junk = cut && usableLength(text) < LOOP_MIN_WORDS ? "looping" : aiGarbage(text);
    const fullMeta = `${meta}${shallow && shallowRetry && !cut ? ` · ${EXPLAIN_SHORT[lang] || EXPLAIN_SHORT.en}` : ""}`;
    if (junk) aiUnavailable(box, lang, junk, text, offSub);
    else if (!v.ok && v.reason === "contradiction" && verified) { showAi(box, lang, text, { verifiedTex: verified, meta: fullMeta, cut }); logAi("contradiction", text, "doubt"); }
    else showAi(box, lang, text, { doubt: v.ok ? "" : `${v.reason || "rejected"}${v.detail ? ` (${v.detail})` : ""}`, meta: fullMeta, book, cut });
    button?.remove();
  } catch (e) {
    cancelAnimationFrame(frame);
    explainFailed(e, box, button, lang);
  } finally {
    state.engine = llm.isLoaded() ? llm.getSession().engine : null; state.engineId = llm.currentEngineId();
    state.loading = llm.isLoading(); updateStatus(); renderAi();
  }
}

/** The AI explains verified maths step by step (why each step). Hidden if it contradicts the verified result. */
function explainMath(question, math, lang, box, button, problem = "") {
  const t = EXPLAIN[lang] || EXPLAIN.en;
  const messages = explainMessages({ kind: "calc", question, lang, facts: factsFor(math), steps: stepsText(renderSolution(math, lang)), result: mathResultText(math), problem, size: ansSize() });
  return runExplain({
    box, button, messages, lang, title: t.title, meta: t.meta,
    validate: (text) => (contradicts(text, math) ? { ok: false, reason: "contradiction" } : checkAi(text, { question, kind: "math" })),
    hiddenText: () => t.hidden, verified: math.finalTex || math.resultTex || "",
  });
}

/** The AI explains a physics calculation of the app step by step. Every number must come from the app's calculation. */
function explainPhysics(question, res, lang, box, button, problem = "") {
  const t = EXPLAIN[lang] || EXPLAIN.en;
  const steps = stepsText(renderPhysics(res));
  const messages = explainMessages({ kind: "calc", question, lang, facts: res.facts || res.recap || "", steps, result: res.recap || "", problem, size: ansSize() });
  return runExplain({
    box, button, messages, lang, title: t.title, meta: t.meta,
    validate: (text) => { const n = numbersOk(text, `${steps} ${res.facts || ""} ${res.recap || ""} ${question} ${problem}`); return n.ok ? checkAi(text, { question, kind: "math" }) : n; },
    hiddenText: () => t.hidden,
  });
}

const CARD_EXPLAIN = {
  fr: { btn: "Explique-moi autrement (IA, peut se tromper)", title: "Explication de l'IA (d'après la fiche)", hidden: "L'IA s'est éloignée de la fiche (règle fausse ou exemple inventé), je l'ai cachée. La fiche ci-dessus est juste.", hiddenSmall: "Le petit modèle d'IA n'a pas réussi à expliquer ça de façon fiable (réponse trop courte, hors fiche ou fausse), je ne montre pas sa réponse. Relis la fiche juste au-dessus : c'est elle qui est vérifiée.", meta: "La fiche est vérifiée ; l'explication vient de l'IA (petit modèle : à vérifier avec la fiche)." },
  en: { btn: "Explain it differently (AI, may be wrong)", title: "AI explanation (based on the card)", hidden: "The AI drifted away from the card (a wrong rule or a made-up example), so I hid it. The card above is right.", hiddenSmall: "The small AI couldn't explain this reliably (too short, off the card or wrong), so I'm not showing its answer. Read the card just above: that is the checked part.", meta: "The card is checked; the explanation comes from the AI (small model: check it against the card)." },
};
const cardLang = (lang) => (lang === "fr" || lang === "de" ? "fr" : "en");

/** A worked example for a card, solved by the app's maths/physics engines (a different one each time). */
function practiceExample(card, lang, st) {
  const list = card.practice || [];
  for (let k = 0; k < list.length; k++) {
    const i = st.practice || 0;
    st.practice = i + 1;
    const q = list[i % list.length];
    let body = "";
    try { const m = solveMath(q, { lang }); if (m && m.kind !== "error") body = renderSolution(m, lang); } catch { /* next */ }
    if (!body) { try { const p = solvePhysics(q, { lang }); if (p) body = renderPhysics(p); } catch { /* next */ } }
    if (body) {
      const tip = lang === "en" ? "Try it yourself: type a similar exercise and the app solves it with every step." : "À toi : écris un exercice du même genre et l'app le résout avec toutes les étapes.";
      return `${practiceHead(card, lang)}\n\n${lang === "en" ? "Example" : "Exemple"} : *${q}*\n\n${body}\n\n${tip}`;
    }
  }
  return "";
}

// v0.8.0 (ARI): the AI answers first, grounded in the (hidden) lesson card; the raw card is behind "Check the lesson".
const LESSON_UI = {
  fr: { show: "Vérifier le cours", hide: "Masquer le cours", noModel: "Pour avoir une réponse, charge un modèle Asai dans l'onglet AI (une seule fois, en Wi-Fi). En attendant, tu peux vérifier le cours ci-dessous.", noGpu: "L'IA Asai ne peut pas fonctionner sur cet appareil. Tu peux quand même vérifier le cours ci-dessous.", open: "Ouvrir l'onglet AI", meta: "Réponse de l'IA Asai d'après le cours de l'app · vérifie avec « Vérifier le cours »", metaNo: "Aucun modèle Asai chargé · le cours de l'app est vérifié", offSub: "Touche « Vérifier le cours » ci-dessous : lui est vérifié." },
  de: { show: "Lektion prüfen", hide: "Lektion ausblenden", noModel: "Für eine Antwort lade ein Asai-Modell im Tab AI (einmal, im WLAN). Bis dahin kannst du unten die Lektion prüfen.", noGpu: "Die Asai-KI läuft auf diesem Gerät nicht. Du kannst unten trotzdem die Lektion prüfen.", open: "Tab AI öffnen", meta: "Antwort der Asai-KI nach der Lektion der App · prüfe sie mit « Lektion prüfen »", metaNo: "Kein Asai-Modell geladen · die Lektion der App ist geprüft", offSub: "Tippe unten auf « Lektion prüfen »: sie ist geprüft." },
  en: { show: "Check the lesson", hide: "Hide lesson", noModel: "To get an answer, load an Asai model in the AI tab (once, on Wi-Fi). Meanwhile, you can check the lesson below.", noGpu: "The Asai AI can't run on this device. You can still check the lesson below.", open: "Open the AI tab", meta: "Asai AI answer based on the app's lesson · check it with “Check the lesson”", metaNo: "No Asai model loaded · the app's lesson is checked", offSub: "Tap “Check the lesson” below: that part is checked." },
};
const lessonL = (lang) => LESSON_UI[lang] || LESSON_UI.en;

const LESSON_ICON = '<svg class="ico-svg ico-sm" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>';

/** The "Check the lesson" toggle: the matched card stays hidden until it is tapped; tapping again hides it. */
function addLessonToggle(bubble, html, lang) {
  const t = lessonL(lang);
  const b = document.createElement("button");
  b.type = "button"; b.className = "check-lesson"; b.innerHTML = LESSON_ICON + `<span>${esc(t.show)}</span>`; b.setAttribute("aria-expanded", "false");
  const box = document.createElement("div");
  box.className = "lesson-src hidden"; box.innerHTML = html;
  b.onclick = () => {
    const open = box.classList.toggle("hidden") === false;
    b.querySelector("span").textContent = open ? t.hide : t.show;
    b.setAttribute("aria-expanded", String(open));
    if (open) box.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
  };
  const meta = bubble.querySelector(".answer-meta");
  bubble.insertBefore(b, meta); bubble.insertBefore(box, meta);
  return b;
}

// Tests only (mock AI + localStorage "test-legacy-cards"): the pre-v0.8.0 card-first view, so the older smoke checks of
// the card logic (sections, follow-ups, grounding checks) keep running. Real users never get it.
const legacyCardView = () => { try { return !!window.__schoolTest && localStorage.getItem("test-legacy-cards") === "1"; } catch { return false; } };
function legacyCard(question, card, lang, lessonHtml, queued) {
  const bubble = addBubble("ai card", lessonHtml);
  bubble.dataset.card = card.id;
  state.history.push({ role: "user", content: question }, { role: "assistant", content: cardHistoryText(card, lang) });
  bubble.insertAdjacentHTML("beforeend", `<div class="meta answer-meta">${esc(cardMeta(lang))}</div>`);
  if (state.gpu?.ok && cached()) {
    const shown = new Set(state.lastCard.shown);
    addExplainButton(bubble, CARD_EXPLAIN[cardLang(lang)].btn, (box, b) => explainCard(question, card, lang, shown, box, b), lang, { auto: false });
  }
  return queued ? Promise.resolve(bubble) : bubble;
}

/**
 * Answer from a built-in lesson card. v0.8.0: the AI's answer comes first, grounded only in the card; the card itself
 * is behind "Check the lesson". Without a model: a short "load an Asai model" note + the AI tab button + the toggle.
 * Follow-ups use the card's next section instead of repeating it. Returns a promise when `queued` (inside answer()).
 */
function answerCard(question, hit, lang, passages = [], { queued = false } = {}) {
  const { card } = hit;
  let section = -1;
  let part = null;
  let practice = "";
  // v0.5.1: "Comment factoriser… ?" (or the "Step by step" chip) uses the card's step-by-step method with examples.
  const wantsHow = asksHow(question) || mode() === "steps";
  if (state.lastCard?.id === card.id) {
    // "Du coup elle est égale à quoi ?": the part of the card that answers it, if there is one.
    if (hit.followUp && (pointsBack(question) || ASKS_VALUE.test(fold(question)))) part = focusedPart(card, question, lang, prevQuestionText);
    if (!part) {
      const shown = state.lastCard.shown;
      let n = nextSection(card, shown, question);
      if (wantsHow) { const h = bestHowSection(card, question, shown); if (h >= 0 && !shown.has(h)) n = h; }
      if (n >= 0) section = n;
      else {
        // Everything on the card was used: never a dead end. Next level = a new worked example done by the app's
        // engines (checked, with every step), else the card again point by point.
        practice = practiceExample(card, lang, state.lastCard);
        section = practice ? -2 : "review";
      }
    }
  } else {
    state.lastCard = { id: card.id, shown: new Set(), practice: 0 };
    if (wantsHow) { const h = bestHowSection(card, question); if (h >= 0) section = h; }
  }
  if (typeof section === "number" && section >= 0) state.lastCard.shown.add(section);
  state.lastMath = null; state.lastPhys = null;
  const lessonHtml = practice ? markdown(practice) : markdown(renderCard(card, lang, section, part)) + (section === -1 && !part ? sourcesHtml(passages.slice(0, 2)).replace(/<button[^>]*class="cite"[^>]*>(\d+)<\/button>/g, "[$1]") : "");
  if (legacyCardView()) return legacyCard(question, card, lang, lessonHtml, queued);
  const t = lessonL(lang);
  const aiReady = !!(state.gpu?.ok && cached());
  const bubble = addBubble("ai card ai-first", `<div class="ai-explain"></div><div class="meta answer-meta">${esc(aiReady ? t.meta : t.metaNo)}</div>`);
  bubble.dataset.card = card.id;
  state.history.push({ role: "user", content: question }, { role: "assistant", content: cardHistoryText(card, lang) });
  const box = bubble.querySelector(".ai-explain");
  addLessonToggle(bubble, lessonHtml, lang);
  if (!aiReady) {
    bubble.dataset.noModel = "1";
    box.innerHTML = `<p class="no-model">${esc(state.gpu?.ok === false ? t.noGpu : t.noModel)}</p>${state.gpu?.ok === false ? "" : `<button type="button" class="open-ai">${esc(t.open)}</button>`}`;
    const open = box.querySelector(".open-ai");
    if (open) open.onclick = () => showTab("ai");
    return queued ? Promise.resolve(bubble) : bubble;
  }
  box.innerHTML = `<p class="loading-note">${esc(tr("ui.loadingAi", lang))}</p>`;
  const shown = new Set(state.lastCard.shown);
  const run = () => explainCard(question, card, lang, shown, box, null);
  if (queued) return run().then(() => bubble);
  queue.push({ question: "", userBubble: null, note: null, run }); updateComposer(); pump();
  return bubble;
}

/** The AI explains a card step by step, grounded only on the card. Hidden if it contradicts it or invents examples. */
function explainCard(question, card, lang, shown, box, button) {
  const t = CARD_EXPLAIN[cardLang(lang)];
  // Native-weights mode: the fine-tuned model answers from what it learnt; the card is only used to fact-check it.
  const messages = isNative()
    ? nativeMessages(question, lang)
    : explainMessages({ kind: "card", question, lang, card: cardFacts(card, lang, shown), size: ansSize() });
  let sane = { ok: true };
  return runExplain({
    box, button, messages, lang, title: t.title, meta: legacyCardView() ? t.meta : "", // v0.8.0: the bubble's own line says it
    validate: (text) => {
      const check = groundedCheck(text, card);
      sane = check.ok ? checkAi(text, { question, card, kind: "card", prevQuestion: prevQuestionText }) : { ok: true };
      if (!check.ok) return { ok: false, reason: check.reason };
      return sane.ok ? { ok: true } : { ok: false, reason: `${sane.reason}${sane.detail ? ` (${sane.detail})` : ""}` };
    },
    hiddenText: () => (sane.ok ? t.hidden : t.hiddenSmall),
    offSub: lessonL(lang).offSub,
  });
}

// ---------- v0.7.0: book mode with the AI (chunked map-reduce summary, questions on retrieved excerpts) ----------
const BK = {
  fr: { part: (i, n) => `Résumé en cours : partie ${i}/${n}…`, merge: "Je rassemble les parties…", final: "J'écris le résumé final…", head: "Résumé", pages: "pages", noAi: "Pour un vrai résumé de ce récit, il faut l'IA : télécharge-la dans l'onglet AI. En attendant, voici les phrases clés extraites du livre :", noGpu: "L'IA ne peut pas fonctionner sur cet appareil. Voici les phrases clés extraites du livre :", meta: "Les étapes viennent des phrases clés du livre (choisies par l'app), réécrites par l'IA : vérifie avec le livre.", cached: "(résumé déjà fait, gardé sur ton téléphone)", parts: "Phrases clés du livre, étape par étape", q: "Je cherche dans le livre…", qMeta: "Réponse de l'IA à partir des extraits du livre ci-dessus.", ex: "Extraits du livre utilisés", stopped: "Résumé arrêté." },
  en: { part: (i, n) => `Summarising: part ${i}/${n}…`, merge: "Putting the parts together…", final: "Writing the final summary…", head: "Summary", pages: "pages", noAi: "A real summary of this story needs the AI: download it in the AI tab. Meanwhile, here are the key sentences from the book:", noGpu: "The AI can't run on this device. Here are the key sentences from the book:", meta: "The steps come from the book's key sentences (picked by the app), rewritten by the AI: check them against the book.", cached: "(already summarised, kept on your phone)", parts: "Key sentences from the book, step by step", q: "Searching the book…", qMeta: "AI answer based on the book excerpts above.", ex: "Book excerpts used", stopped: "Summary stopped." },
};
const bkT = (lang) => (lang === "en" ? BK.en : BK.fr);
async function bookGen(messages, gen, onTok) {
  const id = await llm.resolveModelId(state.modelKey, state.f16);
  return llm.streamChat(messages, onTok || (() => {}), { id, gen, stopWhen: isLooping });
}
async function answerBookAi(question, b, lang) {
  const t = bkT(lang);
  const book = b.book;
  state.lastCard = null; state.lastMath = null; state.lastPhys = null;
  const L = lang === "en" ? "en" : lang === "de" ? "de" : "fr";
  if (b.ai === "summary") {
    const st = await books.sectionText(book, b.section);
    const head = `<p><b>${esc(t.head)} — ${esc(st.title)}</b> <span class="meta">(${esc(book.title)}, ${t.pages} ${st.from}–${st.to})</span></p>`;
    const bubble = addBubble("ai book book-ai", head);
    bubble.dataset.book = book.id; bubble.dataset.section = String(b.section);
    state.history.push({ role: "user", content: question });
    if (!state.gpu?.ok || !cached()) {
      const s = await books.chapterSummary(book, b.section, L === "en" ? "en" : "fr");
      bubble.insertAdjacentHTML("beforeend", `<p>${esc(state.gpu?.ok ? t.noAi : t.noGpu)}</p>${markdown(s.markdown)}<div class="meta answer-meta">${esc(lang === "en" ? "From your imported book, no AI" : "Extrait de ton livre importé, sans IA")}</div>`);
      return;
    }
    const key = `beats3:${b.section}:${st.from}-${st.to}:${state.modelKey}`; // "beats3": older summaries (with places listed as characters) are not reused
    book.sums ||= {};
    const box = document.createElement("div"); box.className = "ai-explain"; bubble.append(box);
    const prog = document.createElement("p"); prog.className = "loading-note"; box.append(prog);
    try {
      const id = await llm.resolveModelId(state.modelKey, state.f16);
      // done again from the cache when finished: the key sentences are deterministic, only the AI steps are cached
      const res = await summarizeBeats({
        text: st.text, title: st.title, lang: L, promptBudget: llm.promptBudget(id),
        gen: async (msgs, gen) => trimLoop(await bookGen(msgs, gen)).text,
        onProgress: ({ step, i, n }) => { prog.textContent = `${step === "part" ? t.part(i, n) : t.final}`; },
        cache: book.sums[key]?.outs || [],
        brief: book.sums[key]?.brief,
        onPartial: (outs) => { book.sums[key] = { outs }; books.saveBook(book).catch(() => {}); }, // a stopped summary goes on where it stopped
      });
      const final = res.final;
      book.sums[key] = { outs: res.outs, brief: res.brief, at: Date.now() }; await books.saveBook(book);
      prog.remove();
      const aiText = [res.brief, ...res.outs].join(" ");
      const odd = [...unknownNames(aiText, st.text), ...unknownNumbers(aiText, st.text)];
      const junk = aiGarbage(res.brief || final);
      if (junk && !res.outs.some(Boolean)) aiUnavailable(box, lang, junk, final);
      else showAi(box, lang, final, { doubt: odd.length ? `names/numbers not in the book: ${odd.slice(0, 4).join(", ")}` : isDegenerate(final) ? "degenerate" : "", meta: t.meta, book: true });
      box.insertAdjacentHTML("beforeend", `<details class="book-parts"><summary>${esc(t.parts)} (${res.beats.length})</summary><ol>${res.beats.map((x) => `<li><i>${esc(x.label)}</i><br>${esc(x.text).replace(/\n/g, "<br>")}</li>`).join("")}</ol></details>`);
      state.history.push({ role: "assistant", content: `[${st.title}] ${final.slice(0, 400)}` });
    } catch (e) {
      explainFailed(e, box, null, lang);
    } finally {
      bubble.insertAdjacentHTML("beforeend", `<div class="meta answer-meta">${esc(t.meta)}</div>`);
      state.engine = llm.isLoaded() ? llm.getSession().engine : null; state.engineId = llm.currentEngineId();
      state.loading = llm.isLoading(); updateStatus(); renderAi();
    }
    return;
  }
  // a question about the book / a story: retrieved excerpts, then the AI answers from them
  const ex = await books.excerpts(book, question, b.section, 3);
  const exHtml = `<details class="read-text"><summary>${esc(t.ex)} (${ex.map((e) => `p. ${e.page}`).join(", ")})</summary>${ex.map((e) => `<p class="meta">p. ${e.page}</p><blockquote>${esc(e.text)}</blockquote>`).join("")}</details>`;
  const bubble = addBubble("ai book book-ai", `<p><b>${esc(book.title)}${b.section >= 0 ? ` › ${esc(book.chapters[b.section].title)}` : ""}</b></p>${exHtml}`);
  bubble.dataset.book = book.id;
  state.history.push({ role: "user", content: question });
  if (!state.gpu?.ok || !cached()) { bubble.insertAdjacentHTML("beforeend", `<p class="hint">${esc(state.gpu?.ok ? t.noAi.split(".")[0] + "." : t.noGpu.split(".")[0] + ".")}</p><div class="meta answer-meta">${esc(lang === "en" ? "From your imported book, no AI" : "Extrait de ton livre importé, sans IA")}</div>`); return; }
  const box = document.createElement("div"); box.className = "ai-explain"; bubble.append(box);
  await runExplain({ box, button: null, messages: questionMessages({ question, excerpts: ex, title: book.title, lang: L }), lang, title: t.head, meta: t.qMeta, validate: (text) => { const odd = unknownNames(text, ex.map((e) => e.text).join(" ") + " " + question); return odd.length > 1 ? { ok: false, reason: "names not in the excerpts", detail: odd.slice(0, 3).join(", ") } : { ok: true }; }, hiddenText: () => "", book: true, shallowRetry: false });
  bubble.insertAdjacentHTML("beforeend", `<div class="meta answer-meta">${esc(t.qMeta)}</div>`);
}

/** v0.7.0: the book bar after a book is read in the chat: what was found + one chip per story/chapter. */
function bookLoadedBubble(book, lang) {
  const fr = lang !== "en";
  const kind = book.method === "toc" ? (fr ? "récits / sections" : "stories / sections") : (fr ? "chapitres" : "chapters");
  const chips = book.chapters.map((c, i) => `<button type="button" class="near-card book-chip" data-i="${i}">${esc(c.title)} <small>p. ${c.page}</small></button>`).join("");
  const b = addBubble("ai book book-loaded", `<p><b>${fr ? "Livre chargé" : "Book loaded"} : ${esc(book.title)}</b></p><p class="meta">${book.numPages} pages · ${book.chapters.length} ${kind} ${fr ? "détectés" : "found"}${book.partial ? ` ·  ${book.readPages}/${book.numPages}` : ""}</p>${book.chapters.length ? `<p class="hint">${fr ? "Touche un titre pour le résumer, ou pose ta question sur le livre." : "Tap a title to summarise it, or ask about the book."}</p><div class="near">${chips}</div>` : `<p class="hint">${fr ? "Je n'ai pas trouvé de chapitres : pose quand même ta question, je cherche dans tout le livre." : "No chapters found: ask anyway, I search the whole book."}</p>`}<p class="meta">${fr ? "Gardé sur ton téléphone : pas besoin de le renvoyer pour la prochaine question." : "Kept on your phone: no need to send it again."}</p>`);
  b.dataset.bookLoaded = book.id;
  b.querySelectorAll(".book-chip").forEach((el) => (el.onclick = () => submitQuestion(`${fr ? "Résume" : "Summarise"} « ${book.chapters[Number(el.dataset.i)].title} »`)));
  return b;
}
/** v0.7.0: a PDF sent in the chat that is a book (more than MAX_PDF_PAGES pages) is read in full and kept, then the question is answered on it. */
async function pdfPageCount(file) {
  const lib = await getPdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, useSystemFonts: true }).promise;
  try { return doc.numPages; } finally { await doc.destroy?.(); }
}
async function answerBookAttachment(typed, file, lang, bubble) {
  const fr = lang !== "en";
  const note = bubble.querySelector(".loading-note");
  const { book } = await books.importBook(file, null, {
    getPdfjs, ocrWorker: bookOcrWorker,
    confirmOcr: async (pages) => confirm(fr ? `Ce PDF est un scan (sans texte). Le lire demande la reconnaissance de texte, environ 10 secondes par page : ${pages} pages ≈ ${Math.ceil(pages * 10 / 60)} min. Continuer ?` : `This PDF is a scan. Reading it needs OCR, about 10 s per page: ${pages} pages ≈ ${Math.ceil(pages * 10 / 60)} min. Continue?`),
    onProgress: (i, n, scanned) => { if (note) note.textContent = `${fr ? "Lecture du livre" : "Reading the book"} : page ${i} / ${n}…${scanned ? " (OCR)" : ""}`; },
  });
  bubble.remove();
  await refreshLessons();
  bookLoadedBubble(book, lang);
  if (typed && typed.trim()) {
    const b = await books.answer(typed, lang).catch(() => null);
    if (b) { if (b.ai) await answerBookAi(typed, b, lang); else answerBook(typed, b, lang); }
  }
}

/** An answer taken from an imported book: quoted sentences with pages, nothing invented. */
function answerBook(question, b, lang) {
  const bubble = addBubble("ai card book", markdown(b.markdown));
  bubble.dataset.book = b.book?.id || "";
  if (b.sentences?.length) addRewriteButton(bubble, b, b.book?.title || "");
  bubble.insertAdjacentHTML("beforeend", `<div class="meta answer-meta">${esc(lang === "en" ? "From your imported book, no AI" : "Extrait de ton livre importé, sans IA")}</div>`);
  state.lastCard = null; state.lastMath = null; state.lastPhys = null;
  state.history.push({ role: "user", content: question }, { role: "assistant", content: `[${b.book?.title || "livre"}] ${(b.sentences || []).slice(0, 2).map((s) => s.text).join(" ").slice(0, 400)}` });
}

const BOOK_AI = {
  fr: { btn: "Reformuler avec l'IA (facultatif, peut se tromper)", title: "Reformulation par l'IA (à partir des phrases ci-dessus seulement)", hidden: "Le petit modèle d'IA n'a pas réussi à reformuler de façon fiable (trop court, ou il ajoutait des noms/chiffres absents du texte), je ne montre pas sa réponse. Les phrases extraites ci-dessus sont la bonne référence.", meta: "Reformulation de l'IA : à vérifier avec les phrases du livre ci-dessus." },
  en: { btn: "Reword with the AI (optional, may be wrong)", title: "AI rewording (from the sentences above only)", hidden: "The small AI couldn't reword this reliably (too short, or it added names/numbers that aren't in the text), so I'm not showing its answer. The extracted sentences above are the reliable part.", meta: "AI rewording: check it against the book sentences above." },
};
function addRewriteButton(host, s, title) {
  if (!(state.gpu?.ok && cached()) || !s.sentences?.length) return;
  const lang = state.lang === "en" ? "en" : "fr";
  const t = BOOK_AI[lang];
  const b = document.createElement("button");
  b.type = "button"; b.className = "explain book-rewrite"; b.textContent = t.btn;
  b.onclick = () => {
    if (b.disabled) return;
    b.disabled = true;
    const box = explainBox(host);
    queue.push({ question: title, userBubble: null, note: null, run: () => rewriteBook(s, title, lang, box, b) });
    updateComposer(); pump();
  };
  host.append(b);
}
async function rewriteBook(s, title, lang, box, button) {
  const t = BOOK_AI[lang];
  box.innerHTML = `<p class="loading-note">${esc(tr("ui.loadingAi", lang))}</p>`;
  const source = s.sentences.map((x, i) => `${i + 1}. ${x.text}`).join("\n");
  const sys = lang === "en"
    ? "SOURCE SENTENCES from a book. Write a short summary (3 to 5 sentences) using ONLY the numbered sentences below. Do not add any name, place, date, number or fact that is not in them. Answer in the same language as the sentences."
    : "PHRASES SOURCES d'un livre. Écris un court résumé (3 à 5 phrases) en utilisant UNIQUEMENT les phrases numérotées ci-dessous. N'ajoute aucun nom, lieu, date, chiffre ou fait qui n'y figure pas. Réponds dans la langue des phrases.";
  const messages = [{ role: "system", content: sys }, { role: "user", content: source }];
  let text = "", frame = 0;
  try {
    const id = await llm.resolveModelId(state.modelKey, state.f16);
    for (let attempt = 0; attempt < 2; attempt++) {
      text = await llm.streamChat(messages, (full) => { text = full; }, { id, gen: attempt ? GEN_RETRY : GEN_CARD, onProgress: () => {}, onRetry: () => {} });
      if (checkAi(text, { question: title, kind: "source", source }).ok) break;
    }
    const verdict = text ? checkAi(text, { question: title, kind: "source", source }) : { ok: false, reason: "empty" };
    const junk = aiGarbage(text, title);
    if (junk) aiUnavailable(box, lang, junk, text);
    else showAi(box, lang, text, { doubt: verdict.ok ? "" : `${verdict.reason}${verdict.detail ? ` (${verdict.detail})` : ""}`, meta: t.meta, book: true });
    button.remove();
  } catch (e) {
    explainFailed(e, box, button, lang);
  } finally {
    state.engine = llm.isLoaded() ? llm.getSession().engine : null; state.engineId = llm.currentEngineId();
    state.loading = llm.isLoading(); updateStatus(); renderAi();
  }
}

/** A physics calculation done by the app (weight, gravitation, mass of a planet, speed…): exact, with steps, no AI. */
function answerPhysics(question, res, lang, { problem = "" } = {}) {
  const card = res.card ? CARDS.find((c) => c.id === res.card) : null;
  const near = card ? `<p class="near-h">${esc(lang === "en" ? "Related lesson card:" : "Fiche liée :")}</p><div class="near"><button type="button" class="near-card" data-card="${esc(card.id)}">${esc(cardTitle(card, lang))}</button></div>` : "";
  const bubble = addBubble("ai math physics", markdown(renderPhysics(res)) + near
    + `<div class="meta answer-meta">${esc(lang === "fr" ? "Calculé par l'app, sans IA" : lang === "de" ? "Von der App gerechnet, ohne KI" : "Worked out by the app, no AI")}</div>`);
  bubble.dataset.physics = res.intent || res.sub;
  wireNearCards(bubble, lang);
  state.lastCard = null; state.lastMath = null;
  state.lastPhys = { intent: res.intent, params: res.params, recap: res.recap, value: res.value, card: res.card };
  state.history.push({ role: "user", content: question }, { role: "assistant", content: `${lang === "fr" ? "Résultat vérifié par l'app" : "Result checked by the app"} : ${res.facts || res.recap}` });
  const t = EXPLAIN[lang] || EXPLAIN.en;
  if (state.gpu?.ok && cached()) addExplainButton(bubble, t.btn, (box, b) => explainPhysics(question, res, lang, box, b, problem), lang);
  return bubble;
}

const NF = {
  fr: { head: "Je ne trouve pas ça dans mes fiches de cours.", why: "Je préfère ne rien inventer : sans fiche, le petit modèle d'IA se trompe trop souvent.", near: "Fiches qui s'en approchent :", ask: "Demander quand même à l'IA (risque d'erreurs)", tip: "Essaie avec d'autres mots, ou envoie ton cours (PDF ou photo) avec .", meta: "Pas dans les fiches · aucune réponse inventée", lessons: "Voici ce que disent" },
  en: { head: "I can't find this in my lesson cards.", why: "I'd rather not make something up: without a card, the small AI model gets things wrong too often.", near: "Cards that come close:", ask: "Ask the AI anyway (may be wrong)", tip: "Try other words, or send your course (PDF or photo) with .", meta: "Not in the lesson cards · nothing made up", lessons: "Here is" },
};

function nearCardsHtml(question, lang) {
  const near = nearestCards(question);
  if (!near.length) return "";
  const t = NF[cardLang(lang)];
  return `<p class="near-h">${esc(t.near)}</p><div class="near">${near.map((c) => `<button type="button" class="near-card" data-card="${esc(c.id)}">${esc(cardTitle(c, lang))}</button>`).join("")}</div>`;
}
function wireNearCards(bubble, lang) {
  bubble.querySelectorAll(".near-card").forEach((b) => (b.onclick = () => {
    const card = CARDS.find((c) => c.id === b.dataset.card);
    if (!card) return;
    addBubble("user", esc(cardTitle(card, lang)));
    state.lastCard = null;
    answerCard(cardTitle(card, lang), { card, followUp: false }, lang);
  }));
}

/** No card matches and only the small model is there: say so honestly, suggest close cards, offer the AI as an explicit opt-in. */
function answerNotFound(question, lang, passages) {
  const t = NF[cardLang(lang)];
  const bubble = addBubble("ai notfound", `<p><b>${esc(t.head)}</b></p><p>${esc(t.why)}</p>`
    + (passages.length ? searchOnlyHtml(passages, question, t.lessons) : "")
    + nearCardsHtml(question, lang)
    + `<button type="button" class="ask-anyway">${esc(t.ask)}</button><p class="hint">${esc(t.tip)}</p>`
    + `<div class="meta answer-meta">${esc(t.meta)}</div>`);
  wireNearCards(bubble, lang);
  const b = bubble.querySelector(".ask-anyway");
  b.onclick = () => {
    b.disabled = true;
    const item = { question, userBubble: null, note: null, run: () => answer(question, { forceAi: true }) };
    queue.push(item); updateComposer(); pump();
  };
  state.history.push({ role: "user", content: question });
}

async function answer(question, { forceAi = false, problem = "" } = {}) {
  const lang = chatLang(question);
  state.lang = lang;
  const prevQ = state.lastQuestion || "";
  prevQuestionText = prevQ;
  state.lastQuestion = question;

  // v0.6.2: "Corrige mon texte : …" (or a text written in "Check my work" mode) → the student's text is corrected,
  // never a lesson card about one of its words.
  if (!forceAi) {
    const own = correctionWanted(question);
    if (own !== null) { await answerCorrection({ instruction: question, text: own, lang, kind: "text" }); return; }
  }

  // 0a. Questions about an imported book ("résume le chapitre 3", "qui est Pangloss ?").
  if (state.hasBooks && !forceAi) {
    let b = null;
    try { b = await books.answer(question, lang); } catch (e) { console.warn("book", e); }
    if (b) { if (b.ai) await answerBookAi(question, b, lang); else answerBook(question, b, lang); return; }
  }

  // 0. Physics the app can check (weight, gravitation, mass of a planet, speed…), also follow-ups on it ("et sur la Lune ?").
  let phys = null;
  try { phys = solvePhysics(question, { lang, prev: state.lastPhys }); } catch (e) { console.warn("physics engine", e); }
  if (phys && !forceAi) { answerPhysics(question, phys, lang); return; }

  // 1. Maths the app can check: computed exactly, with steps, no AI involved (instant, never wrong).
  let math = null;
  try { math = solveMath(question, { lang, prev: state.lastMath }); } catch (e) { console.warn("maths engine", e); }
  if (math) { state.lastCard = null; state.lastPhys = null; answerMath(question, math, lang); return; }

  // 2. The built-in lesson pack: a checked lesson card, shown at once (follow-ups stay on the same topic).
  let hit = null;
  if (!forceAi) { try { hit = findCard(question, { prev: state.lastCard?.id }); } catch (e) { console.warn("lesson pack", e); } }
  const passages = await relevantPassages(question);
  if (hit) { await answerCard(question, hit, lang, passages, { queued: true }); return; }
  state.lastCard = null; state.lastPhys = null;

  // No AI possible or not downloaded yet: search-only answer.
  if (!state.gpu?.ok || !cached()) {
    let html = searchOnlyHtml(passages, question, state.gpu?.ok ? "The AI is not downloaded yet, so here is" : "AI is not available on this device, so here is");
    html += nearCardsHtml(question, lang);
    if (state.gpu?.ok) html += `<p class="meta">Tip: download the AI in the <b>AI</b> tab to get real explanations.</p>`;
    wireNearCards(addBubble("ai", html), lang);
    return;
  }
  // The 0.5B model invents nonsense when it has no card to stick to (seen on ARI's phone): it only rephrases cards,
  // unless the student explicitly asks it anyway. The bigger model may answer, told to admit doubt.
  if (!forceAi && !isFree() && !isNative() && !state.freeAi) { answerNotFound(question, lang, passages); return; }

  const bubble = addBubble("ai typing", llm.isLoaded() ? "" : `<p class="loading-note">${esc(tr("ui.loadingAi", lang))}</p>`);
  state.loading = llm.isLoading() || !llm.isLoaded(); updateStatus();
  // The small model copies its previous answer when it sees it: it only gets the earlier questions.
  const small = !isFree();
  const noCard = !passages.length; // nothing in the lesson pack or the student's lessons: the AI must admit doubt
  // v0.6 Explain mode (and every photo/file problem): a real multi-step explanation with a fixed plan.
  const explain = state.explainMode || !!problem;
  const messages = explain
    ? explainMessages({ kind: "free", question, lang, problem, passages, history: state.history, size: ansSize() })
    : buildMessages(question, passages, mode(), state.history, { lang, dropAnswers: small, noCard, size: ansSize() });
  let text = "";
  let frame = 0;
  const t0 = performance.now();
  let failed = null;
  let repeated = false;
  let gaveUp = false;
  let doubt = ""; // v0.6.0: a doubtful answer is shown with the amber note, never hidden
  let cut = false; // v0.6.1: the repeated tail of a looping answer was cut off
  const onToken = (full) => {
    text = full;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      bubble.innerHTML = markdown(text);
      const chat = $("chat");
      if (chat.scrollHeight - chat.scrollTop - chat.clientHeight < 160) chat.scrollTop = chat.scrollHeight;
    });
  };
  const earlier = state.history.filter((h) => h.role === "assistant").slice(-3).map((h) => h.content);
  const isStale = (t) => isLooping(t) || earlier.some((prev) => isRepeat(t, prev));
  try {
    const id = await llm.resolveModelId(state.modelKey, state.f16);
    const opts = {
      id, gen: explain ? genFor(GEN_EXPLAIN, ansSize(), "explain") : genFor(GEN, ansSize(), "chat"),
      onProgress: (r) => { if (!text) bubble.innerHTML = `<p class="loading-note">${esc(tr("ui.loadingAi", lang))} ${Math.round((r.progress || 0) * 100)}%</p>`; },
      onRetry: () => { if (!text) bubble.innerHTML = `<p class="loading-note">${esc(tr("ui.reloading", lang))}</p>`; },
      stopWhen: isLooping, // v0.6.1: stop as soon as the AI goes round in circles
    };
    text = await llm.streamChat(messages, onToken, opts);
    const firstLoop = trimLoop(text); // v0.6.1: kept in case the retry loops too
    // 2. Never show the same answer twice, an answer stuck in a loop, or a non-answer ("POURQUOI ?", 1-2 words, the question
    //    repeated): try once more without earlier answers, more varied. If that is still bad, say so honestly (below).
    const sane = (t) => checkAi(t, { question, kind: "free", minWords: small || forceAi ? 4 : 2 }).ok;
    const firstMessy = !!text && !isStale(text) && isDegenerate(text); // v0.6.2: lists restarting, one value for everything
    if (text && (isStale(text) || !sane(text) || firstMessy) || !text.trim()) {
      repeated = true;
      const firstBad = !!text && !isStale(text) && !sane(text);
      const first = text;
      text = "";
      bubble.innerHTML = `<p class="loading-note">${esc(tr(firstMessy ? "ui.messyRetry" : "ui.rethink", lang))}</p>`;
      let retry;
      if (explain) {
        retry = explainMessages({ kind: "free", question, lang, problem, passages, history: [], size: ansSize() });
        retry[retry.length - 1].content += `\n${EXPLAIN_MORE[lang] || EXPLAIN_MORE.en}`;
      } else {
        retry = buildMessages(question, passages, mode(), state.history, { lang, dropAnswers: true, noCard, size: ansSize() });
        retry.push({ role: "user", content: ansSize() === "s" ? (lang === "fr" ? `${question}\n(Réponds par une explication complète en 2 à 4 phrases, pas par une question.)` : `${question}\n(Answer with a complete explanation in 2 to 4 sentences, not with a question.)`) : lang === "fr" ? `${question}\n(Réponds par une explication complète, avec l'idée principale, le pourquoi et un exemple, pas par une question.)` : `${question}\n(Answer with a complete explanation, with the main idea, the why and an example, not with a question.)` });
        retry.splice(retry.length - 2, 1);
      }
      const loopGen = firstLoop.looped || firstMessy ? (explain ? genFor(GEN_EXPLAIN_LOOP, ansSize(), "explain") : genFor(GEN_LOOP, ansSize(), "chat")) : null;
      text = await llm.streamChat(retry, onToken, { ...opts, gen: loopGen || (explain ? genFor(GEN_EXPLAIN_RETRY, ansSize(), "explain") : genFor(GEN_RETRY, ansSize(), "chat")) });
      const retryText = text;
      // v0.6.1: both answers loop → show the useful start of the better one, with a note, rather than nothing
      const retryLoop = trimLoop(text);
      const loopCand = [retryLoop, firstLoop].filter((x) => x.looped && usableLength(x.text) >= LOOP_MIN_WORDS && !aiGarbage(x.text, question) && !earlier.some((prev) => isRepeat(x.text, prev)))
        .sort((a, b) => usableLength(b.text) - usableLength(a.text))[0];
      if (text && isStale(text) && loopCand && (retryLoop.looped || !text.trim())) { text = loopCand.text; cut = true; logAi("loop", text, "cut"); }
      else if (text && isStale(text)) text = firstBad ? "" : tr("ui.stuck", lang);
      else if (!sane(text)) { gaveUp = true; text = ""; }
      if (!text.trim() && !gaveUp && firstBad) gaveUp = true;
      // v0.6.0 (ARI: never hide the AI's answer): rather than "nothing shown", show the better of the two answers,
      // labelled, with the amber note. Only real garbage (empty, a lone word, a loop, a copy of an earlier answer) is left out.
      if (gaveUp) {
        const cand = [retryText, first].find((t) => t && t.trim() && !aiGarbage(t, question) && !isStale(t));
        if (cand) {
          const v = checkAi(cand, { question, kind: "free", minWords: small || forceAi ? 4 : 2 });
          text = cand; gaveUp = false; doubt = v.ok ? "rejected" : `${v.reason}${v.detail ? ` (${v.detail})` : ""}`;
        }
      }
    }
    // v0.6.2: still muddled after the second try → shown (never hidden) with the amber "check this" note
    if (text && !doubt && isDegenerate(text)) doubt = "degenerate";
  } catch (e) {
    failed = e;
  }
  cancelAnimationFrame(frame);
  bubble.classList.remove("typing");
  const secs = ((performance.now() - t0) / 1000).toFixed(0);
  state.loading = llm.isLoading();
  state.engine = llm.isLoaded() ? llm.getSession().engine : null; state.engineId = llm.currentEngineId();
  updateStatus(); renderAi();
  if (failed) {
    const rid = String(Date.now());
    retryTexts.set(rid, question);
    bubble.innerHTML = (text ? markdown(text) : "") + errorBubbleHtml(failed, lang, rid)
      + (text ? "" : searchOnlyHtml(passages, question, "Meanwhile, here is").replace(/^<p>(.*?)<\/p>/, '<p class="meta">$1</p>'));
    bubble.querySelector(".retry").onclick = () => { bubble.querySelector(".retry").disabled = true; submitQuestion(retryTexts.get(rid)); };
    console.error(failed);
    return;
  }
  if (gaveUp || !text.trim()) {
    const t = NF[cardLang(lang)];
    bubble.classList.add("notfound");
    bubble.innerHTML = `<p><b>${esc(lang === "en" ? "I couldn't answer this one." : "Je n'ai pas réussi à répondre à ça.")}</b></p><p>${esc(lang === "en" ? "The small AI only gave a non-answer (too short, or just a question), twice. I'd rather show nothing than something wrong. Try asking it with other words, or look at these cards:" : "Le petit modèle d'IA n'a donné qu'une non-réponse (trop courte, ou juste une question), deux fois. Je préfère ne rien afficher plutôt qu'une erreur. Essaie avec d'autres mots, ou regarde ces fiches :")}</p>`
      + nearCardsHtml(question, lang) + `<p class="hint">${esc(t.tip)}</p><div class="meta answer-meta warn">${esc(lang === "en" ? "AI couldn't answer · nothing shown" : "L'IA n'a pas su répondre · rien d'affiché")}</div>`;
    wireNearCards(bubble, lang);
    bubble.dataset.gaveUp = "1";
    state.history.push({ role: "user", content: question });
    return;
  }
  if (explain) bubble.dataset.steps = String(explainOk(text).ok);
  const L = aiL(lang);
  if (doubt) { bubble.dataset.doubt = doubt; logAi(doubt, text, "doubt"); }
  if (cut) bubble.dataset.cut = "1";
  bubble.innerHTML = (doubt ? `<p class="meta ai-doubt">${esc(L.doubtFree)}</p><h4>${esc(L.title)}</h4>` : "") + markdown(text || "(no answer)") + (cut ? `<p class="meta ai-cut">${esc(L.cut)}</p>` : "") + sourcesHtml(passages)
    + `<div class="meta answer-meta${noCard ? " warn" : ""}">On-device AI${explain ? " · explained" : ""} · ${secs}s${repeated ? " · retried" : ""} · ${noCard ? (lang === "fr" || lang === "de" ? "pas dans les fiches de l'app : vérifie dans ton cours" : "not in the app's lesson cards: check your course") : "check important answers"}</div>`;
  bubble.querySelectorAll(".cite").forEach((b) => (b.onclick = () => {
    const d = bubble.querySelector("details"); if (d) { d.open = true; bubble.querySelector(`#src-${b.dataset.cite}`)?.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }));
  state.history.push({ role: "user", content: question }, { role: "assistant", content: text });
}


$("ask").onsubmit = (e) => {
  e.preventDefault();
  const q = $("question").value.trim();
  if (!q && !pending.file) return;
  $("question").value = ""; autosize();
  if (pending.file) { const { file, thumb } = pending; clearAttachment(); submitAttachment(q, file, thumb); return; }
  submitQuestion(q);
};
$("explainMode").onchange = () => { state.explainMode = $("explainMode").checked; store.setSetting("explainMode", state.explainMode).catch(() => {}); };
function autosize() { const t = $("question"); t.style.height = "auto"; t.style.height = `${Math.min(t.scrollHeight, 140)}px`; }
$("question").addEventListener("input", () => { autosize(); updateComposer(); });
$("question").addEventListener("keydown", (e) => {
  // On a computer: Enter sends, Shift+Enter makes a new line. On phones the keyboard's Send/return key adds a line.
  if (e.key === "Enter" && !e.shiftKey && !isIOS() && matchMedia("(pointer: fine)").matches) { e.preventDefault(); $("ask").requestSubmit(); }
});

// ---------- chat attachments (v0.6): a photo or PDF of a problem, read on the device, NEVER saved ----------
// The file stays in memory only (no lesson, no IndexedDB). Pipeline: OCR / PDF text → maths & physics engines
// (checked results with steps) → a lesson card → the AI explains (Explain mode plan).
const pending = { file: null, thumb: null };
const ATT = {
  fr: { reading: "Je lis la photo…", readingPdf: "Je lis le PDF…", ocrPdf: "PDF scanné : je lis les pages avec la reconnaissance de texte…", read: "Ce que j'ai lu (vérifie)", paused: "J'ai mis l'IA en pause pour avoir assez de mémoire pour lire la photo. Elle redémarre toute seule à la prochaine question.", nothing: "Je n'arrive pas à lire de texte sur ce fichier.", tips: "Prends la photo de plus près, bien à plat, avec beaucoup de lumière, sans ombre. L'écriture à la main est difficile à lire : tape la question si tu peux.", failed: "Je n'ai pas pu lire ce fichier.", noAi: "Je n'ai pas trouvé de calcul que l'app sait vérifier, ni de fiche qui correspond. Télécharge l'IA (onglet AI) pour qu'elle t'explique ce problème.", noGpu: "Je n'ai pas trouvé de calcul que l'app sait vérifier, ni de fiche qui correspond. L'IA ne peut pas fonctionner sur cet appareil.", notSaved: "Rien n'est enregistré dans tes leçons." },
  de: { reading: "Ich lese das Foto…", readingPdf: "Ich lese das PDF…", ocrPdf: "Gescanntes PDF: ich lese die Seiten mit Texterkennung…", read: "Was ich gelesen habe (bitte prüfen)", paused: "Ich habe die KI pausiert, damit genug Speicher für das Foto da ist. Sie startet bei der nächsten Frage von selbst.", nothing: "Ich kann auf dieser Datei keinen Text lesen.", tips: "Fotografiere näher, flach, mit viel Licht und ohne Schatten. Handschrift ist schwer zu lesen: tippe die Frage, wenn du kannst.", failed: "Ich konnte diese Datei nicht lesen.", noAi: "Ich habe keine Rechnung gefunden, die die App prüfen kann, und keine passende Karte. Lade die KI herunter (Tab AI), damit sie die Aufgabe erklärt.", noGpu: "Ich habe keine Rechnung gefunden, die die App prüfen kann, und keine passende Karte. Die KI läuft auf diesem Gerät nicht.", notSaved: "Nichts wird in deinen Lektionen gespeichert." },
  en: { reading: "Reading the photo…", readingPdf: "Reading the PDF…", ocrPdf: "Scanned PDF: reading the pages with text recognition…", read: "What I read (check it)", paused: "I paused the AI to have enough memory to read the photo. It starts again by itself with the next question.", nothing: "I can't read any text in this file.", tips: "Take the photo closer, flat, with plenty of light and no shadow. Handwriting is hard to read: type the question if you can.", failed: "I couldn't read this file.", noAi: "I found no calculation the app can check and no matching lesson card. Download the AI (AI tab) so it can explain this problem.", noGpu: "I found no calculation the app can check and no matching lesson card. The AI can't run on this device.", notSaved: "Nothing is saved to your lessons." },
};
const attT = (lang) => ATT[lang] || ATT.en;

async function thumbnail(file) {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 240 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(bmp.width * scale)); c.height = Math.max(1, Math.round(bmp.height * scale));
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close?.();
    const url = c.toDataURL("image/jpeg", 0.75);
    c.width = 0; c.height = 0;
    return url;
  } catch { return null; } // e.g. HEIC on a browser that cannot decode it: no preview, OCR still tries
}

function clearAttachment() {
  pending.file = null; pending.thumb = null;
  $("attachChip").classList.add("hidden");
  $("attachThumb").classList.add("hidden");
  $("attachThumb").removeAttribute("src");
  $("attachName").textContent = "";
  updateComposer();
}
$("attach").onclick = () => $("chatFile").click();
$("attachRemove").onclick = clearAttachment;
$("chatFile").onchange = async () => {
  const f = $("chatFile").files?.[0];
  $("chatFile").value = "";
  if (!f) return;
  const err = attachError(f, state.convLang || langFrom(navigator.language || "fr"));
  if (err) { alert(err); return; }
  pending.file = f;
  pending.thumb = attachKind(f.name, f.type) === "image" ? await thumbnail(f) : null;
  $("attachName").textContent = f.name;
  if (pending.thumb) { $("attachThumb").src = pending.thumb; $("attachThumb").classList.remove("hidden"); }
  $("attachChip").classList.remove("hidden");
  updateComposer();
  $("question").focus();
};

function submitAttachment(typed, file, thumb) {
  const kind = attachKind(file.name, file.type);
  const head = thumb ? `<img class="att-thumb" src="${thumb}" alt="">` : `<span class="att-file">${esc(file.name)}</span>`;
  const item = { question: typed || file.name, userBubble: addBubble("user attached", head + esc(typed)), note: null, run: () => answerAttachment(typed, file) };
  if (running || queue.length) item.note = addBubble("note", `${tr("ui.queued", detectLanguage(typed || "") || state.lang)}`);
  queue.push(item);
  updateComposer();
  pump();
}

/** Memory guard: on an iPhone, a big AI + the photo reader would not fit in what iOS gives a web app. */
async function freeMemoryForReading(lang, bubble) {
  const loaded = state.engine ? llm.MODELS[llm.keyFromId(state.engineId)] : null;
  if (!mustUnloadForOcr(currentTier(), loaded)) return false;
  await llm.unloadSession();
  state.engine = null; state.engineId = null; updateStatus(); renderAi();
  bubble?.insertAdjacentHTML("beforeend", `<p class="meta paused">${esc(attT(lang).paused)}</p>`);
  state.lastPause = Date.now();
  return true;
}

async function readPdfAttachment(file, lang, bubble, setNote) {
  const lib = await getPdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, useSystemFonts: true }).promise;
  try {
    let text = "";
    const n = Math.min(doc.numPages, MAX_PDF_PAGES);
    for (let i = 1; i <= n; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      for (const item of content.items) if (typeof item.str === "string") text += item.str + (item.hasEOL ? "\n" : item.str.endsWith(" ") ? "" : " ");
      text += "\n";
      page.cleanup?.();
    }
    if (text.replace(/\s+/g, "").length >= 20) return text;
    // Scanned PDF: draw the first pages and read them with OCR (slow, a few pages only).
    setNote(attT(lang).ocrPdf);
    await freeMemoryForReading(lang, bubble);
    text = "";
    const m = Math.min(doc.numPages, MAX_OCR_PDF_PAGES);
    for (let i = 1; i <= m; i++) {
      const page = await doc.getPage(i);
      const vp1 = page.getViewport({ scale: 1 });
      const scale = Math.min(2, 2000 / Math.max(vp1.width, vp1.height));
      const vp = page.getViewport({ scale });
      const c = document.createElement("canvas");
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      text += `${await ocrImage(c, (p) => setNote(`${attT(lang).ocrPdf} ${i}/${m} · ${Math.round(p * 100)}%`), ocrLangsFor(lang, $("ocrLangSel").value))}\n`;
      c.width = 0; c.height = 0;
      page.cleanup?.();
    }
    return text;
  } finally {
    await doc.destroy?.();
  }
}

// ---------- v0.6.2: correcting the student's own text (typed, or read from a photo / PDF) ----------
const CORR = {
  fr: { head: "Correction de ton texte", mine: "Ton texte", unreadable: "Je n'arrive pas à lire ton texte sur cette photo : l'écriture est trop floue pour moi, alors je ne vais pas inventer une correction.", unreadableAny: "Je n'arrive pas à lire le texte sur cette photo : ce que j'ai lu n'a pas de sens, alors je préfère ne rien inventer.", tip: "Prends une photo plus près, bien à plat et bien éclairée (sans ombre), ou tape ton texte ici : je le corrige tout de suite.", askText: "Envoie-moi ton texte : tape-le ici ou prends-le en photo (), et je le corrige.", noAi: "Pour corriger ton texte, il faut l'IA : télécharge-la dans l'onglet AI.", noGpu: "Pour corriger ton texte, il faut l'IA, et elle ne peut pas fonctionner sur cet appareil.", meta: "Correction par l'IA : elle peut se tromper, vérifie avec ton prof." },
  de: { head: "Korrektur deines Textes", mine: "Dein Text", unreadable: "Ich kann deinen Text auf diesem Foto nicht lesen: die Schrift ist für mich zu unscharf, also erfinde ich keine Korrektur.", unreadableAny: "Ich kann den Text auf diesem Foto nicht lesen: was ich gelesen habe, ergibt keinen Sinn, also erfinde ich nichts.", tip: "Mach ein Foto von näher, flach und gut beleuchtet (ohne Schatten), oder tippe deinen Text hier ein: dann korrigiere ich ihn sofort.", askText: "Schick mir deinen Text: tippe ihn hier ein oder mach ein Foto (), dann korrigiere ich ihn.", noAi: "Zum Korrigieren braucht es die KI: lade sie im Tab AI herunter.", noGpu: "Zum Korrigieren braucht es die KI, und sie läuft auf diesem Gerät nicht.", meta: "Korrektur durch die KI: sie kann sich irren, frag im Zweifel die Lehrperson." },
  en: { head: "Correcting your text", mine: "Your text", unreadable: "I can't read your text in this photo: the writing is too blurry for me, so I won't make up a correction.", unreadableAny: "I can't read the text in this photo: what I read makes no sense, so I won't make anything up.", tip: "Take a closer, flat, well-lit photo (no shadow), or type your text here and I'll correct it right away.", askText: "Send me your text: type it here or take a photo (), and I'll correct it.", noAi: "Correcting your text needs the AI: download it in the AI tab.", noGpu: "Correcting your text needs the AI, and it can't run on this device.", meta: "Correction by the AI: it may be wrong, check with your teacher." },
};
const corrT = (lang) => CORR[lang] || CORR.en;
const proseWords = (t) => (String(t || "").match(/\p{L}{2,}/gu) || []).length;
/**
 * A typed message that asks for a correction: returns the student's text to correct ("" when they sent only the request),
 * or null when it is not a correction request. In "Check my work" mode a written answer of 8+ words (not a question) counts too.
 */
function correctionWanted(question) {
  if (wantsCorrection(question)) {
    const body = correctionBody(question);
    if (proseWords(body) >= 4) return body;
    if (!body.trim()) return "";
    return null; // "corrige : 2x+3=11 x=4" → the maths engine checks it
  }
  if (mode() === "check" && proseWords(question) >= 8 && !/\?\s*$/.test(question.trim()) && !/[=<>≤≥]/.test(question)) return question;
  return null;
}
/** The photo gave only noise: say so honestly, with the tip. No lesson card, no AI answer in its place. */
function unreadablePhoto(lang, kind, readHtml, paused, correcting, typed = "") {
  const c = corrT(lang);
  state.lastCard = null; state.lastMath = null; state.lastPhys = null;
  const b = addBubble("ai notfound unreadable", `<p><b>${esc(correcting ? c.unreadable : c.unreadableAny)}</b></p><p class="hint">${esc(c.tip)}</p>${readHtml}${paused && !readHtml.includes("paused") ? paused : ""}`);
  b.dataset.attachment = kind; b.dataset.unreadable = "1";
  state.history.push({ role: "user", content: (typed || kind).slice(0, 200) });
  return b;
}
/** The AI corrects the student's text: the text read is shown (so they can check it), then the AI's correction. */
async function answerCorrection({ instruction = "", text = "", lang, kind = "text", readHtml = "" }) {
  const c = corrT(lang);
  state.lastCard = null; state.lastMath = null; state.lastPhys = null;
  if (!text.trim()) {
    addBubble("ai notfound", `<p>${esc(c.askText)}</p>`);
    state.history.push({ role: "user", content: instruction.slice(0, 300) });
    return;
  }
  const bubble = addBubble("ai correction", `<p><b>${esc(c.head)}</b></p>${readHtml}<div class="meta answer-meta">${esc(c.meta)}</div>`);
  bubble.dataset.correction = "1";
  if (kind !== "text") bubble.dataset.attachment = kind;
  state.history.push({ role: "user", content: `${instruction ? `${instruction}\n` : ""}${text}`.slice(0, 600) });
  if (!state.gpu?.ok || !cached()) {
    bubble.insertBefore(Object.assign(document.createElement("p"), { textContent: state.gpu?.ok ? c.noAi : c.noGpu }), bubble.querySelector(".answer-meta"));
    return;
  }
  const box = document.createElement("div"); box.className = "ai-explain";
  bubble.insertBefore(box, bubble.querySelector(".answer-meta"));
  const textLang = detectLanguage(text, null) || lang;
  const messages = correctionMessages({ text, instruction, lang: CORR[lang] ? lang : textLang, fromPhoto: kind !== "text" });
  await runExplain({ box, button: null, messages, lang, title: c.head, meta: "", validate: () => ({ ok: true }), hiddenText: () => "", shallowRetry: false });
}

async function answerAttachment(typed, file) {
  const typedLang = detectLanguage(typed || "", null);
  let lang = typedLang || state.convLang || langFrom(navigator.language || "fr");
  const t0 = attT(lang);
  const kind = attachKind(file.name, file.type);
  const bubble = addBubble("ai typing reading", `<p class="loading-note">${esc(kind === "pdf" ? t0.readingPdf : t0.reading)}</p>`);
  const setNote = (txt) => { const n = bubble.querySelector(".loading-note"); if (n) n.textContent = txt; };
  let read = "";
  ocrConfidences = [];
  try {
    if (kind === "image") {
      await freeMemoryForReading(lang, bubble);
      read = await ocrImage(file, (p) => setNote(`${t0.reading} ${Math.round(p * 100)}%`), ocrLangsFor(typedLang, $("ocrLangSel").value));
    } else {
      // v0.7.0 (ARI, t174u): a whole book sent in the chat was cut to its first 10 pages / 4000 characters (cover, title
      // page, table of contents), so "résume La classe de maître Moda" could never work. A PDF longer than that is now
      // read in full as a book, kept on the phone, and the question is answered on the right story/chapter.
      if (!wantsCorrection(typed) && (await pdfPageCount(file)) > MAX_PDF_PAGES) { await answerBookAttachment(typed, file, lang, bubble); return; }
      read = await readPdfAttachment(file, lang, bubble, setNote);
    }
  } catch (e) {
    console.error(e);
    bubble.classList.remove("typing");
    bubble.innerHTML = `<p>${esc(t0.failed)}</p><p class="hint">${esc(t0.tips)}</p><details class="err-details"><summary>${esc(tr("err.details", lang))}</summary><pre>${esc(errorDetail(e))}</pre></details>`;
    return;
  }
  read = cleanOcr(read);
  const confidence = ocrConfidences.length ? ocrConfidences.reduce((a, b) => a + b, 0) / ocrConfidences.length : null; // null: a text PDF, not OCR
  if (!typedLang && read && ocrQuality(read, { confidence }).ok) { const l = detectLanguage(read, null); if (l) { lang = l; state.convLang = l; } } // v0.6.2: never from OCR noise
  state.lang = lang;
  const t = attT(lang);
  const paused = bubble.querySelector(".paused")?.outerHTML || "";
  bubble.remove();
  const readHtml = `<details class="read-text"><summary>${esc(t.read)}</summary><pre>${esc(read)}</pre><p class="meta">${esc(t.notSaved)}</p></details>${paused}`;
  const addRead = (b) => { if (!b) return; const meta = b.querySelector(".answer-meta"); if (meta) meta.insertAdjacentHTML("beforebegin", readHtml); else b.insertAdjacentHTML("beforeend", readHtml); b.dataset.attachment = kind; };
  if (!read) {
    const b = addBubble("ai notfound", `<p><b>${esc(t.nothing)}</b></p><p class="hint">${esc(t.tips)}</p>${paused}`);
    b.dataset.attachment = kind;
    return;
  }
  const question = combinedQuestion(typed, read);
  prevQuestionText = state.lastQuestion || "";
  state.lastQuestion = question;
  // v0.6.2 (ARI's iPhone, t170): "Corrige mon expression écrite" + a photo, or "Check my work" with a photo → the text
  // read is corrected. Before, the OCR noise of his handwriting matched a lesson card (IDH), and the AI explained that card.
  const quality = ocrQuality(read, { confidence });
  const correcting = wantsCorrection(typed) || mode() === "check";
  if (correcting) {
    // a photo of maths work (few words): the app's own engines still solve it, checked, with every step
    const solvedWork = quality.words < 8 ? solveFromText(read, { lang, solveMath, solvePhysics }) : null;
    if (solvedWork?.kind === "physics") { state.lastCard = null; state.lastMath = null; addRead(answerPhysics(solvedWork.line, solvedWork.res, lang, { problem: read })); return; }
    if (solvedWork?.kind === "math") { state.lastCard = null; state.lastPhys = null; addRead(answerMath(solvedWork.line, solvedWork.res, lang, { problem: read })); return; }
    if (!quality.ok) { unreadablePhoto(lang, kind, readHtml, paused, true, typed); return; }
    await answerCorrection({ instruction: typed, text: read, lang, kind, readHtml: readHtml.replace('<details class="read-text">', '<details class="read-text" open>') });
    return;
  }
  // 1. A calculation the app can check (physics, then maths), with every step.
  const solved = solveFromText(read, { lang, solveMath, solvePhysics }) || (typed ? solveFromText(question, { lang, solveMath, solvePhysics }) : null);
  if (solved?.kind === "physics") { state.lastCard = null; state.lastMath = null; addRead(answerPhysics(solved.line, solved.res, lang, { problem: read })); return; }
  if (solved?.kind === "math") { state.lastCard = null; state.lastPhys = null; addRead(answerMath(solved.line, solved.res, lang, { problem: read })); return; }
  // v0.6.2: only noise was read (blurry handwriting): say so, never a lesson card picked by a noise word
  if (!quality.ok && quality.words >= 6) { unreadablePhoto(lang, kind, readHtml, paused, false, typed); return; }
  // 2. A lesson card about it.
  let hit = null;
  try { hit = findCard(question); } catch (e) { console.warn("lesson pack", e); }
  if (hit) { addRead(answerCard(question, hit, lang)); return; }
  state.lastCard = null; state.lastPhys = null;
  // 3. The AI explains it (any model: the student explicitly sent a problem).
  if (!state.gpu?.ok || !cached()) {
    const b = addBubble("ai notfound", `<p>${esc(state.gpu?.ok ? t.noAi : t.noGpu)}</p>${nearCardsHtml(question, lang)}<div class="meta answer-meta">${esc(t.notSaved)}</div>`);
    wireNearCards(b, lang);
    addRead(b);
    state.history.push({ role: "user", content: question.slice(0, 600) });
    return;
  }
  const before = $("chat").querySelectorAll(".bubble.ai").length;
  await answer(question, { forceAi: true, problem: read });
  const all = $("chat").querySelectorAll(".bubble.ai");
  if (all.length > before) addRead(all[all.length - 1]);
}

// ---------- quiz ----------
function fillQuizLessons() {
  const sel = $("quizLesson");
  const keep = sel.value;
  sel.innerHTML = state.lessons.length ? state.lessons.map((l) => `<option value="${esc(l.id)}">${esc(l.title)}</option>`).join("") : "<option value=''>No lessons yet</option>";
  if (keep && state.lessons.some((l) => l.id === keep)) sel.value = keep;
  const can = state.gpu?.ok && cached();
  $("quizAi").disabled = !can;
  $("quizAi").title = can ? "" : "Download the AI first (AI tab)";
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
  if (!id) { setMsg($("quizMsg"), "No lesson yet: send your course or book (PDF) with the attach button in the Ask tab first.", "bad"); return null; }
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
  if (!state.gpu?.ok || !cached()) { setMsg($("quizMsg"), "Download the AI first (AI tab), or use flashcards without AI.", "bad"); return; }
  if (running) { setMsg($("quizMsg"), "Wait until the current answer is finished.", "bad"); return; }
  const l = await currentQuizLesson(); if (!l) return;
  const n = Number($("quizCount").value);
  running = { quiz: true }; state.busy = true; $("quizAi").disabled = true;
  setMsg($("quizMsg"), llm.isLoaded() ? "The AI is writing your quiz… (can take a minute on a phone)" : `${tr("ui.loadingAi", state.lang)}`);
  try {
    const id = await llm.resolveModelId(state.modelKey, state.f16);
    const raw = await llm.jsonChat(quizMessages(l.title, l.text, n), {
      id,
      onProgress: (r) => setMsg($("quizMsg"), `${tr("ui.loadingAi", state.lang)} ${Math.round((r.progress || 0) * 100)}%`),
      onRetry: () => setMsg($("quizMsg"), `${tr("ui.reloading", state.lang)}`),
    });
    const quiz = cleanQuiz(parseJsonLoose(raw), n);
    if (!quiz.questions.length && !quiz.flashcards.length) throw new Error("the AI did not give a usable quiz");
    setMsg($("quizMsg"), `${quiz.questions.length} questions, ${quiz.flashcards.length} flashcards. Made by AI: check them!`, "ok");
    renderQuiz(quiz);
  } catch (e) {
    console.error(e);
    const cards = offlineCards(l.text, n);
    showFriendlyError($("quizMsg"), e);
    $("quizMsg").append(Object.assign(document.createElement("div"), { textContent: "Here are flashcards made without AI instead." }));
    renderQuiz({ questions: [], flashcards: cards });
  } finally {
    running = null; state.busy = false; $("quizAi").disabled = false;
    state.engine = llm.isLoaded() ? llm.getSession().engine : null; state.engineId = llm.currentEngineId(); updateStatus();
    pump();
  }
};

// ---------- updates: an installed copy must replace itself ----------
// An installed web app is served from its own cache, and iOS only looks for a new service worker when the app is
// opened from scratch. So we ask often, ask the network directly (no HTTP cache), reload once when a new version takes
// over, and as a last resort clear our own caches and service worker. Lessons live in IndexedDB and are not touched.
const swVersionOf = (text) => /const VERSION = "([^"]+)"/.exec(text || "")?.[1] || null;
function askController() {
  return new Promise((resolve) => {
    const c = navigator.serviceWorker?.controller;
    if (!c) return resolve(null);
    const ch = new MessageChannel();
    const timer = setTimeout(() => resolve(null), 1500);
    ch.port1.onmessage = (e) => { clearTimeout(timer); resolve(e.data?.version || null); };
    c.postMessage({ type: "version" }, [ch.port2]);
  });
}
// Automatic reloads are rationed so they can never loop: at most ONE automatic reload while running a given build,
// and never more than 2 in 10 minutes whatever happens. Stored in localStorage so it survives the reload itself.
const RELOADS = "school-auto-reloads";
function readReloads() {
  try { return JSON.parse(localStorage.getItem(RELOADS) || "[]").filter((r) => Date.now() - r.t < 24 * 3600 * 1000); } catch { return []; }
}
function mayAutoReload() {
  const list = readReloads();
  if (list.some((r) => r.from === BUILD)) return false;
  if (list.filter((r) => Date.now() - r.t < 10 * 60 * 1000).length >= 2) return false;
  return true;
}
function reloadForUpdate() {
  if (state.busy) { state.reloadWhenIdle = true; return; } // never cut an answer in half
  if (!mayAutoReload()) return;
  try { localStorage.setItem(RELOADS, JSON.stringify([...readReloads(), { from: BUILD, t: Date.now() }])); } catch { return; } // no storage = no guard = no auto reload
  location.reload();
}
async function hardReset() {
  if (!mayAutoReload()) return;
  try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch { /* ignore */ }
  try { for (const k of await caches.keys()) if (k.startsWith("school-llm-app-")) await caches.delete(k); } catch { /* ignore */ }
  reloadForUpdate();
}
let swReg = null;
async function checkForUpdate() {
  if (!swReg || !navigator.onLine) return;
  try { await swReg.update(); } catch { /* offline or blocked: try again later */ }
  try {
    const res = await fetch(asset("sw.js"), { cache: "no-store" });
    if (!res.ok) return;
    const latest = swVersionOf(await res.text());
    state.swBuild = await askController();
    showVersion();
    if (!latest || latest === BUILD) return;
    // The server has a newer build than the one running. Give the normal update a few seconds, then force it.
    await new Promise((r) => setTimeout(r, 6000));
    const now = await askController();
    if (now !== latest) await hardReset();
    else reloadForUpdate();
  } catch { /* offline: fine */ }
}
async function registerSW() {
  if (!("serviceWorker" in navigator) || new URLSearchParams(location.search).has("no-sw")) return;
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  // The new service worker asks open pages "who?": pages that answer reload themselves (when idle); others it reloads.
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data?.type === "who") { try { e.source?.postMessage({ type: "here", build: BUILD }); } catch { /* ignore */ } }
  });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return; // the very first install does not need a reload
    reloading = true;
    reloadForUpdate();
  });
  try { swReg = await navigator.serviceWorker.register(asset("sw.js"), { scope: asset("./"), updateViaCache: "none" }); } catch (e) { console.warn("Offline mode not available:", e); return; }
  navigator.serviceWorker.ready.then(async () => { state.swBuild = await askController(); showVersion(); });
  checkForUpdate();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkForUpdate(); });
  window.addEventListener("online", () => checkForUpdate());
  setInterval(() => checkForUpdate(), 30 * 60 * 1000);
}

// ---------- version (visible, so a screenshot shows which copy is running) ----------
function showVersion() {
  const sw = state.swBuild && state.swBuild !== BUILD ? ` · sw ${state.swBuild.slice(0, 6)}` : "";
  // v0.8.0 (ARI t212u): the header shows only the clean version; the build hash stays in build.js / sw.js for cache-busting.
  void sw;
  document.querySelectorAll(".app-version").forEach((el) => { el.textContent = `v${APP_VERSION}`; el.dataset.build = BUILD; });
}

// ---------- start ----------
async function init() {
  showVersion();
  registerSW();
  setupInstallTip();
  llm.setSessionListener((sess) => {
    state.engine = sess.loaded && !sess.suspect ? sess.engine : null;
    state.engineId = state.engine ? sess.id : null;
    state.loading = sess.loading;
    if (document.documentElement.dataset.ready) {
      updateStatus(); renderAi();
      // a dead engine is reloaded when the next question is sent, not here (no surprise memory spikes)
    }
  });
  // Settings from 0.5.0 and older are kept (chosen model, lessons); the device is asked in the AI tab.
  const mig = migrateSettings({ modelKey: await store.getSetting("modelKey"), deviceId: await store.getSetting("deviceId") }, llm.MODELS);
  state.modelKey = mig.modelKey; state.deviceId = mig.deviceId;
  if (!currentTier().models.includes(state.modelKey)) state.modelKey = "small";
  syncPhone();
  state.explainMode = !!(await store.getSetting("explainMode"));
  $("explainMode").checked = state.explainMode;
  await refreshLessons();
  try { renderPack(); } catch (e) { console.warn("lesson pack", e); }
  state.gpu = await llm.checkWebGPU();
  state.f16 = state.gpu.f16 !== false;
  if (state.gpu.ok) {
    for (const key of Object.keys(llm.MODELS)) {
      for (const f16 of [true, false]) {
        const id = llm.modelId(key, f16);
        state.downloaded[id] = await llm.isDownloaded(id);
      }
    }
  }
  if (Object.values(state.downloaded).some(Boolean)) llm.keepStorage(); // v0.8.0: keep the downloaded model on the phone
  // The AI is NOT loaded here, even when it is on the phone: it starts when you send a question (or tap a model).
  // If the last start was killed by iOS (crash note still there), open in safe mode with the small model.
  const crashed = llm.lastRunCrashed();
  if (crashed) showSafeMode(crashed);
  updateStatus(); renderAi();
  document.documentElement.dataset.ready = "1";
  watchLifecycle();
}
init();
// ---------- Feedback (v0.6.0): a page opened from the AI tab, sent with mailto: (no server) ----------
function fbUiLang() { return fbLang(state.lang); }
function collectTech() {
  const m = llm.MODELS[state.modelKey];
  const d = typeof deviceById === "function" ? deviceById(state.deviceId) : null;
  let modelId = state.engineId || "";
  try { if (!modelId && m) modelId = llm.modelId(state.modelKey, state.f16); } catch { /* ignore */ }
  return {
    version: APP_VERSION,
    build: String(BUILD || "").slice(0, 6),
    modelKey: state.modelKey || "",
    modelLabel: m ? `${m.label} · ${m.asai || m.label}` : "",
    modelId,
    deviceId: state.deviceId || "",
    deviceName: d?.name || "",
    ua: typeof navigator !== "undefined" ? navigator.userAgent : "",
    lastError: state.lastAiError,
    lite: typeof llm.isLite === "function" ? !!llm.isLite() : false,
    f16: state.f16 !== false,
  };
}
function currentFeedback() {
  const lang = fbUiLang();
  const kind = document.querySelector(".fb-type.active")?.dataset.kind || "idea";
  const text = $("fbText")?.value || "";
  const includeTech = !!$("fbTech")?.checked;
  return composeFeedback({ kind, version: APP_VERSION, text, includeTech, tech: includeTech ? techInfo(collectTech(), lang) : "", lang });
}
function renderFeedbackEntry() {
  const t = fbT(fbUiLang());
  if ($("fbEntryTitle")) $("fbEntryTitle").textContent = `${t.entryTitle}`;
  if ($("fbEntryHint")) $("fbEntryHint").textContent = t.entryHint;
  if ($("openFeedback")) $("openFeedback").textContent = t.entryBtn;
}
function renderFeedback() {
  const lang = fbUiLang();
  const t = fbT(lang);
  $("fbBack").textContent = t.back;
  $("fbTitle").textContent = t.title;
  $("fbIntro").textContent = t.intro;
  $("fbIdea").textContent = t.idea;
  $("fbProblem").textContent = t.problem;
  $("fbTextLabel").textContent = t.textLabel;
  $("fbText").placeholder = t.placeholder;
  $("fbTechLabel").textContent = t.tech;
  $("fbTechHint").textContent = t.techHint;
  $("fbPrivacy").textContent = t.privacy;
  $("fbSend").textContent = t.send;
  $("fbCopy").textContent = t.copy;
  const includeTech = !!$("fbTech").checked;
  $("fbTechPreview").classList.toggle("hidden", !includeTech);
  if (includeTech) $("fbTechPreview").textContent = techInfo(collectTech(), lang);
  const has = ($("fbText").value || "").trim().length >= 2;
  const mail = currentFeedback();
  const a = $("fbSend");
  if (has) { a.href = mail.url; a.removeAttribute("aria-disabled"); }
  else { a.href = "#"; a.setAttribute("aria-disabled", "true"); }
  a.dataset.to = mail.to;
}
$("openFeedback").onclick = () => showTab("feedback");
$("fbBack").onclick = () => showTab("ai");
document.querySelectorAll(".fb-type").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll(".fb-type").forEach((x) => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    if (b.dataset.kind === "problem" && $("fbTech") && !$("fbText").dataset.touchedTech) $("fbTech").checked = true;
    renderFeedback();
  };
});
$("fbText").addEventListener("input", renderFeedback);
$("fbTech").addEventListener("change", renderFeedback);
$("fbSend").addEventListener("click", (e) => {
  if (($("fbText").value || "").trim().length < 2) {
    e.preventDefault();
    const t = fbT(fbUiLang());
    $("fbStatus").textContent = t.needText;
    $("fbStatus").className = "msg";
    $("fbStatus").classList.remove("hidden");
  }
});
$("fbCopy").onclick = async () => {
  const t = fbT(fbUiLang());
  const text = ($("fbText").value || "").trim();
  $("fbStatus").classList.remove("hidden");
  if (text.length < 2) { $("fbStatus").textContent = t.needText; $("fbStatus").className = "msg"; return; }
  const mail = currentFeedback();
  let ok = false;
  try { await navigator.clipboard.writeText(mail.copy); ok = true; } catch { /* fallback */ }
  if (!ok) {
    try {
      const ta = document.createElement("textarea");
      ta.value = mail.copy; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.left = "-9999px";
      document.body.append(ta); ta.select(); ok = document.execCommand("copy"); ta.remove();
    } catch { ok = false; }
  }
  if (ok) { $("fbStatus").textContent = t.copied; $("fbStatus").className = "msg ok"; }
  else { $("fbStatus").textContent = `${t.copyFail}

${mail.copy}`; $("fbStatus").className = "msg"; }
};

window.__app = { state, ask: submitQuestion, importFiles, showTab, llm, chooseDevice, currentTier, collectTech, currentFeedback };

