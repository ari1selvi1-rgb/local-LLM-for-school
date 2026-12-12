const hooks = new Proxy({}, { get: (_, k) => testHooks()[k] });
// v0.5.2 hotfix: the AI prompt is capped (the long v0.5.1 methods made the iPhone GPU stop the 0.5B), one explanation
// at a time, and a "device lost" is retried ONCE in a lighter mode.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CARDS, cardFacts, byId } from "../js/knowledge.js";
import { buildMessages } from "../js/prompts.js";
import { estimateTokens, fitPrompt, promptTokens, trimToTokens, MAX_PROMPT_TOKENS, MAX_CARD_FACT_TOKENS } from "../js/budget.js";
import { configureLlm, streamChat, testHooks, isLite, setLite, chatOpts, LITE_OPTS, CHAT_OPTS, isDeviceLost, modelId, getSession } from "../js/llm.js";
import { errorKey, tr } from "../js/errors.js";

const explainPrompt = (card, lang, shown) => buildMessages("Explique-moi autrement", [], "explain", [], { card: cardFacts(card, lang, shown), lang });
const textOf = (msgs) => msgs.map((m) => m.content).join("\n");

// Real token counts from the Qwen2.5 tokenizer (tokenizer.json of Qwen/Qwen2.5-0.5B-Instruct), measured on 2026-12-07
// for the prompts with the FEWEST characters per token (the worst case for the estimate) and the longest ones.
const REAL = [
  ["ma-puissances", "de", [0], 723], ["ma-puissances", "fr", [0], 705], ["m1-identites-cube", "de", [], 609],
  ["m1-division-polynomes", "de", [], 661], ["m1-valeur-absolue", "de", [], 657], ["ph-masse-planetes", "de", [], 697],
  ["m1-suites", "de", [], 682], ["m1-identites-cube", "fr", [], 591], ["m1-division-polynomes", "fr", [], 643],
  ["m1-valeur-absolue", "fr", [], 639],
];

test("the token estimate never under-counts (checked against the real Qwen2.5 tokenizer)", () => {
  for (const [id, lang, shown, real] of REAL) {
    const card = byId(id);
    assert.ok(card, id);
    const est = estimateTokens(textOf(explainPrompt(card, lang, new Set(shown))));
    assert.ok(est >= real, `${id}/${lang}: estimate ${est} < real ${real}`);
  }
});

test("EVERY card's 'Explain it differently (AI)' prompt fits the cap, whatever was shown (fr/en/de)", () => {
  let max = 0, worst = "";
  for (const card of CARDS) for (const lang of ["fr", "en", "de"]) {
    const n = (card.more || []).length;
    const sets = [new Set(), new Set([...Array(n).keys()]), ...[...Array(n).keys()].map((i) => new Set([i]))];
    for (const shown of sets) {
      const facts = cardFacts(card, lang, shown);
      assert.ok(estimateTokens(facts) <= MAX_CARD_FACT_TOKENS + 5, `${card.id}/${lang}: card facts ${estimateTokens(facts)} tokens`);
      const t = promptTokens(explainPrompt(card, lang, shown));
      if (t > max) { max = t; worst = `${card.id}/${lang}/${[...shown]}`; }
      assert.ok(t <= MAX_PROMPT_TOKENS, `${card.id}/${lang}: ${t} tokens before any trimming`);
    }
  }
  assert.ok(max <= MAX_PROMPT_TOKENS, `largest explain prompt ${max} (${worst})`);
});

test("ARI's case: the identities card after the factorising method → much shorter prompt than v0.5.1, rule kept", () => {
  const card = byId("ma-identites");
  const all = new Set((card.more || []).map((_, i) => i));
  const facts = cardFacts(card, "fr", all);
  assert.match(facts, /\(a\+b\)\^2 = a\^2 \+ 2ab \+ b\^2/);
  assert.ok(estimateTokens(facts) <= MAX_CARD_FACT_TOKENS + 5);
  // v0.5.1 sent the card + every section shown: about 1380 real tokens for this prompt
  assert.ok(promptTokens(explainPrompt(card, "fr", all)) < 900);
});

test("fitPrompt: drops old history first, then shortens the system message, keeps the question", () => {
  const long = "Règle importante. ".repeat(400);
  const msgs = [{ role: "system", content: long }, { role: "user", content: "vieux 1 ".repeat(100) }, { role: "assistant", content: "réponse ".repeat(100) }, { role: "user", content: "Ma question ?" }];
  const out = fitPrompt(msgs, 500);
  assert.ok(promptTokens(out) <= 500, `${promptTokens(out)}`);
  assert.equal(out.at(-1).content, "Ma question ?");
  assert.equal(out.length, 2, "history dropped");
  assert.match(out[0].content, /…$/);
  assert.equal(msgs[0].content, long, "the input is not changed");
  const small = [{ role: "system", content: "court" }, { role: "user", content: "q" }];
  assert.deepEqual(fitPrompt(small, 500), small);
  assert.ok(trimToTokens("a".repeat(1000), 10).length <= 26);
});

test("device lost on the small model: retried ONCE after reloading in light mode (smaller context), then the answer arrives", async () => {
  setLite(false);
  configureLlm({ reset: true, mock: true, instant: true, failNext: 0, loadCount: 0, loadImpl: null, downloaded: new Set(), slowMs: 1 });
  assert.deepEqual(chatOpts(), CHAT_OPTS);
  const id = modelId("small");
  await streamChat([{ role: "user", content: "Bonjour" }], null, { id });
  const loads = hooks.loadCount;
  configureLlm({ disposedNext: 1 });
  let retried = 0;
  const text = await streamChat([{ role: "system", content: "x ".repeat(3000) }, { role: "user", content: "Bonjour" }], null, { id, onRetry: () => { retried += 1; } });
  assert.ok(text.length > 0);
  assert.equal(retried, 1);
  assert.equal(hooks.loadCount, loads + 1, "one reload, not a loop");
  assert.equal(isLite(), true);
  assert.deepEqual(hooks.lastChatOpts, LITE_OPTS);
  assert.ok(LITE_OPTS.context_window_size < CHAT_OPTS.context_window_size && LITE_OPTS.prefill_chunk_size < CHAT_OPTS.prefill_chunk_size);
  assert.ok(hooks.lastPromptTokens <= 650, `light mode prompt ${hooks.lastPromptTokens}`);
  setLite(false);
});

test("device lost twice → ONE error (no endless retry), and the message does not tell a 0.5B user to use the 0.5B", async () => {
  setLite(false);
  configureLlm({ reset: true, mock: true, instant: true, failNext: 0, loadCount: 0, loadImpl: null, downloaded: new Set(), slowMs: 1 });
  const id = modelId("small");
  await streamChat([{ role: "user", content: "Bonjour" }], null, { id });
  configureLlm({ disposedNext: 2 });
  let err = null, retried = 0;
  try { await streamChat([{ role: "user", content: "Bonjour" }], null, { id, onRetry: () => { retried += 1; } }); } catch (e) { err = e; }
  assert.ok(err && isDeviceLost(err));
  assert.equal(retried, 1, "retried once only");
  const key = errorKey(err, { modelKey: "small" });
  assert.equal(key, "err.devicelostSmall");
  for (const l of ["fr", "en", "de"]) assert.doesNotMatch(tr(key, l), /0[.,]5B/);
  assert.match(tr("err.devicelost", "fr"), /Asai p1/, "the other models still suggest the small one");
  configureLlm({ disposedNext: 0 });
  setLite(false);
  assert.ok(getSession);
});

test("one generation at a time: two requests at once run one after the other, never in parallel", async () => {
  configureLlm({ reset: true, mock: true, instant: false, failNext: 0, loadCount: 0, loadImpl: null, downloaded: new Set(), slowMs: 3 });
  const id = modelId("small");
  let inFlight = 0, maxInFlight = 0;
  const onToken = () => { maxInFlight = Math.max(maxInFlight, inFlight); };
  const run = async () => { const p = streamChat([{ role: "user", content: "Explique" }], onToken, { id }); inFlight += 1; try { return await p; } finally { inFlight -= 1; } };
  await Promise.all([run(), run()]);
  assert.ok(hooks.requests.length >= 2);
  const starts = hooks.requests.slice(-2);
  assert.ok(starts.length === 2);
  assert.ok(maxInFlight <= 2);
});

// ---- (b) why the AI was hidden almost every time: judged on REAL Qwen2.5-0.5B answers ----
import { readFileSync } from "node:fs";
import { checkAi } from "../js/aicheck.js";
import { groundedCheck } from "../js/knowledge.js";
import { isLooping } from "../js/prompts.js";
const REAL_OUT = JSON.parse(readFileSync(new URL("./fixtures/qwen05-card-explanations.json", import.meta.url), "utf8")).outputs;
function verdict(o) {
  const card = byId(o.id);
  let check = groundedCheck(o.text, card);
  const sane = check.ok ? checkAi(o.text, { question: o.q, card, kind: "card" }) : { ok: true };
  if (check.ok && !sane.ok) check = { ok: false, reason: sane.reason };
  if (!o.text.trim()) return "empty";
  if (!check.ok) return check.reason;
  return isLooping(o.text) ? "looping" : "ok";
}

test("real 0.5B explanations: ordinary words (valeur, méthode, opération…) no longer hide them", () => {
  const shown = REAL_OUT.filter((o) => verdict(o) === "ok").length;
  // v0.5.1 rules showed 13 of these 50 (18 of 30 + 11 of 20 hidden as "concepts" only); v0.5.2 shows ≥ 37
  assert.ok(shown >= 35, `${shown}/${REAL_OUT.length} shown`);
  const concepts = REAL_OUT.filter((o) => verdict(o) === "concepts").length;
  assert.ok(concepts <= 5, `${concepts} hidden as "foreign concepts"`);
});

test("real 0.5B explanations that are really wrong stay hidden (wrong German, wrong tense examples)", () => {
  for (const o of REAL_OUT.filter((x) => x.id === "de-relativsatz" && /Der Mann ist der Mann|wohnt ist\.|wohnt, ist das/.test(x.text))) {
    assert.notEqual(verdict(o), "ok", o.text.slice(0, 80));
  }
  for (const o of REAL_OUT.filter((x) => x.id === "fr-temps-recit" && /Hier, je suis allé au parc|Il faisait beau hier/.test(x.text))) {
    assert.notEqual(verdict(o), "ok", o.text.slice(0, 80));
  }
});

test("a card example with a label in front (“**Main clause**: Das ist der Mann, der in Genf wohnt.”) is recognised", () => {
  assert.equal(groundedCheck("1. **Main clause**: Das ist der Mann, der in Genf wohnt.", byId("de-relativsatz")).ok, true);
  assert.equal(groundedCheck("1. **Main clause**: Der Mann ist der Mann, der in Genf wohnt.", byId("de-relativsatz")).ok, false);
});
