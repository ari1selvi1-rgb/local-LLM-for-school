// v0.5.3 hotfix: systems of inequalities (card + solver), card routing near-misses, a less strict "concepts" check,
// and ARI's rule "Don't suppress the AI's answer anymore" (always shown with a label; doubts = amber note).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findCard, byId, foreignTerms } from "../js/knowledge.js";
import { solveInequalitySystem } from "../js/ineqsys.js";
import { solveMath, renderSolution } from "../js/mathengine.js";
import { checkAi } from "../js/aicheck.js";

const id = (q, lang = "fr") => findCard(q, { lang })?.card.id;

test("the systems-of-inequalities card exists in FR, EN and DE with 2 examples (one empty) and 2-variable regions", () => {
  const c = byId("ma-systemes-inequations");
  assert.ok(c);
  for (const k of ["fr", "en", "de"]) assert.ok(c[k] && c[k].length > 40, k);
  const all = JSON.stringify(c);
  assert.match(all, /intersection/i);
  assert.match(all, /∅|varnothing/);
  assert.match(all, /demi-plan|half-plane|Halbebene/i);
});

test("card routing: system/several inequalities vs a single one, and the other near-misses", () => {
  assert.equal(id("How to calculate a system of inequations", "en"), "ma-systemes-inequations");
  assert.equal(id("Comment résoudre un système d'inéquations ?"), "ma-systemes-inequations");
  assert.equal(id("plusieurs inéquations en même temps"), "ma-systemes-inequations");
  assert.equal(id("Wie löst man ein Ungleichungssystem?", "de"), "ma-systemes-inequations");
  assert.equal(id("How do you solve an inequality?", "en"), "ma-inequations");
  assert.equal(id("Comment résoudre une inéquation ?"), "ma-inequations");
  assert.equal(id("système d'équations"), "ma-systemes");
  assert.equal(id("équation du second degré"), "ma-equation2");
  assert.notEqual(id("le système nerveux"), "ma-systemes-inequations");
});

test("solver: systems with steps, intersection and an empty set; single inequalities and non-linear are not taken", () => {
  const cases = [
    ["{2x-1>3; x+4≤9}", "fr", "S = ]2 ; 5]"],
    ["résous 2x-1>3 et x+4<=9", "fr", "S = ]2 ; 5]"],
    ["résous le système 2(x-1) < x+3 ; -3x <= 6", "fr", "S = [-2 ; 5["],
    ["1 < 2x+3 <= 7", "fr", "S = ]-1 ; 2]"],
    ["Löse 3x-6>=0 und -x+7>0", "de", "S = [2 ; 7["],
  ];
  for (const [q, lang, want] of cases) assert.equal(solveInequalitySystem(q, lang)?.finalTex, want, q);
  const e = solveInequalitySystem("solve x+1<0 and 3x>=6", "en");
  assert.ok(e.empty);
  assert.match(e.finalTex, /varnothing/);
  for (const q of ["2x+1>5", "How to calculate a system of inequations", "résous x^2 > 4 et x < 5"]) assert.equal(solveInequalitySystem(q, "fr"), null, q);
});

test("solveMath routes a system to the solver: verified by the app, sign flip explained", () => {
  const r = solveMath("résous le système 2(x-1) < x+3 ; -3x <= 6", { lang: "fr" });
  assert.equal(r.kind, "ineqsys");
  const html = renderSolution(r, "fr");
  assert.match(html, /vérifié par l'app/);
  assert.match(html, /intersection/i);
  assert.match(html, /négatif.*sens chang/);
});

test("ordinary words never count as other concepts (region, solving, either, whether, infinity)", () => {
  const card = byId("ma-systemes-inequations");
  const t = "To solve the system, find the region where both hold. Solving each inequality, either x > 2 or not, whether the interval goes to infinity, then take the common part on the number line.";
  assert.equal(foreignTerms(t, card).length, 0);
  assert.equal(checkAi(t, { question: "How to calculate a system of inequations", card, kind: "card" }).ok, true);
});

test("never hide: the AI text is always shown with a label; only empty / garbage is not shown (with the reason)", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  assert.match(app, /🤖 IA \(peut se tromper\)/);
  assert.match(app, /⚠️ À vérifier : la réponse de l'IA s'éloigne peut-être de la fiche/);
  assert.match(app, /Le résultat vérifié par l'app est/);
  // every aiUnavailable call is behind the garbage test
  const calls = (app.match(/aiUnavailable\(box, lang, [^)]*\)/g) || []).filter((c) => !/reason, text = /.test(c));
  assert.ok(calls.length >= 3);
  for (const c of calls) assert.match(c, /aiUnavailable\(box, lang, junk/, c);
  assert.doesNotMatch(app, /esc\(t\.hidden\)/);
});

test("real 0.5B answers across 35 questions in all subjects: few “À vérifier” notes, mostly on really wrong answers", async () => {
  const { groundedCheck } = await import("../js/knowledge.js");
  const { outputs } = JSON.parse(readFileSync(new URL("./fixtures/qwen05-many-subjects.json", import.meta.url), "utf8"));
  assert.equal(outputs.length, 70);
  const doubt = (o) => {
    const card = byId(o.id);
    const g = groundedCheck(o.text, card);
    if (!g.ok) return g.reason;
    const c = checkAi(o.text, { question: o.q, card, kind: "card" });
    return c.ok ? "" : c.reason;
  };
  const notes = outputs.filter((o) => doubt(o));
  const concepts = notes.filter((o) => doubt(o) === "concepts");
  assert.ok(notes.length <= 17, `${notes.length}/70 answers get a note`);
  assert.ok(concepts.length <= 8, `${concepts.length}/70 notes for "other concepts"`);
  // ordinary vocabulary is never the reason
  for (const o of outputs) assert.doesNotMatch(foreignTerms(o.text, byId(o.id), o.q).join(" "), /\b(region|solving|either|whether|infinit)/);
});
