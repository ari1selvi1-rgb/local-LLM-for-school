// v0.6.0 (ARI: "longer, more detailed and accurate"): answer size per model, structured plans, prompt caps unchanged,
// prompt + answer always inside the context window, and doubtful free answers shown (never hidden).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildMessages, explainMessages, sizeOf, genFor, GEN, GEN_EXPLAIN, MAX_OUT, EXPLAIN_WORDS } from "../js/prompts.js";
import { promptTokens, fitPrompt, MAX_PROMPT_TOKENS } from "../js/budget.js";
import { configureLlm, streamChat, testHooks, setLite, CHAT_OPTS, LITE_OPTS, LITE_PROMPT_TOKENS, LITE_MAX_TOKENS, answerBudget, modelId } from "../js/llm.js";

test("model sizes: 0.5B small, 1.5B / Qwen3.5 0.8B medium, 4B large (keys and WebLLM ids)", () => {
  assert.equal(sizeOf("small"), "s");
  assert.equal(sizeOf("better"), "m");
  assert.equal(sizeOf("exp"), "m");
  assert.equal(sizeOf("ipad35"), "l");
  assert.equal(sizeOf("ipad4b"), "l");
  assert.equal(sizeOf("Qwen2.5-0.5B-Instruct-q4f16_1-MLC"), "s");
  assert.equal(sizeOf("Qwen2.5-1.5B-Instruct-q4f16_1-MLC"), "m");
  assert.equal(sizeOf("Qwen3-4B-q4f16_1-MLC"), "l");
  assert.equal(sizeOf(""), "s");
});

test("longer answers: more room for bigger models, the 0.5B stays exactly as before (600 / 900)", () => {
  assert.equal(genFor(GEN, "s").max_tokens, 600); // the 0.5B keeps v0.5.3's limits
  assert.equal(genFor(GEN, "m").max_tokens, 1000);
  assert.equal(genFor(GEN, "l").max_tokens, 1400);
  assert.equal(genFor(GEN_EXPLAIN, "s", "explain").max_tokens, 900);
  assert.ok(genFor(GEN_EXPLAIN, "m", "explain").max_tokens > 900);
  assert.equal(genFor(GEN, "m").temperature, GEN.temperature); // only the length changes
  // every prompt cap + the longest answer fits the context window with a margin
  for (const k of ["chat", "explain"]) {
    assert.ok(MAX_PROMPT_TOKENS + MAX_OUT[k].m + 64 <= CHAT_OPTS.context_window_size);
    assert.ok(2000 + MAX_OUT[k].l + 64 <= CHAT_OPTS.context_window_size);
    assert.ok(LITE_PROMPT_TOKENS + LITE_MAX_TOKENS + 64 <= LITE_OPTS.context_window_size);
  }
});

test("chat prompt: length by size, structured plan in Explain mode, accuracy rule, simple mode stays short", () => {
  const q = "Pourquoi le ciel est bleu ?";
  const [s] = buildMessages(q, [], "explain", [], { lang: "fr", size: "s" });
  const [m] = buildMessages(q, [], "explain", [], { lang: "fr", size: "m" });
  const [l] = buildMessages(q, [], "explain", [], { lang: "fr", size: "l" });
  // the 0.5B keeps its previous prompt word for word (longer prompts made it shorter and more wrong)
  assert.match(s.content, /Sois court : 3 à 6 phrases/);
  assert.match(s.content, /d'abord l'idée principale en une ou deux phrases, puis un petit exemple/);
  assert.match(s.content, /N'invente rien \(pas de faits, de pages ni de citations inventés\)/);
  assert.doesNotMatch(s.content, /À retenir|Plan :/);
  assert.match(m.content, /120 à 250 mots/);
  assert.match(m.content, /\*\*À retenir\*\*/);
  assert.match(l.content, /250 à 450 mots/);
  assert.match(l.content, /\*\*Erreur fréquente\*\*/);
  for (const p of [m, l]) {
    assert.match(p.content, /mieux vaut un détail de moins qu'un détail faux/);
    assert.doesNotMatch(p.content, /Sois court/);
    assert.match(p.content, /DERNIÈRE question/);
  }
  const [simple] = buildMessages(q, [], "simple", [], { lang: "fr", size: "m" });
  assert.match(simple.content, /Sois court/);
  const [steps] = buildMessages(q, [], "steps", [], { lang: "fr", size: "m" });
  assert.match(steps.content, /Numérote les étapes/);
  assert.doesNotMatch(steps.content, /Plan :/);
  const [de] = buildMessages("Wie bildet man das Perfekt?", [], "explain", [], { lang: "de", size: "m" });
  assert.match(de.content, /120 bis 250 Wörter/);
  assert.match(de.content, /\*\*Merke\*\*/);
  const [en] = buildMessages("Why is the sky blue?", [], "explain", [], { lang: "en", size: "s" });
  assert.match(en.content, /Be short: 3 to 6 sentences/);
  // a lesson card / verified calculation: the old short rephrasing, unchanged
  const [card] = buildMessages(q, [], "explain", [], { lang: "fr", size: "l", card: "Règle" });
  assert.match(card.content, /Sois court/);
});

test("prompts stay inside the v0.5.2 caps and the rules survive the trimming (lesson extracts are cut first)", () => {
  const passages = [{ lessonTitle: "Bio", text: "x".repeat(2000) }, { lessonTitle: "Bio", text: "y".repeat(2000) }];
  for (const size of ["s", "m", "l"]) for (const lang of ["fr", "de", "en"]) {
    const raw = buildMessages("Explique la photosynthèse", [], "explain", [], { lang, size, noCard: true });
    assert.ok(promptTokens(raw) <= 650, `${size}/${lang}: bare prompt ${promptTokens(raw)} leaves room for lesson extracts`);
    const msgs = fitPrompt(buildMessages("Explique la photosynthèse", passages, "explain", [{ role: "user", content: "a" }, { role: "assistant", content: "b".repeat(900) }], { lang, size }), MAX_PROMPT_TOKENS);
    assert.ok(promptTokens(msgs) <= MAX_PROMPT_TOKENS, `${size}/${lang}: ${promptTokens(msgs)}`);
    assert.match(msgs[0].content, /LaTeX/);
    assert.match(msgs[0].content, /xxxx/); // some of the lesson is still there
    const ex = explainMessages({ kind: "free", lang, question: "Explique", size });
    assert.ok(promptTokens(ex) <= 400, `explain ${size}/${lang}: ${promptTokens(ex)}`);
  }
});

test("Explain mode asks for more words for bigger models; the verified result is still copied", () => {
  const [s] = explainMessages({ kind: "calc", lang: "fr", facts: "x = 5", steps: "3x = 15", result: "$x = 5$", size: "s" });
  const [m] = explainMessages({ kind: "calc", lang: "fr", facts: "x = 5", steps: "3x = 15", result: "$x = 5$", size: "m" });
  assert.match(s.content, /en 120 à 250 mots/);
  assert.match(s.content, /Pour chaque étape, dis ce qu'on fait ET pourquoi on le fait\./);
  assert.doesNotMatch(s.content, /détail faux/);
  assert.match(m.content, /détail faux/);
  assert.match(m.content, new RegExp(EXPLAIN_WORDS.fr.m));
  assert.match(m.content, /recopie exactement le résultat vérifié : \$x = 5\$/);
  assert.match(m.content, /écris le calcul de l'étape/);
  assert.doesNotMatch(m.content, /\{W\}/);
  const [c] = explainMessages({ kind: "card", lang: "de", card: "Regel", size: "l" });
  assert.match(c.content, /250 bis 450 Wörter/);
  assert.match(c.content, /NUR, was auf der Karte steht/);
});

test("answerBudget: prompt + answer stay inside the context window; light mode caps the answer", () => {
  setLite(false);
  assert.equal(answerBudget(1000, 900), 1000);
  assert.equal(answerBudget(1600, 2000), 1600);
  assert.equal(answerBudget(3000, 2000), CHAT_OPTS.context_window_size - 2000 - 64);
  assert.equal(answerBudget(50, 100), 50);
  setLite(true);
  assert.equal(answerBudget(1200, 650), LITE_MAX_TOKENS);
  assert.ok(answerBudget(1200, 650) + 650 + 64 <= LITE_OPTS.context_window_size);
  setLite(false);
});

test("the request sent to WebLLM carries the clamped max_tokens", async () => {
  configureLlm({ mock: true, mockDelayMs: 0 });
  const id = modelId("small", true);
  setLite(true);
  await streamChat([{ role: "system", content: "s" }, { role: "user", content: "q" }], () => {}, { id, gen: genFor(GEN, "l") });
  assert.equal(testHooks().requests.at(-1).max_tokens, LITE_MAX_TOKENS);
  setLite(false);
  await streamChat([{ role: "system", content: "s" }, { role: "user", content: "q" }], () => {}, { id, gen: genFor(GEN, "m") });
  assert.equal(testHooks().requests.at(-1).max_tokens, 1000);
});

test("app wiring: every AI path uses the model's size; doubtful free answers are shown with the amber note", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.equal((app.match(/size: ansSize\(\)/g) || []).length, 7);
  assert.match(app, /genFor\(GEN, ansSize\(\), "chat"\)/);
  assert.match(app, /genFor\(GEN_EXPLAIN, ansSize\(\), "explain"\)/);
  assert.match(app, /doubtFree/);
  assert.match(app, /if \(gaveUp\) \{\s*const cand = \[retryText, first\]/);
});

test("card check: bold plan headings are not 'invented examples', invented example sentences still are", async () => {
  const { groundedCheck, byId } = await import("../js/knowledge.js");
  const card = byId("fr-temps-recit");
  // seen on the real Qwen2.5 answers: "**La règle, étape par étape** :" was flagged as an example not on the card
  assert.ok(groundedCheck("**L'idée** : on raconte au passé.\n\n**La règle, étape par étape** :\n1. L'imparfait décrit.\n\n**Piège à éviter**\nNe pas mélanger.", card).ok);
  assert.equal(groundedCheck("Exemple : *Hier, je suis allé au cinéma avec Paul*", card).ok, false);
  assert.equal(groundedCheck("Exemple : **Il mangeait une pomme verte.**", card).ok, false);
  assert.equal(groundedCheck("**Il mangeait une pomme verte hier soir** et donc", card).ok, false);
});
