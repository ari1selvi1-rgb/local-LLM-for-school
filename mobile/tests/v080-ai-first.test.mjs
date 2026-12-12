// v0.8.0 (ARI): Lessons tab hidden, AI answer first with a "Check the lesson" toggle, no-model fallback,
// "Credits: Qwen models" footer, and the native-weights (fine-tuned Asai) switch, off until the weights exist.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MODELS, modelId, CUSTOM_MODEL_LIST, appConfigOf, isNativeKey, keyFromId } from "../js/llm.js";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const html = read("index.html");
const app = read("js/app.js");

test("the Lessons tab is gone from the bottom bar, but the lessons panel and storage stay", () => {
  const nav = html.slice(html.lastIndexOf("<nav"), html.indexOf("</nav>", html.lastIndexOf("<nav")));
  assert.ok(nav.includes('data-tab="ask"') && nav.includes('data-tab="quiz"') && nav.includes('data-tab="ai"'));
  assert.ok(!/data-tab="lessons"/.test(html), "no button or link switches to the Lessons tab");
  assert.equal((nav.match(/class="tab( active)?"/g) || []).length, 3);
  assert.match(html, /id="tab-lessons"/, "panel kept (imports and books still work)");
  assert.match(app, /store\.listLessons\(\)/, "lessons are still read for grounding");
});

test("no visible text points to the Lessons tab any more", () => {
  const strip = (s) => s.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
  for (const [f, code] of [["index.html", html], ["js/app.js", strip(app)], ["js/bookui.js", strip(read("js/bookui.js"))], ["js/book.js", strip(read("js/book.js"))]]) {
    for (const bad of [/Lessons tab/i, /onglet Le(ssons|çons)/i, /tab <b>Lessons<\/b>/, /<b>Lessons<\/b> tab/, /Lektionen-Tab/]) assert.ok(!bad.test(code), `${f}: ${bad}`);
  }
});

test("lesson-card answers: AI box first, the card hidden behind the localized toggle", () => {
  const fn = app.slice(app.indexOf("function answerCard("), app.indexOf("/** The AI explains a card step by step"));
  assert.match(fn, /addBubble\("ai card ai-first", `<div class="ai-explain"><\/div>/, "the AI box is the first thing in the bubble");
  assert.match(fn, /addLessonToggle\(bubble, lessonHtml, lang\)/);
  assert.ok(!/addBubble\("ai card", (practice|markdown)/.test(fn), "the raw card is never the primary answer");
  const tog = app.slice(app.indexOf("function addLessonToggle("), app.indexOf("function answerCard("));
  assert.match(tog, /lesson-src hidden/, "hidden at first");
  assert.match(tog, /aria-expanded/);
  assert.match(app, /show: "📘 Check the lesson", hide: "📘 Hide lesson"/);
  assert.match(app, /show: "📘 Vérifier le cours", hide: "📘 Masquer le cours"/);
  assert.match(app, /show: "📘 Lektion prüfen", hide: "📘 Lektion ausblenden"/);
});

test("no model: a short 'load an Asai model' note + AI tab button, the lesson still behind the toggle", () => {
  const fn = app.slice(app.indexOf("function answerCard("), app.indexOf("/** The AI explains a card step by step"));
  assert.match(fn, /if \(!aiReady\)/);
  assert.match(fn, /class="open-ai"/);
  assert.match(fn, /showTab\("ai"\)/);
  assert.match(app, /noModel: "🧠 Pour avoir une réponse, charge un modèle Asai/);
  assert.match(app, /noModel: "🧠 To get an answer, load an Asai model/);
});

test("AI labels and the amber 'à vérifier' note are kept", () => {
  assert.match(app, /title: "🤖 IA \(peut se tromper\)"/);
  assert.match(app, /doubt: "⚠️ À vérifier/);
  assert.match(app, /showAi\(box, lang, text, \{ doubt:/);
});

test("AI tab ends with a tiny 'Credits: Qwen models' line", () => {
  const ai = html.slice(html.indexOf('id="tab-ai"'), html.indexOf("</section>", html.indexOf('id="tab-ai"')));
  assert.match(ai, /<p class="credits" id="credits">Credits: Qwen models<\/p>\s*$/);
  assert.match(read("css/app.css"), /\.credits \{[^}]*font-size: 9px/);
});

test("native-weights switch: off by default, WebLLM's prebuilt list unchanged, custom ids supported", () => {
  assert.deepEqual(CUSTOM_MODEL_LIST, []);
  const pre = { model_list: [{ model_id: "x" }] };
  assert.equal(appConfigOf({ prebuiltAppConfig: pre }), pre);
  for (const k of Object.keys(MODELS)) assert.equal(isNativeKey(k), false, k);
  assert.equal(modelId("small"), "Qwen2.5-0.5B-Instruct-q4f16_1-MLC");
  MODELS.__t = { key: "__t", base: "Asai-p1-school", ids: { f16: "Asai-p1-school-q4f16_1-MLC" }, native: true };
  CUSTOM_MODEL_LIST.push({ model_id: "Asai-p1-school-q4f16_1-MLC" });
  try {
    assert.equal(modelId("__t"), "Asai-p1-school-q4f16_1-MLC");
    assert.equal(modelId("__t", false), "Asai-p1-school-q4f16_1-MLC", "f16 only build is used for both");
    assert.equal(isNativeKey("__t"), true);
    assert.equal(keyFromId("Asai-p1-school-q4f16_1-MLC"), "__t");
    assert.deepEqual(appConfigOf({ prebuiltAppConfig: pre }).model_list.map((m) => m.model_id), ["Asai-p1-school-q4f16_1-MLC", "x"]);
  } finally { delete MODELS.__t; CUSTOM_MODEL_LIST.length = 0; }
  assert.match(app, /isNative\(\)\s*\? nativeMessages\(question, lang\)/, "native models answer without the card in the prompt");
});

test("v0.8.0 everywhere", () => {
  assert.match(app, /APP_VERSION = "0\.8\.0"/);
  assert.equal(JSON.parse(read("package.json")).version, "0.8.0");
  assert.equal((read("js/feedback.js").match(/version = "0\.8\.0"/g) || []).length, 2);
});

test("all five fine-tuned Asai models are wired (off by default), matching WebLLM's prebuilt base entries", async () => {
  const llm = await import("../js/llm.js");
  const { prebuiltAppConfig } = await import("../vendor/web-llm/index.js");
  assert.deepEqual(Object.keys(llm.ASAI_FINETUNES), ["small", "better", "exp", "ipad35", "ipad4b"], "p1, p2 first");
  assert.deepEqual(Object.values(llm.ASAI_FINETUNES).map((f) => f.hfBase), ["Qwen/Qwen2.5-0.5B-Instruct", "Qwen/Qwen2.5-1.5B-Instruct", "Qwen/Qwen3.5-0.8B", "Qwen/Qwen3.5-4B", "Qwen/Qwen3-4B"]);
  assert.deepEqual(llm.FINETUNE, { hfUser: "", ready: [] });
  assert.deepEqual(llm.asaiFinetuneEntries(), []);
  const all = llm.asaiFinetuneEntries("someone", Object.keys(llm.ASAI_FINETUNES));
  assert.equal(all.length, 10);
  for (const e of all) {
    const baseId = e.model_id.replace("-AsaiSchool", "");
    const pre = prebuiltAppConfig.model_list.find((m) => m.model_id === baseId);
    assert.ok(pre, baseId);
    assert.equal(e.model_lib, pre.model_lib, `${e.model_id}: same prebuilt WebGPU library as the base`);
    assert.equal(e.vram_required_MB, pre.vram_required_MB);
    assert.equal(e.low_resource_required, pre.low_resource_required);
    assert.deepEqual(e.overrides, pre.overrides);
    assert.equal(llm.keyFromId(e.model_id), llm.keyFromId(baseId), "same model key as the base");
    assert.match(e.model, /^https:\/\/huggingface\.co\/someone\/Asai-(p1|p2|p3|Luna|Helios)-school-q4f(16|32)_1-MLC$/);
  }
  assert.equal(llm.thinks(llm.finetuneId("ipad4b")), true, "Qwen3 rules (thinking off) still apply to Asai Helios");
  assert.equal(llm.isQwen35(llm.finetuneId("exp")), true);
});
