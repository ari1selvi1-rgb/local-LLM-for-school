import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MODELS, modelId, otherId, resolveModelId, isDownloaded, deleteDownloaded,
  configureLlm, ensureEngine, streamChat, jsonChat, isLoaded, isLoading, isSuspect,
  getSession, markSuspect, simulateWorkerCrash, unloadSession,
  isEngineLost, statusKind, currentEngineId, keyFromId, setSessionListener,
} from "../js/llm.js";
import { errorKey, errorDetail, friendly, tr, langFrom, LANGS } from "../js/errors.js";

const small16 = modelId("small", true);
const small32 = modelId("small", false);
const better16 = modelId("better", true);
const MSGS = [{ role: "system", content: "x" }, { role: "user", content: "Solve 2x + 3 = 11" }];

function reset(extra = {}) {
  configureLlm({ reset: true, mock: true, instant: true, failNext: 0, loadCount: 0, loadImpl: null, downloaded: new Set(), slowMs: 15, ...extra });
}
const err = (name, message) => { const x = new Error(message); x.name = name; return x; };

test("statusKind: Ready only when loaded in this session, never from a cache flag alone", () => {
  assert.equal(statusKind({ loading: true, loaded: false, downloaded: true, gpuOk: true }), "loading");
  assert.equal(statusKind({ loading: false, loaded: false, downloaded: true, gpuOk: true }), "downloaded");
  assert.equal(statusKind({ loading: false, loaded: true, downloaded: true, gpuOk: true }), "ready");
  assert.equal(statusKind({ loading: true, loaded: true, downloaded: true, gpuOk: true }), "loading");
  assert.equal(statusKind({ loading: false, loaded: false, downloaded: false, gpuOk: true }), "get");
  assert.equal(statusKind({ loading: false, loaded: false, downloaded: false, gpuOk: false }), "nogpu");
});

test("otherId / keyFromId swap q4f16 and q4f32 and keep the model family", () => {
  assert.equal(otherId(small16), small32);
  assert.equal(otherId(small32), small16);
  assert.equal(keyFromId(small16), "small");
  assert.equal(keyFromId(better16), "better");
  assert.equal(MODELS.small.base, "Qwen2.5-0.5B-Instruct");
});

test("f16/f32 mismatch: a cached f32 build is found and used, nothing is downloaded twice", async () => {
  const downloaded = new Set([small32]);
  reset({ downloaded });
  assert.equal(await isDownloaded(small16), false);
  assert.equal(await resolveModelId("small", true), small32, "GPU prefers f16 but only f32 is cached");
  downloaded.add(small16);
  assert.equal(await resolveModelId("small", true), small16);
  // asking for the f16 id while the f32 sibling is loaded counts as already loaded
  reset({ downloaded: new Set([small32]) });
  await ensureEngine(small32);
  const loads = getSession();
  await ensureEngine(small16);
  assert.equal(getSession().engine, loads.engine, "no second load");
});

test("ensureEngine: not loaded until the load finishes; then the id matches", async () => {
  reset();
  assert.equal(isLoaded(), false);
  const p = ensureEngine(small16);
  assert.equal(isLoading(), true);
  assert.equal(isLoaded(), false);
  await p;
  assert.equal(isLoading(), false);
  assert.equal(isLoaded(), true);
  assert.equal(currentEngineId(), small16);
  assert.equal(await isDownloaded(small16), true);
});

test("a new page with a cached model is not Ready until it loads again", async () => {
  reset();
  await ensureEngine(small16);
  configureLlm({ reset: true, mock: true, instant: true, downloaded: new Set([small16]), loadCount: 0 });
  assert.equal(isLoaded(), false, "on disk is not the same as in memory");
  assert.equal(statusKind({ loading: false, loaded: isLoaded(), downloaded: true, gpuOk: true }), "downloaded");
  await ensureEngine(small16);
  assert.equal(isLoaded(), true);
});

test("two requests share one load (no double loading)", async () => {
  reset();
  const [a, b] = await Promise.all([ensureEngine(small16), ensureEngine(small16)]);
  assert.equal(a, b);
  assert.equal((await import("../js/llm.js")).getSession().loaded, true);
});

test("streamChat loads the model first when it is not loaded yet", async () => {
  reset();
  assert.equal(isLoaded(), false);
  const text = await streamChat(MSGS, () => {}, { id: small16 });
  assert.match(text, /Mock answer/);
  assert.equal(isLoaded(), true);
});

test("worker crash: the stale engine throws, the pill is not Ready, and the next question reloads and answers", async () => {
  reset();
  await ensureEngine(small16);
  simulateWorkerCrash();
  assert.equal(isSuspect(), true);
  assert.equal(isLoaded(), false);
  const text = await streamChat(MSGS, () => {});
  assert.match(text, /Mock answer/);
  assert.equal(isLoaded(), true);
  assert.equal(isSuspect(), false);
});

test("ModelNotLoadedError once: reloads and retries automatically (and tells the UI)", async () => {
  reset();
  await ensureEngine(small16);
  configureLlm({ failNext: 1 });
  let retried = 0;
  const text = await streamChat(MSGS, () => {}, { onRetry: () => retried++ });
  assert.match(text, /Mock answer/);
  assert.equal(retried, 1);
  assert.equal(isLoaded(), true);
});

test("engine killed in the middle of an answer: reloads and answers again from the start", async () => {
  reset({ instant: false, slowMs: 2, loadDelayMs: 1 });
  await ensureEngine(small16);
  let first = true;
  const seen = [];
  const p = streamChat(MSGS, (t) => { seen.push(t.length); if (first && t.length > 20) { first = false; simulateWorkerCrash(); } });
  const text = await p;
  assert.match(text, /See \[1\]/);
  assert.ok(text.startsWith("**Mock answer**"));
});

test("a second failure (the retry too) is surfaced, not swallowed", async () => {
  reset();
  await ensureEngine(small16);
  configureLlm({ failNext: 2 });
  await assert.rejects(() => streamChat(MSGS), /ModelNotLoaded|not loaded/i);
});

test("jsonChat (quiz) also reloads a dead engine", async () => {
  reset();
  await ensureEngine(small16);
  simulateWorkerCrash();
  const raw = await jsonChat(MSGS);
  assert.match(raw, /"questions"/);
});

test("load error: not Ready, no model id, and the error reaches the caller", async () => {
  reset({ loadImpl: async () => { throw new Error("out of memory while allocating GPU buffer"); } });
  await assert.rejects(() => ensureEngine(small16), /out of memory/);
  assert.equal(isLoaded(), false);
  assert.equal(currentEngineId(), null);
});

test("q4f16 failing on shader-f16 falls back to the f32 build and records that id", async () => {
  reset({
    loadImpl: async (id) => {
      if (id.includes("q4f16_1")) throw new Error("Required feature shader-f16 is not supported");
      return { engine: { mock: true, id, chat: { completions: { create: async () => ({}) } }, async unload() {} }, id, worker: null };
    },
  });
  const engine = await ensureEngine(small16);
  assert.equal(currentEngineId(), small32);
  assert.equal(engine.id, small32);
});

test("markSuspect / unload: loaded becomes false so the UI cannot stay on Ready", async () => {
  reset();
  await ensureEngine(small16);
  markSuspect();
  assert.equal(isLoaded(), false);
  await unloadSession();
  assert.equal(isSuspect(), false);
  assert.equal(getSession().engine, null);
});

test("session listener hears about loading, ready and suspect (drives the pill)", async () => {
  reset();
  const events = [];
  setSessionListener((s) => events.push(s.loading ? "loading" : s.loaded && !s.suspect ? "ready" : s.suspect ? "suspect" : "idle"));
  await ensureEngine(small16);
  markSuspect();
  setSessionListener(null);
  assert.ok(events.includes("loading"));
  assert.ok(events.indexOf("ready") > events.indexOf("loading"));
  assert.equal(events.at(-1), "suspect");
});

test("deleteDownloaded unloads and forgets both builds", async () => {
  reset();
  await ensureEngine(small16);
  await deleteDownloaded(small16);
  assert.equal(isLoaded(), false);
  assert.equal(await isDownloaded(small16), false);
  assert.equal(await isDownloaded(small32), false);
});

test("isEngineLost recognises WebLLM and GPU-lost errors", () => {
  assert.equal(isEngineLost(err("ModelNotLoadedError", "Model not loaded before trying to complete ChatCompletionRequest")), true);
  assert.equal(isEngineLost(err("WorkerEngineModelNotLoadedError", "something")), true);
  assert.equal(isEngineLost(err("Error", "Device was lost. This can happen due to insufficient memory")), true);
  assert.equal(isEngineLost(err("AbortError", "A valid external Instance reference no longer exists.")), true);
  assert.equal(isEngineLost(err("Error", "The network is busy")), false);
});

test("friendly errors exist in French, English and German, with details apart; 0.5B is suggested on memory problems", () => {
  const mem = err("Error", "Device was lost. insufficient memory");
  assert.equal(errorKey(mem, { modelKey: "better" }), "err.memoryLarge");
  assert.equal(errorKey(mem, { modelKey: "small" }), "err.devicelostSmall");
  assert.equal(errorKey(mem), "err.devicelost");
  assert.equal(errorKey(err("Error", "OOM: out of memory"), { modelKey: "small" }), "err.memory");
  assert.equal(errorKey(err("ModelNotLoadedError", "Model not loaded before trying to complete"), {}), "err.reloadfailed");
  assert.equal(errorKey(err("Error", "QuotaExceededError"), {}), "err.storage");
  assert.equal(errorKey(err("TypeError", "Failed to fetch"), {}), "err.network");
  assert.equal(errorKey(err("Error", "weird"), {}), "err.other");
  for (const key of ["err.storage", "err.devicelost", "err.devicelostSmall", "err.memory", "err.memoryLarge", "err.reloadfailed", "err.network", "err.other", "err.details", "err.retry", "ui.loadingAi", "ui.queued", "ui.reloading"]) {
    const texts = LANGS.map((l) => tr(key, l));
    assert.equal(new Set(texts).size, 3, `${key} must be translated`);
    for (const t of texts) assert.ok(t && !/ModelNotLoaded/.test(t));
  }
  for (const l of LANGS) assert.match(tr("err.memoryLarge", l), /Asai p1/);
  const f = friendly(err("ModelNotLoadedError", "Model not loaded before trying to complete ChatCompletionRequest"), { lang: "fr" });
  assert.match(f.text, /L'IA s'est arrêtée/);
  assert.ok(!f.text.includes("ModelNotLoaded"), "raw error never in the main message");
  assert.match(f.detail, /ModelNotLoadedError/);
  assert.equal(langFrom("fr-CH"), "fr");
  assert.equal(langFrom("de-DE"), "de");
  assert.equal(langFrom("ja"), "en");
  assert.match(errorDetail(err("ModelNotLoadedError", "boom")), /ModelNotLoadedError: boom/);
});

test("frozen worker (never answers): the liveness probe notices, reloads, and the question is answered", async () => {
  reset({ probeMs: 80 });
  await ensureEngine(small16);
  const dead = getSession().engine;
  dead.hung = true; // looks loaded, never replies
  let retried = 0;
  const text = await streamChat(MSGS, () => {}, { onRetry: () => retried++ });
  assert.match(text, /Mock answer/);
  assert.equal(retried, 1);
  assert.notEqual(getSession().engine, dead, "a fresh engine replaced the frozen one");
  configureLlm({ probeMs: undefined });
});

test("worker emptied but alive (the real ModelNotLoadedError): probe notices and reloads before the request", async () => {
  reset();
  await ensureEngine(small16);
  await getSession().engine.unload(); // marks dead, session still says loaded
  assert.equal(isLoaded(), true, "the page cannot tell yet");
  const text = await streamChat(MSGS, () => {});
  assert.match(text, /Mock answer/);
});

// ---- v0.2: lessons from Local Friend 0.1.4 ----
import { lastRunCrashed, clearCrash, onGpuLost, CHAT_OPTS, DEFAULT_GEN } from "../js/llm.js";

test("'Object has already been disposed': the engine is thrown away, a NEW one is built, the answer arrives", async () => {
  reset();
  await ensureEngine(small16);
  const old = getSession().engine;
  configureLlm({ disposedNext: 1 });
  let retried = 0;
  const text = await streamChat(MSGS, () => {}, { onRetry: () => retried++ });
  assert.match(text, /Mock answer/);
  assert.equal(retried, 1);
  assert.notEqual(getSession().engine, old, "never reuse the disposed engine");
  assert.equal(isEngineLost(new Error("Object has already been disposed")), true);
  assert.equal(errorKey(new Error("Object has already been disposed"), { modelKey: "small" }), "err.devicelostSmall");
});

test("GPU device lost (from the worker): the engine is marked dead and rebuilt on the next question", async () => {
  reset();
  await ensureEngine(small16);
  const old = getSession().engine;
  onGpuLost({ reason: "unknown" });
  assert.equal(isLoaded(), false, "not Ready after the GPU is gone");
  await streamChat(MSGS, () => {});
  assert.notEqual(getSession().engine, old);
  assert.equal(isLoaded(), true);
});

test("crash note: written while loading/answering, removed after; left behind only if the page dies", async () => {
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  try {
    reset({ instant: false, loadDelayMs: 5 });
    const p = ensureEngine(small16);
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(lastRunCrashed()?.phase, "load", "note present during the load");
    await p;
    assert.equal(lastRunCrashed(), null, "removed once the load finished");
    let during = null;
    await streamChat(MSGS, () => { during ??= lastRunCrashed(); });
    assert.equal(during?.phase, "answer");
    assert.equal(lastRunCrashed(), null);
    // the page is killed mid-load: the note stays, the next start sees it
    localStorage.setItem("school-ai-busy", JSON.stringify({ id: modelId("better", true), phase: "load", t: Date.now() }));
    assert.equal(keyFromId(lastRunCrashed().id), "better");
    clearCrash();
    assert.equal(lastRunCrashed(), null);
  } finally { delete globalThis.localStorage; }
});

test("one lock: an unload waits for the running answer; two loads never overlap", async () => {
  reset({ instant: false, slowMs: 3, loadDelayMs: 2 });
  await ensureEngine(small16);
  const p = streamChat(MSGS, () => {});
  const u = unloadSession(); // interrupts, then waits for the answer to end
  const text = await p;
  await u;
  assert.ok(typeof text === "string");
  assert.equal(getSession().engine, null);
  reset();
  let concurrent = 0, max = 0;
  configureLlm({ loadImpl: async (id) => { concurrent++; max = Math.max(max, concurrent); await new Promise((r) => setTimeout(r, 5)); concurrent--; return { engine: { id, chat: { completions: { create: async () => ({}) } }, async unload() {} }, id, worker: null }; } });
  await Promise.all([ensureEngine(small16, { forceReload: true }), ensureEngine(better16, { forceReload: true })]);
  assert.equal(max, 1);
});

test("small context and prefill chunks; answers use repetition penalties", async () => {
  assert.equal(CHAT_OPTS.context_window_size, 4096);
  assert.equal(CHAT_OPTS.prefill_chunk_size, 512);
  assert.ok(DEFAULT_GEN.frequency_penalty > 0 && DEFAULT_GEN.temperature >= 0.5);
  const requests = [];
  reset({ requests });
  await streamChat(MSGS, () => {}, { id: small16 });
  assert.equal(requests.at(-1).frequency_penalty, DEFAULT_GEN.frequency_penalty);
  assert.equal(requests.at(-1).repetition_penalty, DEFAULT_GEN.repetition_penalty);
  await streamChat(MSGS, () => {}, { id: small16, gen: { temperature: 0.8, max_tokens: 50 } });
  assert.equal(requests.at(-1).temperature, 0.8);
  assert.equal(requests.at(-1).max_tokens, 50);
  assert.equal(requests.at(-1).messages.at(-1).content, "Solve 2x + 3 = 11", "the latest question is what is sent last");
});

test("parrot mock (what the real 0.5B did): copies its previous answer unless the request is a hotter retry", async () => {
  reset({ parrot: true, requests: [] });
  const hist = [{ role: "system", content: "s" }, { role: "user", content: "q1" }, { role: "assistant", content: "OLD ANSWER" }, { role: "user", content: "q2" }];
  assert.equal(await streamChat(hist, () => {}, { id: small16 }), "OLD ANSWER");
  assert.notEqual(await streamChat(hist, () => {}, { id: small16, gen: { temperature: 0.8 } }), "OLD ANSWER");
  configureLlm({ parrot: false });
});
