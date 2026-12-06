// On-device AI with WebLLM (MLC). Runs on the phone's graphics chip through WebGPU.
// The model is downloaded once from Hugging Face and then kept in the browser cache.
//
// "Cached" (on disk) and "loaded" (in memory, this session) are different things.
// "Ready" may only be shown after a load in THIS session finished. iOS can freeze or kill
// the web worker (or the GPU) while the page's JavaScript is still around: the engine object
// then looks fine but cannot answer ("ModelNotLoadedError"). So every request goes through
// ensureEngine(), and a lost engine is reloaded and the request retried once.
import { errorKey as _errorKey, errorDetail as _errorDetail } from "./errors.js";

export const MODELS = {
  small: {
    key: "small", base: "Qwen2.5-0.5B-Instruct", label: "Small & fast",
    detail: "Qwen2.5 0.5B. Works on most recent iPhones. Quick, but makes more mistakes.",
    downloadMB: 280, memoryMB: 950,
  },
  better: {
    key: "better", base: "Qwen2.5-1.5B-Instruct", label: "Better answers",
    detail: "Qwen2.5 1.5B. Smarter, slower. Best on iPhone 15 Pro / 16 / 17 or an iPad with 8 GB memory.",
    downloadMB: 870, memoryMB: 1650,
  },
};

const params = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
const hooks = {
  mock: params.has("mock-ai"), instant: false, failNext: 0, loadCount: 0, loadImpl: null, downloaded: null,
  loadDelayMs: Number(params.get("mock-load-ms")) || undefined, // ?mock-load-ms=300 makes the fake load slow, for tests
  slowMs: Number(params.get("mock-token-ms")) || undefined,
};

export const isMock = () => hooks.mock;
export function configureLlm(opts = {}) {
  if (opts.reset) resetSession();
  for (const k of Object.keys(opts)) if (k !== "reset") hooks[k] = opts[k];
  exposeTest();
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
export const modelId = (key, f16 = true) => `${MODELS[key].base}-${f16 ? "q4f16_1" : "q4f32_1"}-MLC`;
export const otherId = (id) => {
  if (!id) return null;
  if (id.includes("-q4f16_1-")) return id.replace("-q4f16_1-", "-q4f32_1-");
  if (id.includes("-q4f32_1-")) return id.replace("-q4f32_1-", "-q4f16_1-");
  return null;
};
export const keyFromId = (id) => Object.keys(MODELS).find((k) => id && id.startsWith(MODELS[k].base)) || null;

// ---- model cache (on disk) ----
const memDownloaded = new Set();
function mockCacheHas(id) {
  if (hooks.downloaded) return hooks.downloaded.has(id);
  if (memDownloaded.has(id)) return true;
  try { return typeof localStorage !== "undefined" && localStorage.getItem("mock-ai-downloaded") === id; } catch { return false; }
}
function mockCacheAdd(id) {
  memDownloaded.add(id);
  try { localStorage.setItem("mock-ai-downloaded", id); } catch { /* node */ }
  hooks.downloaded?.add(id);
}
function mockCacheRemove(id) {
  memDownloaded.delete(id);
  hooks.downloaded?.delete(id);
  try { if (localStorage.getItem("mock-ai-downloaded") === id) localStorage.removeItem("mock-ai-downloaded"); } catch { /* node */ }
}

export async function isDownloaded(id) {
  if (!id) return false;
  if (hooks.mock) return mockCacheHas(id);
  try {
    const w = await lib();
    return await w.hasModelInCache(id, w.prebuiltAppConfig);
  } catch { return false; }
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
  if (hooks.mock) { mockCacheRemove(id); if (otherId(id)) mockCacheRemove(otherId(id)); return; }
  const w = await lib();
  await w.deleteModelAllInfoInCache(id, w.prebuiltAppConfig);
  const alt = otherId(id);
  if (alt) { try { await w.deleteModelAllInfoInCache(alt, w.prebuiltAppConfig); } catch { /* not cached */ } }
}

// ---- session: what is actually in memory right now ----
const session = { engine: null, worker: null, id: null, loaded: false, loading: null, suspect: false };
let loadGen = 0;
let listener = null;

export const setSessionListener = (fn) => { listener = fn; };
const snapshot = () => ({ engine: session.engine, id: session.id, loaded: session.loaded, loading: !!session.loading, suspect: session.suspect });
function notify() { try { listener?.(snapshot()); } catch { /* the UI must never break the engine */ } }

export const isLoaded = () => !!(session.loaded && session.engine && session.id && !session.suspect);
export const isLoading = () => !!session.loading;
export const isSuspect = () => session.suspect;
export const currentEngineId = () => (session.loaded ? session.id : null);
export const getSession = () => snapshot();
export function markSuspect() {
  if (session.engine || session.loaded) session.suspect = true;
  notify();
}

export async function unloadSession() {
  loadGen += 1;
  const { engine, worker } = session;
  Object.assign(session, { engine: null, worker: null, loaded: false, suspect: false, id: null });
  notify();
  try { await engine?.unload?.(); } catch { /* already dead */ }
  try { worker?.terminate?.(); } catch { /* already dead */ }
}

export function resetSession() {
  try { session.worker?.terminate?.(); } catch { /* ignore */ }
  Object.assign(session, { engine: null, worker: null, id: null, loaded: false, loading: null, suspect: false });
  loadGen += 1;
}

/** For tests: keep the engine object (so the UI might think it is ready) but make the next request fail, like iOS killing the worker. */
export function simulateWorkerCrash() {
  if (session.engine) session.engine.dead = true;
  session.suspect = true;
  notify();
}

/** For tests only: what iOS does to the worker. */
export function debugKillWorker() { try { session.worker?.terminate?.(); } catch { /* ignore */ } if (session.engine) session.engine.hung = true; }
export function debugUnloadInPlace() { return session.engine?.unload?.(); } // worker alive but model gone → real ModelNotLoadedError

export function isEngineLost(e) {
  const msg = `${e?.name || ""} ${e?.message || e}`;
  return /ModelNotLoaded|WorkerEngineModelNotLoaded|not loaded before trying to complete|DeviceLost|device (was )?lost|Instance (reference|dropped)|GPUDevice.*lost|worker.*(died|terminated|killed|error)|Failed to execute 'postMessage'/i.test(msg);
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
          if (engine.dead) throw notLoadedError();
          if (hooks.failNext > 0) { hooks.failNext -= 1; throw notLoadedError(); }
          stop = false;
          const q = req.messages[req.messages.length - 1].content;
          if (typeof window !== "undefined") window.__lastMessages = req.messages;
          if (req.response_format?.type === "json_object") {
            const json = JSON.stringify({
              questions: [{ question: "What do plants make with light?", choices: ["Glucose", "Salt", "Iron", "Plastic"], answer: 0, explanation: "Photosynthesis makes glucose [1]." }],
              flashcards: [{ front: "Where does photosynthesis happen?", back: "In the chloroplasts" }],
            });
            return { choices: [{ message: { content: json } }] };
          }
          const text = `**Mock answer** (test mode, model ${id}).\n\nYou asked: ${q}\n\n1. Subtract 3: $2x = 8$\n2. Divide by 2: $$x = \\frac{8}{2} = 4$$\n\nSee [1].`;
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
function watchWorker(worker) {
  if (!worker) return;
  const lost = () => { session.suspect = true; session.loaded = false; notify(); };
  worker.addEventListener?.("error", lost);
  worker.addEventListener?.("messageerror", lost);
}

async function realLoad(id, onProgress) {
  hooks.loadCount = (hooks.loadCount || 0) + 1;
  const w = await lib();
  try { await navigator.storage?.persist?.(); } catch { /* best effort */ }
  const worker = new Worker(new URL("./llm-worker.js", import.meta.url), { type: "module" });
  try {
    const engine = await w.CreateWebWorkerMLCEngine(worker, id, { initProgressCallback: (r) => onProgress?.(r) });
    watchWorker(worker);
    return { engine, id, worker };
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
 * Make sure this model is loaded in memory in this session.
 * Joins an in-flight load of the same id. forceReload tears down a stale/dead engine first.
 */
export async function ensureEngine(id, { onProgress, forceReload = false } = {}) {
  if (!id) throw new Error("No model id");
  const same = (x) => x === id || x === otherId(id); // f16/f32 siblings count as the same model
  if (!forceReload && isLoaded() && same(session.id)) return session.engine;
  if (session.loading) {
    try { await session.loading; } catch { /* start a new load below if still needed */ }
    if (!forceReload && isLoaded() && same(session.id)) return session.engine;
  }
  const work = doLoad(id, onProgress, forceReload);
  session.loading = work;
  notify();
  try {
    return await work;
  } finally {
    if (session.loading === work) { session.loading = null; notify(); }
  }
}

async function doLoad(wantedId, onProgress, forceReload) {
  const gen = ++loadGen;
  if (session.engine) {
    const { engine: prev, worker: prevWorker } = session;
    Object.assign(session, { engine: null, worker: null, loaded: false, suspect: false });
    notify();
    try { await prev.unload?.(); } catch { /* ignore */ }
    try { prevWorker?.terminate?.(); } catch { /* ignore */ }
  }
  Object.assign(session, { loaded: false, suspect: false });
  notify();
  const result = await loadEngineResolved(wantedId, onProgress);
  if (gen !== loadGen) {
    try { await result.engine.unload?.(); } catch { /* ignore */ }
    try { result.worker?.terminate?.(); } catch { /* ignore */ }
    throw new Error("cancelled");
  }
  Object.assign(session, { engine: result.engine, worker: result.worker || null, id: result.id, loaded: true, suspect: false });
  notify();
  return session.engine;
}

// ---- requests ----
let active = null; // the request in progress, so it can be stopped
export const stopGenerating = () => { try { active?.interruptGenerate?.(); } catch { /* ignore */ } };

async function generate(engine, messages, onToken) {
  active = engine;
  try {
    const stream = await engine.chat.completions.create({ messages, stream: true, temperature: 0.3, max_tokens: 700 });
    let text = "";
    for await (const chunk of stream) {
      const piece = chunk.choices?.[0]?.delta?.content || "";
      if (piece) { text += piece; onToken?.(text); }
    }
    return text;
  } finally { if (active === engine) active = null; }
}

/** Quick round trip to the worker: is it alive and does it still have the model? A frozen worker never answers. */
async function engineAlive(engine) {
  if (!engine || typeof engine.runtimeStatsText !== "function") return true;
  let timer;
  try {
    await Promise.race([
      engine.runtimeStatsText(),
      new Promise((_, rej) => { timer = setTimeout(() => rej(new Error("worker did not answer (worker frozen)")), hooks.probeMs ?? 4000); }),
    ]);
    return true;
  } catch { return false; } finally { clearTimeout(timer); }
}

/**
 * Run a request on the engine that is loaded now. If the worker/GPU died (ModelNotLoadedError and
 * similar) or the app was frozen, reload the model once and retry once. onRetry() tells the UI.
 */
async function withEngine(id, { onProgress, onRetry } = {}, run) {
  const want = id || session.id;
  await ensureEngine(want, { onProgress, forceReload: session.suspect });
  if (!(await engineAlive(session.engine))) { // the phone froze or emptied the worker while the page stayed open
    onRetry?.(new Error("engine not alive"));
    await ensureEngine(want, { onProgress, forceReload: true });
  }
  try {
    return await run(session.engine);
  } catch (e) {
    if (!isEngineLost(e)) throw e;
    onRetry?.(e);
    await ensureEngine(want, { onProgress, forceReload: true });
    return await run(session.engine);
  }
}

/** Stream an answer. onToken(fullTextSoFar). Returns the full text. */
export function streamChat(messages, onToken, opts = {}) {
  return withEngine(opts.id, opts, (engine) => generate(engine, messages, onToken));
}

export function jsonChat(messages, opts = {}) {
  return withEngine(opts.id, opts, async (engine) => {
    const res = await engine.chat.completions.create({ messages, temperature: 0.4, max_tokens: 1200, response_format: { type: "json_object" } });
    return res.choices?.[0]?.message?.content || "";
  });
}

export const errorKey = _errorKey;
export const errorDetail = _errorDetail;

function exposeTest() {
  if (typeof window === "undefined" || !hooks.mock) return;
  window.__schoolTest = {
    simulateWorkerCrash, markSuspect, isLoaded, isLoading, isSuspect, getSession, debugKillWorker, debugUnloadInPlace,
    configureLlm, currentEngineId, ensureEngine, unloadSession, streamChat, hooks,
  };
}
exposeTest();
