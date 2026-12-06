// The app's own calculator: it must always be right, and write school-style steps.
import { test } from "node:test";
import assert from "node:assert/strict";
import { solveMath, renderSolution, factsFor, contradicts, findExpressions, parse, toPoly, R } from "../js/mathengine.js";

const plain = (s) => String(s).replace(/[{}\s]/g, "");
const solve = (q, o = {}) => solveMath(q, { lang: "fr", ...o });

test("ARI's question: (5-3)^2 with the identités remarquables -> 25 - 30 + 9 = 4", () => {
  const r = solve("Du coup si j'ai (5-3)^2 c'est égale à quoi en utilisant les identités remarquables?");
  assert.ok(r);
  assert.equal(r.kind, "identity");
  assert.equal(r.resultTex, "4");
  const md = renderSolution(r, "fr");
  assert.match(md, /\(a-b\)\^2 = a\^2 - 2ab \+ b\^2/, "uses (a-b)², not (a+b)²");
  assert.match(md, /a = 5\$ et \$b = 3/);
  assert.match(plain(md), /5\^2-2\\cdot5\\cdot3\+3\^2/);
  assert.match(plain(md), /=25-30\+9/);
  assert.match(plain(md), /\(5-3\)\^2=4/);
  assert.match(md, /Vérification/);
  assert.match(plain(factsFor(r)), /25-30\+9=4/);
});

test("follow-up: 'my teacher says it's 25-30+9' -> 4, the same as (5-3)^2", () => {
  const first = solve("(5-3)^2");
  const r = solve("J'ai demandé à mon prof de math et il m'a dit que c'était égal à 25-30+9", { prev: { inputTex: first.inputTex, value: first.value } });
  assert.equal(r.resultTex, "4");
  assert.ok(r.comparedWith?.same);
  assert.match(renderSolution(r, "fr"), /même résultat/);
  const other = solve("et 25-30-9 alors, c'est égal ?", { prev: { inputTex: first.inputTex, value: first.value } });
  assert.equal(other.resultTex, "-14");
  assert.equal(other.comparedWith.same, false);
});

test("(x+3)^2 and (2x-1)^2 are expanded with the right identity", () => {
  const a = solve("Développe (x+3)^2");
  assert.equal(plain(a.resultTex), "x^2+6x+9");
  assert.match(renderSolution(a, "fr"), /\(a\+b\)\^2 = a\^2 \+ 2ab \+ b\^2/);
  const b = solve("développe (2x-1)²");
  assert.equal(plain(b.resultTex), "4x^2-4x+1");
  assert.match(plain(renderSolution(b, "fr")), /\(2x\)\^2-2\\cdot\(2x\)\\cdot1\+1\^2/, "a = 2x is squared as (2x)^2");
  assert.equal(plain(solve("(x-3)^2").resultTex), "x^2-6x+9");
});

test("(a+b)(a-b) = a^2 - b^2, and (2x+5)(2x-5) = 4x^2 - 25", () => {
  const r = solve("(a+b)(a-b) ?");
  assert.equal(r.kind, "identity");
  assert.equal(plain(r.resultTex), "a^2-b^2");
  assert.match(renderSolution(r, "fr"), /\(a\+b\)\(a-b\) = a\^2 - b\^2/);
  assert.equal(plain(solve("(2x+5)(2x-5)").resultTex), "4x^2-25");
});

test("other expansions: double distributivity and a number times a bracket", () => {
  const r = solve("(x+1)(x+2)");
  assert.equal(plain(r.resultTex), "x^2+3x+2");
  assert.match(renderSolution(r, "fr"), /double distributivité/);
  assert.equal(plain(solve("3(x-4)").resultTex), "3x-12");
});

test("simple equations are solved with steps and checked", () => {
  const r = solve("Résous 2x + 3 = 11");
  assert.equal(r.kind, "solve");
  assert.equal(r.solutions.length, 1);
  assert.ok(r.solutions[0].eq(new R(4n)));
  const md = renderSolution(r, "fr");
  assert.match(plain(md), /2x=11-3/);
  assert.match(plain(md), /2x=8/);
  assert.match(md, /Vérification/);
  assert.ok(solve("résous 5x - 2 = 3x + 6").solutions[0].eq(new R(4n)));
  assert.ok(solve("resous 2(x+1) = 3x - 4").solutions[0].eq(new R(6n)));
  assert.ok(solve("3x + 1 = x - 5").solutions[0].eq(new R(-3n)));
  assert.ok(solve("2x = 3").solutions[0].eq(new R(3n, 2n)));
  const q = solve("x^2 - 5x + 6 = 0");
  assert.deepEqual(q.solutions.map((s) => s.toPlain()), ["2", "3"]);
  assert.deepEqual(solve("x^2 + 1 = 0").solutions, []);
  assert.match(plain(solve("x^2 - 2 = 0").resultTex), /x=\\pm\\sqrt2/);
  assert.equal(solve("x + 1 = x + 2").solutions.length, 0);
});

test("factoring: common factor, a^2-b^2, perfect squares, two roots", () => {
  assert.equal(plain(solve("factorise x^2-9").resultTex), "(x-3)(x+3)");
  assert.equal(plain(solve("factorise 4x^2-12x+9").resultTex), "(2x-3)^2");
  assert.equal(plain(solve("factorise 6x^2+9x").resultTex), "3x(2x+3)");
  assert.equal(plain(solve("factorise x^2+5x+6").resultTex), "(x+2)(x+3)");
  assert.equal(plain(solve("a^2+2ab+b^2").resultTex), "(a+b)^2");
});

test("numbers: fractions, decimals with a comma, powers, priorities, division by zero", () => {
  const f = solve("calcule 3/4 + 1/6");
  assert.equal(f.resultTex, "\\frac{11}{12}");
  assert.match(renderSolution(f, "fr"), /même dénominateur \(12\)/);
  assert.equal(solve("2,5 * 4").resultTex, "10");
  assert.equal(solve("2 + 3 * 4").resultTex, "14");
  assert.equal(solve("-3^2").resultTex, "-9", "-3^2 is -(3^2)");
  assert.equal(solve("(-3)^2").resultTex, "9");
  assert.equal(solve("2^-1").resultTex, "\\frac{1}{2}");
  assert.equal(solve("5/0").kind, "error");
  const c = solve("2+2=5");
  assert.equal(c.kind, "check");
  assert.equal(c.correct, false);
  assert.equal(solve("25 - 30 + 9 = 4").correct, true);
});

test("plain sentences are not treated as maths", () => {
  for (const q of ["Quel est le chapitre 3 de la leçon ?", "il y a 3 pommes et x poires", "C'est quoi un COD ?", "Explique la photosynthèse", "Was ist der Dativ?", "J'ai 15 ans", "page 12"]) {
    assert.equal(solve(q), null, q);
  }
  assert.deepEqual(findExpressions("Du coup si j'ai (5-3)^2 c'est égale à quoi ?").map((x) => x.src), ["(5-3)^2"]);
});

test("German and English steps", () => {
  assert.match(renderSolution(solveMath("(5-3)^2", { lang: "de" }), "de"), /binomische Formel/);
  assert.match(renderSolution(solveMath("expand (x+3)^2", { lang: "en" }), "en"), /special product/);
  assert.equal(solveMath("2.5 * 2", { lang: "en" }).resultTex, "5");
});

test("contradiction check: the AI may explain, never change the result", () => {
  const r = solve("(5-3)^2");
  assert.equal(contradicts("On a $(5-3)^2 = 5^2 - 2 \\cdot 5 \\cdot 3 + 3^2 = 25 - 30 + 9 = 4$.", r), false);
  assert.equal(contradicts("Donc $(5-3)^2 = 25 - 30 + 9 = 0$", r), true);
  assert.equal(contradicts("(5 - 3)^{2} = (5+3) \\cdot 5 + 3^{2} = 8 \\cdot 5 + 9 = 40 + 9 = 49", r), true, "the real 0.5B answer");
  assert.equal(contradicts("On élève au carré chaque terme et on ajoute le double produit.", r), false);
  const s = solve("2x + 3 = 11");
  assert.equal(contradicts("Donc x = 5.", s), true);
  assert.equal(contradicts("2x = 8 donc x = 4.", s), false);
  const e = solve("(x+3)^2");
  assert.equal(contradicts("$(x+3)^2 = x^2 + 9$", e), true);
  assert.equal(contradicts("$(x+3)^2 = x^2 + 6x + 9$", e), false);
});

test("parser basics", () => {
  assert.equal(toPoly(parse("2x(x+1)").left).toLatex(), "2x^{2} + 2x");
  assert.equal(toPoly(parse("(a-b)^2").left).toLatex(), "a^{2} - 2ab + b^{2}");
  assert.throws(() => toPoly(parse("1/x").left));
});

// ---------- v0.4.0: M1 niveau avancé solvers ----------
test("inequalities: linear (with sign flip) and quadratic via sign table, FR and EN interval notation", () => {
  const a = solve("Résous 2x+3<11");
  assert.equal(a.kind, "ineq");
  assert.equal(plain(a.finalTex), "S=]-\\infty\\,;4[");
  const b = solve("-3x+1>=7");
  assert.equal(plain(b.resultTex), "x\\leq-2");
  assert.match(renderSolution(b, "fr"), /change de sens|inverse/i, "dividing by a negative flips the sign");
  const c = solve("x^2-5x+6>0");
  assert.equal(plain(c.finalTex), "S=]-\\infty\\,;2[\\cup]3\\,;+\\infty[");
  assert.match(renderSolution(c, "fr"), /signe/i);
  const d = solve("x^2-2x-1>0");
  assert.match(plain(d.finalTex), /1-\\sqrt\{?2\}?/);
  assert.equal(plain(solve("x^2+1<0").finalTex), "S=\\emptyset");
  const e = solveMath("solve 2x+3<11", { lang: "en" });
  assert.match(renderSolution(e, "en"), /S = \(-\\infty, 4\)/);
});

test("systems 2x2 and 3x3 by elimination, with no-solution and infinitely-many cases", () => {
  const a = solve("Résous le système 2x+y=7 et x-y=-1");
  assert.equal(a.kind, "system");
  assert.equal(plain(a.resultTex), "x=2\\quady=3");
  assert.match(renderSolution(a, "fr"), /Vérification|vérif/i);
  const b = solve("x+y+z=6, 2x-y+z=3, x+2y-z=2");
  assert.equal(plain(b.resultTex), "x=1\\quady=2\\quadz=3");
  assert.match(renderSolution(solve("x+y=2 et x+y=3"), "fr"), /aucune solution/);
  assert.match(renderSolution(solve("x+y=2 et 2x+2y=4"), "fr"), /infinité de solutions/);
});

test("absolute-value equations split into two cases", () => {
  const a = solve("|2x-1|=5");
  assert.equal(a.kind, "abs");
  assert.equal(a.finalTex, "S = \\{-2 \\, ; 3\\}");
  assert.equal(plain(solve("|x+2|=-1").finalTex), "S=\\emptyset");
});

test("exact trig values (degrees and radians) and angle conversion", () => {
  assert.equal(plain(solve("sin(150°)").resultTex), "\\frac12");
  assert.equal(plain(solve("cos(2π/3)").resultTex), "-\\frac12");
  assert.equal(plain(solve("tan(5π/4)").resultTex), "1");
  assert.match(plain(solve("cos(-30°)").resultTex), /\\frac\\sqrt3\}?2|\\frac\{\\sqrt3\}2/);
  assert.match(renderSolution(solve("tan 90°"), "fr"), /n'est pas définie/);
  assert.equal(solve("convertis 135° en radians").resultTex, "\\frac{3\\pi}{4}\\ \\text{rad}");
  assert.equal(plain(solve("3π/4 en degrés").resultTex), "135^\\circ");
});

test("factorising ax²+bx+c with a ≠ 1 uses the discriminant and gives integer factors", () => {
  const r = solve("factorise 6x^2+x-2");
  assert.equal(r.kind, "factor");
  assert.equal(plain(r.resultTex), "(2x-1)(3x+2)");
  assert.match(renderSolution(r, "fr"), /Delta/);
});

test("non-maths sentences with maths words are left to the lesson cards", () => {
  for (const q of ["Explique le théorème du sinus", "2 < 3", "Quelle est la différence entre sin et cos ?", "Le cercle trigonométrique"])
    assert.equal(solve(q), null, q);
});
