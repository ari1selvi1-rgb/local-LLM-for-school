// On-device AI with WebLLM (MLC). Runs on the phone's graphics chip through WebGPU.
// The model is downloaded once from Hugging Face and then kept in the browser cache.
//
// "Cached" (on disk) and "loaded" (in memory, this session) are different things. "Ready" is only shown after a
// load in THIS session finished. iOS can freeze or kill the worker or the GPU while the page lives on: the engine
// object then looks fine but cannot answer ("ModelNotLoadedError", "Object has already been disposed",
// "Device was lost"). So every request goes through one lock, a lost engine is thrown away and a brand-new one is
// built (never reused), and the request is retried once.
//
// v0.2 (lessons from Local Friend 0.1.4): explicit 4k context + small prefill chunks (less GPU memory),
// a crash note in localStorage around loads/answers so the app can open in safe mode after iOS kills it,
// watchdog timeouts, and GPU device-lost messages from the worker.
import { errorKey as _errorKey, errorDetail as _errorDetail } from "./errors.js";
import { BUILD } from "./build.js";
import { fitPrompt, promptTokens, MAX_PROMPT_TOKENS } from "./budget.js";

export const MODELS = {
  small: {
    key: "small", base: "Qwen2.5-0.5B-Instruct", asai: "Asai p1", label: "Asai p1 — Small & safe", params: "0.49B",
    detail: "Asai p1. Works on every recent iPhone. Quick, but makes more mistakes (maths is checked by the app's calculator anyway).",
    downloadMB: 280, memoryMB: 950, risky: false, free: false,
  },
  better: {
    key: "better", base: "Qwen2.5-1.5B-Instruct", asai: "Asai p2", label: "Asai p2 — Smarter (big)", params: "1.54B",
    detail: "Asai p2. Much better French and explanations, slower. Needs an iPhone with 8 GB or more (15 Pro, 16, 17, Air, 18 Pro) or an iPad. It is at the edge of what iOS allows a web app, so the app may be closed.",
    downloadMB: 870, memoryMB: 1650, risky: true, free: true,
  },
  exp: {
    key: "exp", base: "Qwen3.5-0.8B", asai: "Asai p3", label: "Asai p3 (experimental)", params: "0.8B", experimental: true,
    detail: "Asai p3, the newest model family: half the download of Asai p2, but its own scores are a bit lower than Asai p2 (and much lower in maths). Uses about as much memory as Asai p2. Not tested on a real iPhone yet: try it and compare.",
    downloadMB: 450, memoryMB: 1650, risky: true, free: false,
  },
  ipad35: {
    key: "ipad35", base: "Qwen3.5-4B", asai: "Asai Luna", label: "Asai Luna (iPad only)", params: "4B",
    detail: "Asai Luna, the newest and strongest model here. Only on iPad (M1 or newer) or a computer. Needs about 3.9 GB of the ~5 GB iPadOS gives a web app: close other apps first. Big download (2.4 GB), use Wi-Fi.",
    downloadMB: 2390, memoryMB: 3900, memoryMB32: 4700, risky: true, free: true,
  },
  ipad4b: {
    key: "ipad4b", base: "Qwen3-4B", asai: "Asai Helios", label: "Asai Helios (iPad only)", params: "4.0B",
    detail: "Asai Helios. Very good reasoning, and about 0.45 GB less memory than Asai Luna: choose it if the iPad closes the app with Asai Luna. Only on iPad (M1 or newer) or a computer. Big download, use Wi-Fi.",
    downloadMB: 2270, memoryMB: 3450, memoryMB32: 4350, risky: true, free: true,
  },
};

/**
 * v0.8.0: fine-tuned Asai weights ("native recall": the lessons are in the model's own weights). Empty until ARI's
 * fine-tuned models are trained and hosted on Hugging Face (see /workspace/v080-finetune/README.md). Each entry is a
 * WebLLM model_list record ({ model, model_id, model_lib, vram_required_MB, low_resource_required, overrides }); a
 * MODELS entry points at it with `ids: { f16, f32 }` and is marked `native: true`. With this list empty, the app uses
 * WebLLM's own prebuilt list, exactly as before.
 */
export const CUSTOM_MODEL_LIST = [];

/**
 * v0.8.0 (ARI t200u): the five fine-tuned Asai models, in training order (p1 and p2 first: the most used).
 * `repo` = Hugging Face repo name (per quantization), `hfBase` = the exact base model fine-tuned (see
 * /workspace/v080-finetune), `lib` = WebLLM's prebuilt WebGPU library of the SAME architecture (reused as is),
 * `vram` / `overrides` = copied from WebLLM's prebuilt entry of the base model. The model ids keep the base prefix
 * ("Qwen2.5-0.5B-Instruct-AsaiSchool-q4f16_1-MLC") so every engine rule keyed on it still applies.
 * OFF until the weights are trained and hosted: set FINETUNE.hfUser + FINETUNE.ready (keys whose repos are public).
 */
export const FINETUNE = { hfUser: "", ready: [] }; // e.g. { hfUser: "<hf-account>", ready: ["small", "better"] }
const QWEN35_OVERRIDES = { context_window_size: 4096, max_history_size: 1, conv_config: { stop_token_ids: [248046, 248044] } };
export const ASAI_FINETUNES = {
  small: { repo: "Asai-p1-school", hfBase: "Qwen/Qwen2.5-0.5B-Instruct", lib: "Qwen2-0.5B-Instruct", vram: { q4f16_1: 944.62, q4f32_1: 1060.2 }, low: true, overrides: { context_window_size: 4096 } },
  better: { repo: "Asai-p2-school", hfBase: "Qwen/Qwen2.5-1.5B-Instruct", lib: "Qwen2-1.5B-Instruct", vram: { q4f16_1: 1629.75, q4f32_1: 1888.97 }, low: true, overrides: { context_window_size: 4096 } },
  exp: { repo: "Asai-p3-school", hfBase: "Qwen/Qwen3.5-0.8B", lib: "Qwen3.5-0.8B", vram: { q4f16_1: 1629.49, q4f32_1: 1894.19 }, low: true, overrides: QWEN35_OVERRIDES },
  ipad35: { repo: "Asai-Luna-school", hfBase: "Qwen/Qwen3.5-4B", lib: "Qwen3.5-4B", vram: { q4f16_1: 3867.82, q4f32_1: 4680.36 }, low: false, overrides: QWEN35_OVERRIDES },
  ipad4b: { repo: "Asai-Helios-school", hfBase: "Qwen/Qwen3-4B", lib: "Qwen3-4B", vram: { q4f16_1: 3431.59, q4f32_1: 4327.71 }, low: true, overrides: { context_window_size: 4096 } },
};
export const finetuneId = (key, q = "q4f16_1") => `${MODELS[key].base}-AsaiSchool-${q}-MLC`;
/** The WebLLM model_list records of the fine-tuned models (both quantizations per model). */
export function asaiFinetuneEntries(hfUser = FINETUNE.hfUser, keys = FINETUNE.ready) {
  if (!hfUser) return [];
  return keys.filter((k) => ASAI_FINETUNES[k]).flatMap((k) => ["q4f16_1", "q4f32_1"].map((q) => {
    const f = ASAI_FINETUNES[k];
    return {
      model: `https://huggingface.co/${hfUser}/${f.repo}-${q}-MLC`, model_id: finetuneId(k, q),
      model_lib: `https://raw.githubusercontent.com/mlc-ai/binary-mlc-llm-libs/main/web-llm-models/v0_2_87/base/${f.lib}-${q}_cs1k-webgpu.wasm`,
      vram_required_MB: f.vram[q], low_resource_required: f.low, overrides: structuredClone(f.overrides),
    };
  }));
}
/** Turn the fine-tuned weights on for `keys`: their records go to CUSTOM_MODEL_LIST, the models switch to native mode. */
export function enableFinetunes(hfUser = FINETUNE.hfUser, keys = FINETUNE.ready) {
  for (const e of asaiFinetuneEntries(hfUser, keys)) if (!CUSTOM_MODEL_LIST.some((x) => x.model_id === e.model_id)) CUSTOM_MODEL_LIST.push(e);
  for (const k of keys) if (MODELS[k] && hfUser) { MODELS[k].ids = { f16: finetuneId(k, "q4f16_1"), f32: finetuneId(k, "q4f32_1") }; MODELS[k].native = true; }
}
enableFinetunes();
export const appConfigOf = (w) => (CUSTOM_MODEL_LIST.length
  ? { ...w.prebuiltAppConfig, model_list: [...CUSTOM_MODEL_LIST, ...w.prebuiltAppConfig.model_list] }
  : w.prebuiltAppConfig);
/** A model whose fine-tuned weights know the lessons: it may answer without the lesson text in the prompt. */
export const isNativeKey = (key) => !!MODELS[key]?.native;

/**
 * Qwen3 / Qwen3.5 "think" before answering by default (slow, and the thinking would be shown): switch it off.
 * The bundled WebLLM supports extra_body.enable_thinking = false: it pre-fills an empty <think></think> block, exactly like
 * the models' own chat template does with enable_thinking=False. Qwen3.5 does NOT support the "/no_think" soft switch
 * (Qwen3.5 model card), so that is only added for Qwen3 as a second safety net. <think> blocks are stripped anyway.
 */
export const thinks = (id) => /^Qwen3(\.5)?-/.test(String(id || ""));
export const isQwen35 = (id) => /^Qwen3\.5-/.test(String(id || ""));
export const thinkingOff = (id) => (thinks(id) ? { extra_body: { enable_thinking: false } } : {});
export function prepareMessages(id, messages) {
  if (!thinks(id) || isQwen35(id) || !messages.length) return messages;
  const out = messages.map((m) => ({ ...m }));
  const last = out[out.length - 1];
  if (last.role === "user" && !/\/no_think\s*$/.test(last.content)) last.content = `${last.content} /no_think`;
  return out;
}
/** Remove <think>…</think> (also an unfinished one while streaming). */
export function stripThinking(text) {
  let t = String(text ?? "").replace(/<think>[\s\S]*?<\/think>\s*/g, "");
  const open = t.indexOf("<think>");
  if (open >= 0) t = t.slice(0, open);
  return t.replace(/^\s+/, "");
}

const params = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
const hooks = {
  mock: params.has("mock-ai"), instant: false, failNext: 0, disposedNext: 0, loadCount: 0, loadImpl: null, downloaded: null,
  loadDelayMs: Number(params.get("mock-load-ms")) || undefined, // ?mock-load-ms=300 makes the fake load slow, for tests
  slowMs: Number(params.get("mock-token-ms")) || undefined,
  parrot: params.has("mock-parrot"), // test: the fake AI copies its previous answer, like the real 0.5B did
  cardWrong: params.has("mock-card-wrong"), // test: the fake AI gives the wrong relative-clause rule seen on ARI's phone
  tiny: 0, // test: the next N free-form fake answers are the 0.5B's non-answer "POURQUOI ?"
  bookWrong: false, // test: the fake AI rewords a book summary with invented names and numbers
  cardNonsense: false, // test: the fake AI explains a card with invented physics (seen on ARI's phone)
  mathWrong: params.has("mock-math-wrong"), // test: the fake AI contradicts the verified maths
  explainShort: 0, // test: the next N Explain-mode answers are a one-liner (must be asked again)
  firstTokenMs: 120000, // no first token for this long = the engine is dead
  tokenMs: 60000,       // no next token for this long = the engine is dead
  requests: [],         // test: what was sent (messages + sampling)
};

export const isMock = () => hooks.mock;
export function configureLlm(opts = {}) {
  if (opts.reset) resetSession();
  for (const k of Object.keys(opts)) if (k !== "reset") hooks[k] = opts[k];
  exposeTest();
}

function withTimeout(promise, ms, what) {
  // The loser of the race may fail later (e.g. "Object has already been disposed" after we gave up on it): never leave that unhandled.
  Promise.resolve(promise).catch(() => {});
  if (!ms || ms <= 0) return promise;
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => { const e = new Error(`${what}: no response after ${Math.round(ms / 1000)}s`); e.name = "EngineTimeoutError"; reject(e); }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
const quietly = (promise, ms = 3000) => withTimeout(Promise.resolve(promise), ms, "engine").catch(() => {});

/** One lock for everything that touches the engine (load, answer, unload): an engine is never replaced mid-answer. */
let chain = Promise.resolve();
function withLock(fn) {
  const run = chain.then(fn);
  chain = run.catch(() => {});
  return run;
}

// ---- crash note ----
// iOS kills the whole page (no error, no event) when the AI uses too much memory. A note is written before loading
// or answering and removed after; if the app starts and the note is still there, the last attempt crashed.
const CRUMB = "school-ai-busy";
function crumbSet(id, phase) { try { localStorage.setItem(CRUMB, JSON.stringify({ id, phase, t: Date.now() })); } catch { /* no storage */ } }
export function clearCrash() { try { localStorage.removeItem(CRUMB); } catch { /* no storage */ } }
export function lastRunCrashed() {
  try { const v = localStorage.getItem(CRUMB); return v ? JSON.parse(v) : null; } catch { return null; }
}

let webllm = null;
async function lib() {
  if (!webllm) webllm = await import("../vendor/web-llm/index.js");
  return webllm;
}

/** Can this browser run the AI? {ok, f16, reason} */
export async function checkWebGPU() {
  if (hooks.mock) return { ok: true, f16: true, mock: true };
  if (typeof navigator === "undefined" || !("gpu" in navigator)) return { ok: false, reason: "no-webgpu" };
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) return { ok: false, reason: "no-adapter" };
    return { ok: true, f16: adapter.features.has("shader-f16"), maxBuffer: adapter.limits?.maxBufferSize };
  } catch (e) {
    return { ok: false, reason: "error", detail: String(e?.message || e) };
  }
}

/** f16 builds are faster; older GPUs without shader-f16 get the f32 build of the same model. */
export const modelId = (key, f16 = true) => MODELS[key].ids?.[f16 ? "f16" : "f32"] || MODELS[key].ids?.f16 || `${MODELS[key].base}-${f16 ? "q4f16_1" : "q4f32_1"}-MLC`;
export const otherId = (id) => {
  if (!id) return null;
  if (id.includes("-q4f16_1-")) return id.replace("-q4f16_1-", "-q4f32_1-");
  if (id.includes("-q4f32_1-")) return id.replace("-q4f32_1-", "-q4f16_1-");
  return null;
};
export const keyFromId = (id) => Object.keys(MODELS).find((k) => id && Object.values(MODELS[k].ids || {}).includes(id))
  || Object.keys(MODELS).find((k) => id && id.startsWith(MODELS[k].base)) || null;

// ---- model cache (on disk) ----
const memDownloaded = new Set();
function mockCacheHas(id) {
  if (hooks.downloaded) return hooks.downloaded.has(id);
  if (memDownloaded.has(id)) return true;
  try { return typeof localStorage !== "undefined" && (localStorage.getItem("mock-ai-downloaded") || "").split("|").includes(id); } catch { return false; }
}
function mockCacheAdd(id) {
  memDownloaded.add(id);
  try { const cur = (localStorage.getItem("mock-ai-downloaded") || "").split("|").filter(Boolean); if (!cur.includes(id)) localStorage.setItem("mock-ai-downloaded", [...cur, id].join("|")); } catch { /* node */ }
  hooks.downloaded?.add(id);
}
function mockCacheRemove(id) {
  memDownloaded.delete(id);
  hooks.downloaded?.delete(id);
  try { localStorage.setItem("mock-ai-downloaded", (localStorage.getItem("mock-ai-downloaded") || "").split("|").filter((x) => x && x !== id).join("|")); } catch { /* node */ }
}

// v0.8.0 (ARI t198u: "each time I close the app … I have to redownload the AI"): a model that loaded once is
// remembered here. Used only when the real cache check FAILS (throws), never to hide a model that is really gone.
const HAVE = "school-ai-have";
const haveList = () => { try { return JSON.parse(localStorage.getItem(HAVE) || "[]"); } catch { return []; } };
export function rememberDownload(id, on = true) {
  if (!id) return;
  try {
    const cur = haveList().filter((x) => x !== id);
    localStorage.setItem(HAVE, JSON.stringify(on ? [...cur, id] : cur));
  } catch { /* no storage */ }
}
export const remembered = (id) => haveList().includes(id);

/** Ask the browser to keep the app's storage (the AI model) even when the phone is short of space. Best effort. */
export async function keepStorage() {
  try { return (await navigator.storage?.persisted?.()) || (await navigator.storage?.persist?.()) || false; } catch { return false; }
}

/**
 * Is the model on this device? Checks WebLLM's real Cache Storage ("webllm/model": tensor-cache.json + every shard).
 * A check that throws (iOS can fail the first Cache Storage call right after a cold start) is retried once; if it still
 * fails, the model counts as present when it loaded before (it then loads from the phone, or downloads if really gone).
 */
export async function isDownloaded(id) {
  if (!id) return false;
  if (hooks.mock) return mockCacheHas(id);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const w = await lib();
      return await w.hasModelInCache(id, appConfigOf(w));
    } catch (e) {
      if (attempt) { console.warn("model cache check failed", e); return remembered(id); }
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  return false;
}

/**
 * The words under the progress bar. fromDisk = the model was found on the phone before loading: then it is NEVER called
 * a download (WebLLM's "Start to fetch params" and "Loading model from cache[…]: 120MB loaded" used to read as
 * "Downloading the AI… (120 MB)", which looked like a new download every time the app was reopened).
 */
export function progressLabel(text, progress = 0, fromDisk = false) {
  const t = String(text || "");
  const pct = Math.round((progress || 0) * 100);
  const mb = t.match(/(\d+)MB (?:fetched|loaded)/);
  if (/Loading model from cache\[/.test(t) || (fromDisk && /fetch|cache|download/i.test(t) && !/Fetching param cache\[/.test(t))) {
    return `📱 Loading the AI from your phone (no download)… ${pct}%`;
  }
  if (/Fetching param cache\[/.test(t)) {
    return `${fromDisk ? "⬇️ The AI was no longer on this phone: downloading it again" : "⬇️ Downloading the AI (only once)"}… ${pct}%${mb ? ` (${mb[1]} MB)` : ""}`;
  }
  if (/Start to fetch|fetch/i.test(t)) return fromDisk ? "📱 Loading the AI from your phone (no download)…" : "⬇️ Starting the download…";
  if (/shader|compil/i.test(t)) return `Preparing the AI for your device… ${pct}%`;
  return `${t.slice(0, 120)}${pct ? ` (${pct}%)` : ""}`;
}

/** Prefer the GPU-matching build; if only the other build is cached, use that so nothing is downloaded twice. */
export async function resolveModelId(key, preferF16 = true) {
  const preferred = modelId(key, preferF16);
  const other = modelId(key, !preferF16);
  if (await isDownloaded(preferred)) return preferred;
  if (await isDownloaded(other)) return other;
  return preferred;
}

export async function deleteDownloaded(id) {
  if (session.id === id || session.id === otherId(id)) await unloadSession();
  rememberDownload(id, false); rememberDownload(otherId(id), false);
  if (hooks.mock) { mockCacheRemove(id); if (otherId(id)) mockCacheRemove(otherId(id)); return; }
  const w = await lib();
  await w.deleteModelAllInfoInCache(id, appConfigOf(w));
  const alt = otherId(id);
  if (alt) { try { await w.deleteModelAllInfoInCache(alt, appConfigOf(w)); } catch { /* not cached */ } }
}

// ---- session: what is actually in memory right now ----
const session = { engine: null, worker: null, workerName: null, id: null, loaded: false, loading: null, suspect: false, recoveries: 0 };
let loadGen = 0;
let listener = null;
let waitingForLoad = 0;

export const setSessionListener = (fn) => { listener = fn; };
const snapshot = () => ({ engine: session.engine, id: session.id, loaded: session.loaded, loading: !!session.loading || waitingForLoad > 0, suspect: session.suspect, recoveries: session.recoveries });
function notify() { try { listener?.(snapshot()); } catch { /* the UI must never break the engine */ } }

export const isLoaded = () => !!(session.loaded && session.engine && session.id && !session.suspect);
export const isLoading = () => !!session.loading || waitingForLoad > 0;
export const isSuspect = () => session.suspect;
export const currentEngineId = () => (session.loaded ? session.id : null);
export const getSession = () => snapshot();
export function markSuspect() {
  if (session.engine || session.loaded) session.suspect = true;
  notify();
}

export async function unloadSession() {
  try { session.engine?.interruptGenerate?.(); } catch { /* ignore */ } // stop a running answer first, then wait for it
  return withLock(unloadNow);
}
async function unloadNow() {
  loadGen += 1;
  const { engine, worker } = session;
  Object.assign(session, { engine: null, worker: null, workerName: null, loaded: false, suspect: false, id: null });
  notify();
  await quietly(engine?.unload?.());
  try { worker?.terminate?.(); } catch { /* already dead */ }
}

export function resetSession() {
  try { session.worker?.terminate?.(); } catch { /* ignore */ }
  Object.assign(session, { engine: null, worker: null, workerName: null, id: null, loaded: false, loading: null, suspect: false, recoveries: 0 });
  loadGen += 1;
  waitingForLoad = 0;
  chain = Promise.resolve();
}

/** For tests: keep the engine object (so the UI might think it is ready) but make the next request fail, like iOS killing the worker. */
export function simulateWorkerCrash() {
  if (session.engine) session.engine.dead = true;
  session.suspect = true;
  notify();
}

/** For tests only: what iOS does to the worker. */
export const testHooks = () => hooks;
export function debugKillWorker() { try { session.worker?.terminate?.(); } catch { /* ignore */ } if (session.engine) session.engine.hung = true; }
export function debugUnloadInPlace() { return session.engine?.unload?.(); } // worker alive but model gone → real ModelNotLoadedError

export function isEngineLost(e) {
  const msg = `${e?.name || ""} ${e?.message || e}`;
  return /already been disposed|has been disposed|Object.*disposed|disposed|EngineTimeout|ModelNotLoaded|WorkerEngineModelNotLoaded|not loaded before trying to complete|DeviceLost|device (was )?lost|Instance (reference|dropped)|GPUDevice.*lost|worker.*(died|terminated|killed|error)|Failed to execute 'postMessage'/i.test(msg);
}

/** Pill / UI state. Ready is only when the model is in memory in this session. */
export function statusKind({ loading, loaded, gpuOk, downloaded } = {}) {
  if (loading) return "loading";
  if (loaded) return "ready";
  if (gpuOk === false) return "nogpu";
  if (downloaded) return "downloaded";
  return "get";
}

// ---- test / mock engine (only with ?mock-ai or configureLlm({mock:true})) ----
function notLoadedError() {
  const e = new Error("Model not loaded before trying to complete ChatCompletionRequest. Please ensure you have called MLCEngine.reload(model) to load the model before initiating APIs, or initialize your engine using CreateMLCEngine() with a valid model configuration.");
  e.name = "ModelNotLoadedError";
  return e;
}
const disposedError = () => new Error("Object has already been disposed");

const MOCK_LOOP = ["En français, les temps du récit sont des phrases qui expliquent où et quand se passe quelque chose dans la narration. Voici un exemple de 120 mots :", "",
  "1. Hier, je suis allé au parc ; il faisait beau.", "2. Il avait oublié ses clés.", "3. Il savait qu'elle viendrait.", "4. Il faisait nuit ; le vent soufflait.",
  "5. Il était allé au parc ; il entendit des bruits.", "6. Je suis allé au parc ; il faisait beau.", "7. Il était allé au parc ; il entendit des bruits.",
  "8. Il s'est levé pour aller au parc.", "9. Il était allé au parc ; il entendit des bruits.", "10. Il s'est levé pour aller au parc ; il entendit des bruits.",
  ...Array.from({ length: 10 }, (_, i) => `${i + 11}. Il était allé au parc ; il entendit des bruits.`), "21. Il savait qu'elle viendrait.", "22. Il avait oublié ses clés.",
  ...Array.from({ length: 10 }, (_, i) => `${i + 23}. Il savait qu'elle viendrait ;`), "33. Itu, je suis arrivée à l'entrée du parc;", "",
  "Il savait également que c'était une journée très pleine de bonheur et de chaleur, car la pluie n'avait pas encore commencée alors que nous avions décidé de partir vers le centre ville pour acheter nos bières préférées lors de notre première journée d'étude..."].join("\n");
const MOCK_LATEX = "Pour résoudre ce système d'inéquations, on suit ces étapes :\n\n\\begin{enumerate}\n\\item \\textbf{Étape 1 :} On commence par résoudre la première inéquation : $2x - 1 > 3$ donne $x > 2$.\n\\item \\textbf{Étape 2 :} On résout la deuxième inéquation : $x + 4 < 9$ donne $x < 5$.\n\\item \\textbf{Étape 3 :} On garde les nombres qui vérifient les deux à la fois, \\emph{l'intersection}.\n\\end{enumerate}\n\n\\textbf{Réponse :} $2 < x < 5$";
// v0.6.2: the 0.5B's muddled answer from ARI's iPhone (t170): lists restarting at 1, "0,96" for everything
const MOCK_MESSY = ["1. **Éducation** : 9 ans - 15 ans", "2. **Revenu par habitant** : 0,96", "3. **Indice de développement humain (IDH)** : 0,96",
  "1. **Santé** : 8 ans - 12 ans", "2. **Éducation** : 7 ans - 14 ans", "3. **Niveau de vie (NLDV)** : 0,96",
  "1. **Indice de développement humain (IDH)** : 0,96", "2. **Indice de développement social (IDS)** : 0,96", "", "Ensuite, vous pouvez continuer sur ce sujet."].join("\n");
function mockText(req, id) {
  const msgs = req.messages;
  const q = msgs[msgs.length - 1].content;
  const sys = msgs[0]?.role === "system" ? msgs[0].content : "";
  const prevAnswer = [...msgs].reverse().find((m) => m.role === "assistant")?.content;
  // The real 0.5B model copied its previous answer word for word at temperature 0.3. Reproduce that (unless the request is a retry).
  if (hooks.parrot && prevAnswer && (req.temperature ?? 1) < 0.75) return prevAnswer;
  if (/SOURCE SENTENCES|PHRASES SOURCES/.test(sys)) {
    if (hooks.bookWrong) return "Le héros Napoléon traverse l'Atlantique en 1492 avec trois cents soldats vers la ville de Tokyo.";
    return q.split("\n").slice(0, 3).map((l) => l.replace(/^\d+\.\s*/, "")).join(" ");
  }
  // v0.6.1 tests: the 0.5B's looping answer from ARI's iPhone (t168) and the LaTeX list (t166), next N answers
  if (hooks.loopNext > 0 && (req.temperature ?? 1) < (hooks.loopBelowTemp ?? 9)) { hooks.loopNext -= 1; return MOCK_LOOP; }
  if (hooks.latexNext > 0) { hooks.latexNext -= 1; return MOCK_LATEX; }
  if (hooks.messyNext > 0) { hooks.messyNext -= 1; return MOCK_MESSY; }
  if (/CORRECTION DU TEXTE DE L'ÉLÈVE|KORREKTUR DES TEXTES|CORRECTING THE STUDENT'S TEXT/.test(sys)) {
    const text = q.split("\n\n").slice(1).join("\n\n");
    const first = text.split(/(?<=[.!?])\s+/)[0] || text.slice(0, 60);
    if (/CORRECTION DU TEXTE/.test(sys)) return `**Les fautes** :\n- « a la plage » → « à la plage » : « à » est une préposition, il prend un accent.\n- « mes ami » → « mes amis » : après « mes », le nom est au pluriel.\n\n**Le texte corrigé** :\n${first.replace(/ a la /, " à la ").replace(/mes ami\b/, "mes amis")}\n\n**Un conseil** : relis chaque nom après « mes » et « les » pour vérifier le pluriel.\n\n_(Réponse de test : IA simulée)_`;
    return `**Mistakes**:\n- "${first.slice(0, 30)}" → check the spelling.\n\n**Corrected text**:\n${first}\n\n**One tip**: read your text aloud once.\n\n_(Test answer: simulated AI)_`;
  }
  if (hooks.tiny > 0 && !/CALCUL VÉRIFIÉ|GEPRÜFTE RECHNUNG|VERIFIED CALCULATION|LESSON CARD|FICHE DE COURS|LERNKARTE/.test(sys)) { hooks.tiny -= 1; return "POURQUOI ?"; }
  if (hooks.cardNonsense && /LESSON CARD|FICHE DE COURS|LERNKARTE/.test(sys)) return "La gravité se décompose en deux parties : la force verticale et l'inertie (force horizontale). Le poids total de la Terre est donc égal à la force verticale du sol au centre de la Terre et à la force horizontale due à l'inertie.";
  // v0.6 Explain mode (detailed plan). The fake AI follows the plan with generic sentences and copies the verified result.
  if (/EXPLICATION DÉTAILLÉE|AUSFÜHRLICHE ERKLÄRUNG|DETAILED EXPLANATION/.test(sys)) {
    const L = /EXPLICATION DÉTAILLÉE/.test(sys) ? "fr" : /AUSFÜHRLICHE ERKLÄRUNG/.test(sys) ? "de" : "en";
    const calc = /CALCUL VÉRIFIÉ|GEPRÜFTE RECHNUNG|VERIFIED CALCULATION/.test(sys);
    const card = /LESSON CARD|FICHE DE COURS|LERNKARTE/.test(sys);
    if (calc && hooks.mathWrong) return "On applique la formule : donc $(5-3)^2 = 25 - 30 + 9 = 0$.";
    if (card && hooks.cardWrong) return "In German, you form a relative sentence by placing the verb after its direct object. For example: \"Ich schenke dir die Tasche.\" (I give you your wallet.)";
    if (hooks.explainShort > 0) { hooks.explainShort -= 1; return L === "fr" ? "On applique la méthode du cours et on trouve le résultat demandé, voilà ce qu'il faut retenir pour ce genre d'exercice en classe." : "You apply the method from the lesson and you get the result that was asked, that is what to remember for this kind of exercise."; }
    const result = (sys.match(/(?:recopie exactement le résultat vérifié|schreib das geprüfte Ergebnis genau ab|copy the verified result exactly)\s*:\s*(.+)/) || [])[1] || "";
    const mock = L === "fr" ? "_(Réponse de test : IA simulée)_" : L === "de" ? "_(Testantwort: simulierte KI)_" : "_(Test answer: simulated AI)_";
    if (card) {
      const ex = ((sys.split("\n").find((l) => /^- .+ — /.test(l)) || sys.split("\n").find((l) => /^- \S/.test(l)) || "").slice(2).split(" — ")[0].trim());
      if (L === "fr") return `1. **L'idée** : la fiche donne une règle, et on l'applique toujours dans le même ordre.\n2. **La règle, étape par étape** :\n   1. On regarde ce que l'exercice demande, parce que la règle de la fiche dépend de ça.\n   2. On applique la règle de la fiche, parce qu'elle dit exactement quoi faire.\n   3. On contrôle le résultat avec l'exemple de la fiche, pour voir si tout est juste.\n3. **Exemple de la fiche** : « ${ex} ». Ici on voit la règle appliquée.\n4. **Piège à éviter** : aller trop vite et oublier une des étapes.\n\n${mock}`;
      return `1. **The idea**: the card gives a simple rule, and you always apply it in the same order.\n2. **The rule, step by step**:\n   1. Find the important word of the sentence, because the rule is about it.\n   2. Apply the rule from the card, because it says exactly what to do.\n   3. Read the whole sentence again, to see if it sounds right.\n3. **Example from the card**: "${ex}". Here you can see the rule applied.\n4. **Trap to avoid**: going too fast and forgetting one of the steps.\n\n${mock}`;
    }
    if (L === "fr") return `1. **Ce qu'on cherche** : ${calc ? "le résultat demandé par l'énoncé" : "la réponse à la question de l'élève"}.\n2. **Ce qu'on sait** : les données de l'énoncé.\n3. **Étapes** :\n   - Étape 1 : on écrit ce qu'on connaît et ce qu'on cherche, pour ne rien oublier.\n   - Étape 2 : on applique la règle du cours, parce qu'elle relie les données à l'inconnue.\n   - Étape 3 : on simplifie, pour que le résultat soit facile à lire.\n4. **Vérification** : on remplace le résultat dans l'énoncé et on contrôle que tout est cohérent.\n5. **Réponse** : ${result || "voir les étapes ci-dessus (je ne suis pas sûr : vérifie avec ton prof)"}\n\n${mock}`;
    if (L === "de") return `1. **Was wir suchen**: ${calc ? "das Ergebnis der Aufgabe" : "die Antwort auf die Frage"}.\n2. **Was wir wissen**: die Angaben der Aufgabe.\n3. **Schritte**:\n   - Schritt 1: wir schreiben auf, was wir wissen und was wir suchen.\n   - Schritt 2: wir wenden die Regel aus dem Unterricht an, weil sie die Angaben mit der Unbekannten verbindet.\n   - Schritt 3: wir vereinfachen, damit das Ergebnis gut lesbar ist.\n4. **Kontrolle**: wir setzen das Ergebnis in die Aufgabe ein und prüfen, ob alles passt.\n5. **Antwort**: ${result || "siehe die Schritte oben (ich bin nicht sicher: frag die Lehrperson)"}\n\n${mock}`;
    return `1. **What we are looking for**: ${calc ? "the result the problem asks for" : "the answer to the question"}.\n2. **What we know**: the data in the problem.\n3. **Steps**:\n   - Step 1: write down what we know and what we look for, so nothing is forgotten.\n   - Step 2: apply the rule from the lesson, because it links the data to the unknown.\n   - Step 3: simplify, so the result is easy to read.\n4. **Check**: put the result back into the problem and check that everything fits.\n5. **Answer**: ${result || "see the steps above (I'm not sure: check with your teacher)"}\n\n${mock}`;
  }
  if (/CALCUL VÉRIFIÉ|GEPRÜFTE RECHNUNG|VERIFIED CALCULATION/.test(sys)) {
    if (hooks.mathWrong) return "On applique la formule : donc $(5-3)^2 = 25 - 30 + 9 = 0$.";
    return "L'identité remarquable évite de calculer la parenthèse d'abord : on élève chaque terme au carré et on ajoute le double produit, avec le bon signe.";
  }
  if (/LESSON CARD|FICHE DE COURS|LERNKARTE/.test(sys)) {
    // What the real 0.5B said on ARI's phone (wrong rule + made-up example): must be hidden by the app.
    if (hooks.cardWrong) return "In German, you form a relative sentence by placing the verb after its direct object. For example: \"Ich schenke dir die Tasche.\" (I give you your wallet.)";
    const ex = (sys.split("\n").find((l) => /^- .+ — /.test(l)) || "").slice(2).split(" — ")[0].trim();
    return `Think of it like this: you add information about a noun, and the card's rule tells you exactly how. Example from the card: "${ex}"`;
  }
  const POOL = [
    "Think of it as a recipe: first you name the parts, then you connect them one by one, and finally you check the result against what you started with.",
    "A good way to remember this is to picture a simple everyday situation, follow what happens at each step, and then write the rule in your own words.",
    "The key idea is a cause and an effect: when one thing changes, the other follows in a predictable way that you can describe with a short sentence.",
    "Start from what you already know, add one new fact at a time, and stop when the chain of reasons reaches the thing the question asks about.",
    "Compare two cases side by side, notice what stays the same and what differs, and the general principle becomes much easier to see clearly.",
  ];
  hooks.mockN = (hooks.mockN || 0) + 1;
  return `**Mock answer** (test mode, model ${id}).\n\nYou asked: ${q}\n\n${POOL[hooks.mockN % POOL.length]} ${POOL[(hooks.mockN + 2) % POOL.length]} $$x = \\frac{8}{2} = 4$$ See [1].`;
}

function mockEngine(id) {
  let stop = false;
  const engine = {
    mock: true, id, dead: false,
    interruptGenerate() { stop = true; },
    async unload() { engine.dead = true; },
    async runtimeStatsText() {
      if (engine.hung) return new Promise(() => {}); // a frozen worker never answers
      if (engine.dead) throw notLoadedError();
      return "";
    },
    chat: {
      completions: {
        async create(req) {
          if (engine.hung) return new Promise(() => {});
          if (engine.dead) throw notLoadedError();
          if (hooks.failNext > 0) { hooks.failNext -= 1; throw notLoadedError(); }
          if (hooks.disposedNext > 0) { hooks.disposedNext -= 1; engine.dead = true; throw disposedError(); }
          stop = false;
          hooks.requests.push({ id, extra_body: req.extra_body, messages: req.messages, temperature: req.temperature, frequency_penalty: req.frequency_penalty, presence_penalty: req.presence_penalty, repetition_penalty: req.repetition_penalty, max_tokens: req.max_tokens });
          if (typeof window !== "undefined") { window.__lastMessages = req.messages; window.__lastRequest = hooks.requests.at(-1); }
          if (req.response_format?.type === "json_object") {
            const json = JSON.stringify({
              questions: [{ question: "What do plants make with light?", choices: ["Glucose", "Salt", "Iron", "Plastic"], answer: 0, explanation: "Photosynthesis makes glucose [1]." }],
              flashcards: [{ front: "Where does photosynthesis happen?", back: "In the chloroplasts" }],
            });
            return { choices: [{ message: { content: json } }] };
          }
          const text = mockText(req, id);
          return (async function* () {
            for (const piece of text.match(/.{1,12}/gs)) {
              if (stop) return;
              if (!hooks.instant) await new Promise((r) => setTimeout(r, hooks.slowMs ?? 15));
              if (engine.dead) throw notLoadedError();
              yield { choices: [{ delta: { content: piece } }] };
            }
          })();
        },
      },
    },
  };
  return engine;
}

async function mockLoad(id, onProgress) {
  hooks.loadCount = (hooks.loadCount || 0) + 1;
  const steps = hooks.instant ? 1 : 10;
  const delay = hooks.instant ? 0 : (hooks.loadDelayMs ?? 40);
  for (let i = 1; i <= steps; i++) {
    if (delay) await new Promise((r) => setTimeout(r, delay));
    onProgress?.({ progress: i / steps, text: `Mock download ${Math.round((i / steps) * 100)}%` });
  }
  mockCacheAdd(id);
  return { engine: mockEngine(id), id, worker: null };
}

// ---- real engine ----
// The worker tells us (BroadcastChannel) when the GPU device was lost. WebLLM then frees the model by itself,
// so from that moment the engine is gone even though our object is still around: never reuse it.
let gpuChannel = null;
export function onGpuLost(info = {}) {
  if (info.reason === "destroyed") return; // we tore it down ourselves
  if (info.worker && session.workerName && info.worker !== session.workerName) return; // an old, already replaced worker
  session.suspect = true;
  session.loaded = false;
  notify();
}
function listenForGpuLoss() {
  if (gpuChannel || typeof BroadcastChannel === "undefined") return;
  gpuChannel = new BroadcastChannel("school-gpu");
  gpuChannel.onmessage = (e) => { if (e.data?.type === "device-lost") onGpuLost(e.data); };
}
let workerCount = 0;

function watchWorker(worker) {
  if (!worker) return;
  const lost = () => { session.suspect = true; session.loaded = false; notify(); };
  worker.addEventListener?.("error", lost);
  worker.addEventListener?.("messageerror", lost);
}

/** Keep GPU memory small: 4k context (Qwen allows 32k, which reserves far more memory) and small prefill steps. */
export const CHAT_OPTS = { context_window_size: 4096, prefill_chunk_size: 512 };
/**
 * v0.5.2: after the GPU stopped the AI ("device lost"), it is reloaded ONCE in a lighter mode: a smaller context and
 * smaller prefill steps (less GPU memory and shorter GPU work per step), and shorter prompts. Kept for the session
 * and remembered on this device (localStorage), so the next start is light too.
 */
export const LITE_OPTS = { context_window_size: 2048, prefill_chunk_size: 256 };
export const LITE_PROMPT_TOKENS = 650;
const LITE_KEY = "school-ai-lite";
let lite = (() => { try { return typeof localStorage !== "undefined" && localStorage.getItem(LITE_KEY) === "1"; } catch { return false; } })();
export const isLite = () => lite;
export function setLite(on) { lite = !!on; try { if (on) localStorage.setItem(LITE_KEY, "1"); else localStorage.removeItem(LITE_KEY); } catch { /* ignore */ } }
/**
 * v0.6.1 (ARI's iPhone 15 Pro Max, v0.6.0: "When I use the big model it says that my device doesn't have enough
 * memory"): on an iPhone, iOS kills a web app above ~2 GB whatever the RAM, and the 1.5B ran at that edge. Every model
 * bigger than the 0.5B now loads there with a 2k context (half the KV cache) and 256-token prefill steps, i.e. the
 * same footprint as light mode, from the first load (not only after a crash). setPhone() is called by the app.
 */
export const BIG_IPHONE_OPTS = { context_window_size: 2048, prefill_chunk_size: 256 };
let phone = false;
export const setPhone = (on) => { phone = !!on; };
export const isPhone = () => phone;
export const iphoneBigOpts = () => ({ ...BIG_IPHONE_OPTS });
const bigOnPhone = (id) => phone && !!id && keyFromId(id) !== "small";
export const chatOpts = (id = session.id) => (lite ? { ...LITE_OPTS } : bigOnPhone(id) ? iphoneBigOpts() : { ...CHAT_OPTS });
// The 4B models run only on iPad / computer (≈5 GB): they may get longer prompts (photo text + the app's steps).
/**
 * v0.6.0: longest answer allowed now. Longer answers need no extra GPU memory (WebLLM reserves the KV cache for the whole
 * context window when the model loads), but prompt + answer must stay inside that window, with a margin. In light mode
 * (after a GPU crash) answers stay at most LITE_MAX_TOKENS, so the GPU works for a shorter time per answer.
 */
export const LITE_MAX_TOKENS = 900;
export const SWITCH_PAUSE_MS = 1500;
export function answerBudget(want, promptToks = 0, id = session.id) {
  const n = Number(want) || DEFAULT_GEN.max_tokens;
  const room = chatOpts(id).context_window_size - promptToks - 64;
  return Math.min(n, lite ? LITE_MAX_TOKENS : n, Math.max(128, room));
}
export const promptBudget = (id = session?.id) => (lite ? LITE_PROMPT_TOKENS : /^Qwen3(\.5)?-4B/.test(String(id || "")) ? 2000 : MAX_PROMPT_TOKENS);

async function realLoad(id, onProgress) {
  hooks.loadCount = (hooks.loadCount || 0) + 1;
  const w = await lib();
  try { await navigator.storage?.persist?.(); } catch { /* best effort */ }
  listenForGpuLoss();
  const workerName = `school-${Date.now()}-${++workerCount}`;
  const worker = new Worker(new URL(`./llm-worker.js?v=${BUILD}`, import.meta.url), { type: "module", name: workerName });
  try {
    const engine = await w.CreateWebWorkerMLCEngine(worker, id, { initProgressCallback: (r) => onProgress?.(r), appConfig: appConfigOf(w) }, chatOpts(id));
    watchWorker(worker);
    return { engine, id, worker, workerName };
  } catch (e) {
    try { worker.terminate(); } catch { /* ignore */ }
    throw e;
  }
}

function shouldFallbackToF32(id, e) {
  return id.includes("-q4f16_1-") && /shader-f16|f16 is not supported|Required feature.*shader-f16/i.test(String(e?.message || e));
}

/** Download (first time) and start the model. Returns {engine, id} of what actually loaded (may be the f32 sibling). */
export async function loadEngineResolved(id, onProgress) {
  const load = hooks.loadImpl || (hooks.mock ? mockLoad : realLoad);
  try {
    return await load(id, onProgress);
  } catch (e) {
    const alt = otherId(id);
    if (alt && shouldFallbackToF32(id, e)) {
      onProgress?.({ progress: 0, text: "f16 not supported, trying the compatible build…" });
      return await load(alt, onProgress);
    }
    throw e;
  }
}

/**
 * Make sure this model is loaded in memory in this session. Queued behind any answer or load in progress.
 * forceReload tears down a stale/dead engine first and builds a new one.
 */
export function ensureEngine(id, opts = {}) {
  waitingForLoad += 1; // "Loading AI…" from the moment of the request, even while queued
  notify();
  return withLock(() => ensureEngineNow(id, opts)).finally(() => { waitingForLoad = Math.max(0, waitingForLoad - 1); notify(); });
}

const sameModel = (a, b) => !!a && !!b && (a === b || a === otherId(b)); // f16/f32 siblings count as the same model

async function ensureEngineNow(id, { onProgress, forceReload = false } = {}) {
  if (!id) throw new Error("No model id");
  if (!forceReload && isLoaded() && sameModel(session.id, id)) return session.engine;
  const work = doLoad(id, onProgress);
  session.loading = work;
  notify();
  try {
    return await work;
  } finally {
    if (session.loading === work) { session.loading = null; notify(); }
  }
}

async function doLoad(wantedId, onProgress) {
  const gen = ++loadGen;
  if (session.engine) { // never reuse an old engine: unload it (without waiting forever for a dead worker) and start fresh
    const { engine: prev, worker: prevWorker } = session;
    Object.assign(session, { engine: null, worker: null, workerName: null, loaded: false, suspect: false });
    notify();
    await quietly(prev.unload?.());
    try { prevWorker?.terminate?.(); } catch { /* ignore */ }
    // v0.6.1: on an iPhone, give iOS a moment to really free the old model's GPU memory before the next one is
    // loaded, so the two never count together against the ~2 GB limit (switching 0.5B → 1.5B).
    if (phone && !hooks.mock) await new Promise((r) => setTimeout(r, SWITCH_PAUSE_MS));
  }
  Object.assign(session, { loaded: false, suspect: false });
  notify();
  crumbSet(wantedId, "load");
  hooks.lastChatOpts = chatOpts(wantedId);
  let result;
  try {
    result = await loadEngineResolved(wantedId, onProgress);
  } finally {
    clearCrash(); // reached = the page survived the load (success or a normal error)
  }
  if (gen !== loadGen) {
    await quietly(result.engine.unload?.());
    try { result.worker?.terminate?.(); } catch { /* ignore */ }
    throw new Error("cancelled");
  }
  Object.assign(session, { engine: result.engine, worker: result.worker || null, workerName: result.workerName || null, id: result.id, loaded: true, suspect: false });
  notify();
  return session.engine;
}

// ---- requests ----
let active = null; // the engine answering now, so it can be stopped
export const stopGenerating = () => { try { active?.interruptGenerate?.(); } catch { /* ignore */ } };

/** Default sampling. Temperature 0.3 with no penalty made the 0.5B model repeat its previous answer word for word. */
export const DEFAULT_GEN = { temperature: 0.5, top_p: 0.9, frequency_penalty: 0.4, presence_penalty: 0.3, repetition_penalty: 1.1, max_tokens: 600 };

/**
 * v0.6.1: opts.stopWhen(textSoFar) → true stops the answer early (the app's loop check: no point letting a small model
 * write 30 copies of the same line). Checked every ~60 characters; hooks.lastStopped tells the caller it was cut.
 */
async function generate(engine, messages, onToken, gen = {}, stopWhen = null) {
  active = engine;
  messages = fitPrompt(messages, promptBudget(engine?.id || session.id));
  hooks.lastPromptTokens = promptTokens(messages);
  const max_tokens = answerBudget({ ...DEFAULT_GEN, ...gen }.max_tokens, hooks.lastPromptTokens, engine.id || session.id);
  hooks.lastMaxTokens = max_tokens;
  try {
    const id = engine.id || session.id;
    const stream = await withTimeout(engine.chat.completions.create({ ...DEFAULT_GEN, ...gen, max_tokens, ...thinkingOff(id), messages: prepareMessages(id, messages), stream: true }), hooks.firstTokenMs, "start of answer");
    const it = stream[Symbol.asyncIterator]();
    let text = "";
    let checked = 0;
    let stopped = false;
    hooks.lastStopped = false;
    for (;;) {
      const { value: chunk, done } = await withTimeout(it.next(), text ? hooks.tokenMs : hooks.firstTokenMs, "answer");
      if (done) break;
      if (stopped) continue; // drain what the engine still sends after the stop
      const piece = chunk.choices?.[0]?.delta?.content || "";
      if (piece) {
        text += piece;
        const shown = thinks(id) ? stripThinking(text) : text;
        if (shown) onToken?.(shown);
        if (stopWhen && shown.length - checked >= 60) {
          checked = shown.length;
          let stop = false;
          try { stop = !!stopWhen(shown); } catch { /* a check must never break the answer */ }
          if (stop) { stopped = true; hooks.lastStopped = true; try { engine.interruptGenerate?.(); } catch { /* ignore */ } }
        }
      }
    }
    return thinks(id) ? stripThinking(text) : text;
  } finally { if (active === engine) active = null; }
}

/** Quick round trip to the worker: is it alive and does it still have the model? A frozen worker never answers. */
async function engineAlive(engine) {
  if (!engine || typeof engine.runtimeStatsText !== "function") return true;
  try {
    await withTimeout(engine.runtimeStatsText(), hooks.probeMs ?? 4000, "worker did not answer (worker frozen)");
    return true;
  } catch { return false; }
}

/**
 * Run a request on the engine that is loaded now, inside the lock. If the worker/GPU died (ModelNotLoadedError,
 * "disposed", device lost, frozen), drop the engine, build a new one and retry once. onRetry() tells the UI.
 */
function withEngine(id, { onProgress, onRetry } = {}, run) {
  return withLock(async () => {
    const want = id || session.id;
    await ensureEngineNow(want, { onProgress, forceReload: session.suspect });
    if (!(await engineAlive(session.engine))) { // the phone froze or emptied the worker while the page stayed open
      onRetry?.(new Error("engine not alive"));
      session.recoveries += 1;
      await ensureEngineNow(want, { onProgress, forceReload: true });
    }
    crumbSet(want, "answer");
    try {
      return await run(session.engine);
    } catch (e) {
      if (!isEngineLost(e)) throw e;
      onRetry?.(e);
      session.recoveries += 1;
      if (isDeviceLost(e)) setLite(true); // the GPU stopped the AI: reload once in the lighter mode, never in a loop
      session.suspect = true; session.loaded = false; notify();
      await ensureEngineNow(want, { onProgress, forceReload: true });
      crumbSet(want, "answer");
      return await run(session.engine);
    } finally {
      clearCrash();
    }
  });
}

/** Stream an answer. onToken(fullTextSoFar). opts.gen = sampling settings. Returns the full text. */
export function streamChat(messages, onToken, opts = {}) {
  return withEngine(opts.id, opts, (engine) => generate(engine, messages, onToken, opts.gen, opts.stopWhen));
}

export function jsonChat(messages, opts = {}) {
  return withEngine(opts.id, opts, async (engine) => {
    const res = await withTimeout(engine.chat.completions.create({ messages: prepareMessages(engine.id || session.id, fitPrompt(messages, promptBudget())), temperature: 0.4, max_tokens: 1200, response_format: { type: "json_object" } }), hooks.firstTokenMs * 2, "quiz");
    return stripThinking(res.choices?.[0]?.message?.content || "");
  });
}

/** The GPU itself stopped (device lost / disposed), as opposed to a worker that only lost the model. */
export const isDeviceLost = (e) => /disposed|device (was )?lost|Instance reference|Instance dropped|DeviceLost/i.test(`${e?.name || ""} ${e?.message || e}`);
export const errorKey = _errorKey;
export const errorDetail = _errorDetail;

function exposeTest() {
  if (typeof window === "undefined" || !hooks.mock) return;
  window.__schoolTest = {
    simulateWorkerCrash, markSuspect, isLoaded, isLoading, isSuspect, getSession, debugKillWorker, debugUnloadInPlace,
    configureLlm, currentEngineId, ensureEngine, unloadSession, streamChat, hooks, onGpuLost, lastRunCrashed, clearCrash, isLite, setLite,
  };
}
exposeTest();
