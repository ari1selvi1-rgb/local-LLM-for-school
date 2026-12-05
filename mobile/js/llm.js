// On-device AI with WebLLM (MLC). Runs on the phone's graphics chip through WebGPU.
// The model is downloaded once from Hugging Face and then kept in the browser cache.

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

const MOCK = typeof location !== "undefined" && new URLSearchParams(location.search).has("mock-ai");

let webllm = null;
async function lib() {
  if (!webllm) webllm = await import("../vendor/web-llm/index.js");
  return webllm;
}

/** Can this browser run the AI? {ok, f16, reason} */
export async function checkWebGPU() {
  if (MOCK) return { ok: true, f16: true, mock: true };
  if (typeof navigator === "undefined" || !("gpu" in navigator)) {
    return { ok: false, reason: "no-webgpu" };
  }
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

export async function isDownloaded(id) {
  if (MOCK) return localStorage.getItem("mock-ai-downloaded") === id;
  try {
    const w = await lib();
    return await w.hasModelInCache(id, w.prebuiltAppConfig);
  } catch { return false; }
}

export async function deleteDownloaded(id) {
  if (MOCK) { localStorage.removeItem("mock-ai-downloaded"); return; }
  const w = await lib();
  await w.deleteModelAllInfoInCache(id, w.prebuiltAppConfig);
}

/** A pretend engine for automated tests (?mock-ai in the address). Never used otherwise. */
function mockEngine(id) {
  let stop = false;
  return {
    mock: true,
    interruptGenerate() { stop = true; },
    async unload() {},
    chat: {
      completions: {
        async create(req) {
          stop = false;
          const q = req.messages[req.messages.length - 1].content;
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
              await new Promise((r) => setTimeout(r, 15));
              yield { choices: [{ delta: { content: piece } }] };
            }
          })();
        },
      },
    },
  };
}

/** Download (first time) and start the model. onProgress({progress: 0..1, text}) */
export async function loadEngine(id, onProgress) {
  if (MOCK) {
    for (let i = 1; i <= 10; i++) { await new Promise((r) => setTimeout(r, 40)); onProgress?.({ progress: i / 10, text: `Mock download ${i * 10}%` }); }
    localStorage.setItem("mock-ai-downloaded", id);
    return mockEngine(id);
  }
  const w = await lib();
  try { await navigator.storage?.persist?.(); } catch { /* best effort */ }
  const worker = new Worker(new URL("./llm-worker.js", import.meta.url), { type: "module" });
  try {
    return await w.CreateWebWorkerMLCEngine(worker, id, { initProgressCallback: (r) => onProgress?.(r) });
  } catch (e) {
    worker.terminate();
    throw e;
  }
}

/** Stream an answer. onToken(fullTextSoFar). Returns the full text. */
export async function streamChat(engine, messages, onToken) {
  const stream = await engine.chat.completions.create({ messages, stream: true, temperature: 0.3, max_tokens: 700 });
  let text = "";
  for await (const chunk of stream) {
    const piece = chunk.choices?.[0]?.delta?.content || "";
    if (piece) { text += piece; onToken?.(text); }
  }
  return text;
}

export async function jsonChat(engine, messages) {
  const res = await engine.chat.completions.create({ messages, temperature: 0.4, max_tokens: 1200, response_format: { type: "json_object" } });
  return res.choices?.[0]?.message?.content || "";
}

/** Explain a loading error in plain words. */
export function explainError(e) {
  const msg = String(e?.message || e);
  if (/quota|QuotaExceeded|storage/i.test(msg)) return "Not enough free storage on this device for the AI. Free some space or pick the small model.";
  if (/device (was )?lost|Instance reference|Instance dropped|DeviceLost/i.test(msg)) return "The graphics chip stopped the AI (usually not enough memory). Close other apps, reopen this app and try again, or use the “Small & fast” model.";
  if (/out of memory|OOM|maxBufferSize|maxStorageBufferBindingSize|allocat/i.test(msg)) return "This device ran out of graphics memory. Try the “Small & fast” model and close other apps.";
  if (/fetch|network|NetworkError/i.test(msg)) return "The download failed. Check your Wi-Fi and try again; it continues where it stopped.";
  if (/shader-f16/i.test(msg)) return "This device does not support the fast model format.";
  return `The AI could not start: ${msg}`;
}
