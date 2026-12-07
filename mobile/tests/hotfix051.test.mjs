// v0.5.1 hotfix: "Comment factoriser avec une identité remarquable ?" was a dead end on ARI's iPhone
// (the card said "J'ai déjà montré tout…" and the AI explanation was hidden). Now: a real method, a factoriser
// with every step, and a new worked example instead of a dead end.
import test from "node:test";
import assert from "node:assert/strict";
import { findCard, asksHow, bestHowSection, renderCard, byId, CARDS, howSections } from "../js/knowledge.js";
import { solveMath, renderSolution } from "../js/mathengine.js";
import { solvePhysics } from "../js/physics.js";
import { METHODS } from "../js/pack/methods.js";

const ARI_Q = "Comment factoriser avec une identité remarquable?";

test("ARI's question finds the identities card and asks for the method", () => {
  const hit = findCard(ARI_Q);
  assert.equal(hit?.card.id, "ma-identites");
  assert.ok(asksHow(ARI_Q));
  const i = bestHowSection(hit.card, ARI_Q);
  assert.ok(i >= 0);
  const md = renderCard(hit.card, "fr", i);
  for (const needle of ["à l'envers", "Trouver $a$ et $b$", "terme du milieu", "redéveloppant", "x^2 + 6x + 9", "4x^2 - 12x + 9", "4x^2 - 9", "25 - x^2", "Erreurs fréquentes", "Méthode pas à pas"]) assert.ok(md.includes(needle), needle);
  assert.ok(!/déjà montré/.test(md));
});

test("'comment développer' picks the expanding method, 'factoriser' the factorising one", () => {
  const c = byId("ma-identites");
  assert.match(renderCard(c, "fr", bestHowSection(c, "comment développer (a+b)^2 ?")), /développer avec une identité/);
  assert.match(renderCard(c, "fr", bestHowSection(c, "comment on factorise ?")), /factoriser avec une identité/);
});

test("no card ever answers with the old dead end", () => {
  for (const c of CARDS) for (const lang of ["fr", "en"]) {
    const md = renderCard(c, lang, "done") + renderCard(c, lang, "review");
    assert.ok(!/déjà montré tout|already shown everything/.test(md), c.id);
    assert.ok(md.length > 60, c.id);
  }
});

test("factoriser shows how to recognise each identity in reverse, and checks by expanding", () => {
  const cases = [
    ["factorise x^2+6x+9", "(x + 3)^2", /deux carrés/, /terme du milieu/],
    ["factoriser 4x²−12x+9", "(2x - 3)^2", /2x/, /signe -/],
    ["Factorise 9x^2-16", "(3x - 4)(3x + 4)", /différence de deux carrés/, /3x/],
    ["factorise 4x^2-9", "(2x - 3)(2x + 3)", /différence de deux carrés/, /2x/],
    ["factorise 25-x^2", "(5 - x)(5 + x)", /différence de deux carrés/, /a = 5/],
  ];
  for (const [q, res, r1, r2] of cases) {
    const m = solveMath(q, { lang: "fr" });
    assert.equal(m.kind, "factor", q);
    assert.equal(m.resultTex, res, q);
    const md = renderSolution(m, "fr");
    assert.match(md, r1, q); assert.match(md, r2, q);
    assert.match(md, /Vérification en redéveloppant/, q);
  }
  assert.match(renderSolution(solveMath("factorise x^2+6x+9", { lang: "en" }), "en"), /Check by expanding again/);
});

test("every method belongs to a real card, and every practice example is solved by the app's engines", () => {
  for (const [id, m] of Object.entries(METHODS)) {
    const card = byId(id);
    assert.ok(card, id);
    assert.ok(howSections(card).length >= 1, id);
    for (const q of m.practice || []) {
      const ok = (() => { try { const r = solveMath(q, { lang: "fr" }); if (r && r.kind !== "error") return true; } catch { /* */ } return !!solvePhysics(q, { lang: "fr" }); })();
      assert.ok(ok, `${id}: ${q}`);
    }
  }
  assert.ok(Object.keys(METHODS).filter((k) => k.startsWith("ma-")).length >= 8);
  assert.ok(Object.keys(METHODS).filter((k) => k.startsWith("ph-")).length >= 5);
});

test("the worked examples in the identities method are right (checked by the engine)", () => {
  const want = { "x^2+6x+9": "(x + 3)^2", "4x^2-12x+9": "(2x - 3)^2", "4x^2-9": "(2x - 3)(2x + 3)", "25-x^2": "(5 - x)(5 + x)" };
  for (const [e, r] of Object.entries(want)) assert.equal(solveMath(`factorise ${e}`, { lang: "fr" }).resultTex, r);
});
