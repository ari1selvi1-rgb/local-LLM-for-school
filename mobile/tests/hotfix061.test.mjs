// v0.6.1 hotfix: three problems from ARI's iPhone 15 Pro Max (v0.6.0 · 8898ec, Dec 8 2026).
//  t168: the 0.5B looped in Explain mode ("11. Il était allé au parc ; il entendit des bruits." ×10, numbers changing)
//  t166: an answer written as LaTeX (\begin{enumerate} \item \textbf{Étape 1 :} …) shown as raw code
//  t167: "When I use the big model it says that my device doesn't have enough memory"
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isLooping, loopStart, trimLoop, explainMessages, buildMessages, GEN_EXPLAIN, GEN_EXPLAIN_LOOP, GEN, GEN_LOOP } from "../js/prompts.js";
import { markdown, latexText } from "../js/markdown.js";
import { configureLlm, streamChat, testHooks, modelId, chatOpts, setLite, setPhone, MODELS, iphoneBigOpts, BIG_IPHONE_OPTS, CHAT_OPTS } from "../js/llm.js";

const fx = (f) => readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8");
const LOOP = fx("t168-loop-small-model.txt");
const LATEX = fx("t166-latex-list.txt");
const oldIsLooping = (t) => t.length >= 120 && /(.{8,80}?)\1{3,}/s.test(t.replace(/\s+/g, " "));

test("t168: ARI's looping answer is detected (v0.6.0's check missed it because of the changing numbers)", () => {
  assert.equal(oldIsLooping(LOOP), false, "the v0.6.0 check really missed it");
  assert.equal(isLooping(LOOP), true);
});

test("t168: the useful start is kept, the repeated lines and the nonsense after them are cut", () => {
  const r = trimLoop(LOOP);
  assert.equal(r.looped, true);
  assert.match(r.text, /^En français, les temps du récit/);
  assert.match(r.text, /6\. Je suis allé au parc ; il faisait beau\.$/);
  assert.equal((r.text.match(/il entendit des bruits/g) || []).length, 1);
  assert.doesNotMatch(r.text, /bières|Itu, je suis|11\.|viendrait ;/);
  assert.ok(r.cutWords > 300, `cut ${r.cutWords} words`);
});

test("loops: unnumbered repeats, bullets, a repeated paragraph and 'x = x = x' are found too", () => {
  const para = "Enfin, un volcan peut se développer si l'eau d'une partie du cratère est soutenue par une chaleur qui s'accumule.";
  assert.ok(isLooping(`Intro sur les volcans et le magma.\n\n${para}\n\n${para}\n\n${para}\n\n${para}`));
  assert.ok(isLooping(`Voici :\n- Il savait qu'elle viendrait demain.\n- Il savait qu'elle viendrait demain.\n- Il savait qu'elle viendrait demain.\n`));
  assert.ok(isLooping("Donc 25 - 30 + 9 = 25 - 30 + 9 = 25 - 30 + 9 = 25 - 30 + 9 = 25 - 30 + 9 = 25 - 30 + 9 = 25 - 30 + 9 ="));
  assert.ok(trimLoop("Donc 25 - 30 + 9 = 25 - 30 + 9 = 25 - 30 + 9 = 25 - 30 + 9 = 25 - 30 + 9 = 25 - 30 + 9 = 25 - 30 + 9 =").text.length < 30);
});

test("good answers are NOT cut: repeated headings, short lines, equations and two similar lines stay", () => {
  const good = [
    "1. **L'idée** : on isole x.\n2. **Étape 1** :\n$$3x + 5 = 20$$\nCela nous donne :\n$$3x = 15$$\n3. **Étape 2** :\nCela nous donne :\n$$x = 5$$\n4. **Vérification** :\nCela nous donne :\n$$3 \\cdot 5 + 5 = 20$$\n**Réponse :** $x = 5$",
    "**Exemple de la fiche** :\nSoudain, il ouvrit la porte.\n\n**Exemple de la fiche** :\nIl faisait nuit ; le vent soufflait.\n\n**Exemple de la fiche** :\nIl avait oublié ses clés avant de partir.",
    "Le passé simple sert aux actions principales. Hier, je suis allé au parc ; il faisait beau. L'imparfait décrit le décor : il faisait beau, il faisait chaud. Hier, je suis allé au parc ; il faisait beau, dit Paul.",
    "| Temps | Rôle |\n|---|---|\n| Passé simple | actions |\n| Imparfait | décor |\n| Plus-que-parfait | avant |",
  ];
  for (const g of good) { assert.equal(isLooping(g), false, g.slice(0, 60)); assert.equal(trimLoop(g).text, g); }
});

test("the second try after a loop uses stronger anti-repetition settings", () => {
  for (const [a, b] of [[GEN_EXPLAIN, GEN_EXPLAIN_LOOP], [GEN, GEN_LOOP]]) {
    assert.ok(b.repetition_penalty > a.repetition_penalty && b.frequency_penalty > a.frequency_penalty && b.presence_penalty >= a.presence_penalty && b.temperature > a.temperature);
  }
});

test("streamChat stops the AI as soon as it starts looping (stopWhen)", async () => {
  configureLlm({ reset: true, mock: true, instant: true, downloaded: new Set(), loopNext: 1 });
  const id = modelId("small", true);
  const msgs = explainMessages({ kind: "card", question: "C'est quoi les temps du récit ?", lang: "fr", card: "Les temps du récit" });
  let calls = 0;
  const text = await streamChat(msgs, () => {}, { id, stopWhen: (t) => { calls++; return isLooping(t); } });
  assert.ok(calls > 0);
  assert.equal(testHooks().lastStopped, true);
  assert.ok(text.length < LOOP.length * 0.6, `stopped after ${text.length} of ${LOOP.length} chars`);
  assert.doesNotMatch(text, /bières/);
  // without stopWhen nothing changes
  configureLlm({ loopNext: 1 });
  const full = await streamChat(msgs, () => {}, { id });
  assert.equal(testHooks().lastStopped, false);
  assert.match(full, /bières/);
});

test("t166: a LaTeX list renders as a numbered list with bold steps, no raw \\begin/\\item/\\textbf", () => {
  const html = markdown(LATEX, null);
  assert.match(html, /<ol start="1"><li><strong>Étape 1 :<\/strong> On commence par résoudre la première inéquation\.<\/li><li><strong>Étape 2 :<\/strong>/);
  assert.equal((html.match(/<li>/g) || []).length, 3);
  assert.equal((html.match(/<ol/g) || []).length, 1, "one list, not three");
  assert.match(html, /<strong>Réponse :<\/strong>/);
  assert.doesNotMatch(html, /\\(begin|end|item|textbf)/);
  assert.match(html, /<code>\$x &gt; 2\$<\/code>/, "the maths is kept for KaTeX (no KaTeX in node)");
});

test("other stray LaTeX text commands are turned into normal text", () => {
  const html = markdown("\\section*{La méthode}\nOn a \\emph{deux} cas et \\textit{un piège}.\\\\ Ensuite \\noindent on conclut\\ldots \\underline{fin}\n\\begin{itemize}\n\\item premier\n\\item[b)] second\n\\end{itemize}", null);
  assert.match(html, /<h4>La méthode<\/h4>/);
  assert.match(html, /<em>deux<\/em>/);
  assert.match(html, /<em>un piège<\/em>/);
  assert.match(html, /<ul><li>premier<\/li><li><strong>b\)<\/strong> second<\/li><\/ul>/);
  assert.doesNotMatch(html, /\\[a-zA-Z]/);
  assert.match(html, /conclut…/);
});

test("maths is never touched: \\textbf inside $…$ stays maths, bare \\begin{cases} becomes display maths", () => {
  assert.match(markdown("Donc $\\textbf{x} = 2$.", null), /<code>\$\\textbf\{x\} = 2\$<\/code>/);
  assert.match(markdown("Système : \\begin{cases} x > 2 \\\\ x < 5 \\end{cases}", null), /<code>\$\$\\begin\{cases\} x &gt; 2 \\\\ x &lt; 5 \\end\{cases\}\$\$<\/code>/);
  assert.equal(latexText("Rien à changer ici, 3 < 4."), "Rien à changer ici, 3 < 4.");
  // a whole LaTeX list wrapped in $$…$$ is text (KaTeX can't draw \item), its inner maths stays maths
  const h = markdown("$$\\begin{enumerate}\\item On a $x>2$ \\item \\textbf{fin}\\end{enumerate}$$", null);
  assert.match(h, /<ol start="1"><li>On a <code>\$x&gt;2\$<\/code><\/li><li><strong>fin<\/strong><\/li><\/ol>/);
});

test("prompts keep v0.6.0's maths line: telling the 0.5B about Markdown lists made it write MORE LaTeX lists (real runs)", () => {
  // 60 real Qwen2.5-0.5B answers each (llama.cpp, seeds 0–19): v0.6.0 prompt 0/60 LaTeX lists, a "formulas only in $…$,
  // lists and bold in Markdown" line 5/60. So the prompt is unchanged and the renderer handles LaTeX lists instead.
  for (const lang of ["fr", "de", "en"]) {
    const sys = explainMessages({ kind: "free", question: "x", lang })[0].content;
    assert.doesNotMatch(sys, /Markdown/);
    assert.match(sys, /LaTeX: \$x\^2\$|LaTeX : \$x\^2\$/);
    assert.doesNotMatch(buildMessages("Résous 2x+1>3", [], "steps", [], { lang })[0].content, /Markdown/);
  }
});

test("t167: on an iPhone the 1.5B loads with a 2k context + 256 prefill (smaller KV cache and prefill buffers); the 0.5B and computers keep 4k", () => {
  setLite(false);
  const big = iphoneBigOpts();
  assert.ok(big.context_window_size < CHAT_OPTS.context_window_size, "shorter context = smaller KV cache");
  assert.deepEqual(big, BIG_IPHONE_OPTS);
  const better = modelId("better", false), small = modelId("small", false), ipad = modelId("ipad4b", true);
  setPhone(true);
  assert.deepEqual(chatOpts(better), BIG_IPHONE_OPTS);
  assert.deepEqual(chatOpts(small), CHAT_OPTS, "the 0.5B is unchanged");
  setPhone(false);
  assert.deepEqual(chatOpts(better), CHAT_OPTS, "computers / iPad keep 4k");
  // models.memoryMB is WebLLM's own figure at 4k (tests/v060.test.mjs) and stays the conservative number the guard uses
  assert.equal(MODELS.better.memoryMB, 1650);
  void ipad;
});

test("t167: prompt + answer always fit in the 2048-token window on an iPhone (real prompt sizes of the 1.5B, Explain mode)", async () => {
  const { fitPrompt, promptTokens } = await import("../js/budget.js");
  const { answerBudget, promptBudget } = await import("../js/llm.js");
  const id = modelId("better", false);
  setPhone(true);
  for (const prompt of [200, 650, 823, 900, 5000]) {
    const m = fitPrompt([{ role: "system", content: "x".repeat(Math.floor(prompt * 2.2)) }, { role: "user", content: "Q ?" }], promptBudget(id));
    const pt = promptTokens(m);
    for (const want of [1000, 1200, 1400, 1600]) assert.ok(pt + answerBudget(want, pt, id) + 64 <= 2048, `prompt ${pt} + answer(${want}) = ${answerBudget(want, pt, id)}`);
  }
  setPhone(false);
});

test("a LaTeX-list answer counts as a real step-by-step explanation (no pointless 'thinking again')", async () => {
  const { explainOk } = await import("../js/prompts.js");
  assert.equal(explainOk("Pour résoudre ce système, voici la méthode complète expliquée pas à pas avec le pourquoi de chaque étape pour que tu comprennes bien.\n" + LATEX).ok, true);
});
