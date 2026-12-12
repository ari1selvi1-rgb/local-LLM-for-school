// v0.5 physics calculator: weight, gravitation, mass of planets, g at altitude, density, speed, MRUA, F = ma, follow-ups.
import { test } from "node:test";
import assert from "node:assert/strict";
import { solvePhysics, fmt, quantities } from "../js/physics.js";

const run = (q, o = {}) => solvePhysics(q, { lang: /^(how|what|weight|the |force|mass|a |gravity|and|so)/i.test(q) ? "en" : "fr", ...o });
const near = (a, b, tol = 0.02) => Math.abs(a - b) <= tol * Math.abs(b);

test("number formatting: decimal comma in French, scientific notation", () => {
  assert.equal(fmt(5.97e24, "fr").txt, "5,97·10²⁴");
  assert.equal(fmt(5.97e24, "en").txt, "5.97·10²⁴");
  assert.equal(fmt(9.81, "fr").txt, "9,81");
  assert.equal(fmt(6.67e-11, "fr").txt, "6,67·10⁻¹¹");
  assert.equal(fmt(588.6, "fr").txt, "589");
});

test("units are parsed and converted to SI", () => {
  const q = quantities("200 g, 50 cm3, 90 km/h, 20 min, 5,97·10^24 kg, 6,67e-11 N/kg, 3 m/s²");
  const by = (t) => q.filter((x) => x.type === t).map((x) => x.v);
  assert.ok(near(by("m")[0], 0.2)); assert.ok(near(by("V")[0], 5e-5)); assert.ok(near(by("v")[0], 25)); assert.ok(near(by("t")[0], 1200));
  assert.ok(near(by("m")[1], 5.97e24)); assert.ok(near(by("g")[0], 6.67e-11)); assert.ok(near(by("a")[0], 3));
});

for (const q of ["Et comment on calcule le poids de la terre?", "Quelle est la masse de la Terre ?", "combien pèse la Terre ?", "Calcule le poids de la Terre", "How much does the Earth weigh?", "What is the mass of the Earth?", "masse de la terre en kg", "Das Gewicht der Erde"]) {
  test(`planet mass: “${q}”`, () => {
    const r = run(q);
    assert.ok(r, q); assert.equal(r.intent, "planetMass");
    assert.ok(near(r.value, 5.97e24, 0.01), String(r.value));
    const text = r.steps.join("\n");
    assert.match(text, /5(\{,\}|\.)97\\cdot 10\^\{24\}/);
    assert.match(text, /n'a pas de sens|isn't defined/);
    assert.match(text, /3(\{,\}|\.)54\\cdot 10\^\{22\}/, "Sun's pull on the Earth");
    assert.match(text, /vérifié par l'app|Checked by the app/);
  });
}

test("planet mass for the Moon, Mars, Jupiter, the Sun, and a custom planet from g and R", () => {
  assert.ok(near(run("masse de la Lune").value, 7.34e22, 0.02));
  assert.ok(near(run("Quelle est la masse de Mars ?").value, 6.42e23, 0.03));
  assert.ok(near(run("masse de Jupiter").value, 1.90e27, 0.06));
  assert.ok(near(run("masse du Soleil").value, 1.99e30, 0.02));
  assert.ok(near(run("masse d'une planète avec g = 3,7 N/kg et R = 3390 km").value, 3.7 * 3.39e6 ** 2 / 6.67e-11, 0.001));
});

test("weight of an object: Earth, Moon, Mars, Jupiter; mass from a weight", () => {
  assert.ok(near(run("Calcule le poids d'un objet de 60 kg sur la Terre").value, 588.6, 0.002));
  assert.ok(near(run("poids de 60 kg sur la Lune").value, 97.2, 0.002));
  assert.ok(near(run("Weight of a 70 kg person on Mars").value, 259.7, 0.003));
  assert.ok(near(run("poids d'un astronaute de 80 kg sur Jupiter").value, 1983.2, 0.003));
  assert.ok(near(run("P = mg pour 80 kg").value, 784.8, 0.002));
  assert.ok(near(run("poids d'un objet de 500 g").value, 4.905, 0.002));
  const m = run("quelle masse pour un poids de 589 N sur la Terre ?");
  assert.equal(m.sub, "weight"); assert.ok(near(m.value, 60.04, 0.01));
});

test("universal gravitation F = G m1 m2 / d²", () => {
  assert.ok(near(run("Quelle est la force d'attraction entre la Terre et la Lune ?").value, 1.98e20, 0.02));
  assert.ok(near(run("attraction du Soleil sur la Terre").value, 3.54e22, 0.01));
  assert.ok(near(run("force gravitationnelle entre deux masses de 10 kg à 2 m").value, 6.67e-11 * 100 / 4, 0.001));
  assert.ok(near(run("force de gravitation entre 1000 kg et 2000 kg à 10 m").value, 6.67e-11 * 2e6 / 100, 0.001));
  assert.ok(near(run("attraction de la Terre sur un objet de 60 kg").value, 588, 0.02), "at the surface it equals the weight");
});

test("g at altitude and at the surface of other bodies", () => {
  assert.ok(near(run("Quelle est la gravité à 400 km d'altitude ?").value, 8.69, 0.005));
  assert.ok(near(run("gravité sur Mars").value, 3.73, 0.01));
  assert.ok(near(run("gravity on the Moon").value, 1.62, 0.01));
});

test("density", () => {
  assert.ok(near(run("masse volumique d'un objet de 200 g et 50 cm3").value, 4000, 0.001));
  assert.ok(near(run("densité d'un cube de 2,7 kg de volume 1 L").value, 2700, 0.001));
  assert.ok(near(run("masse d'un objet de masse volumique 2700 kg/m3 et de volume 10 L").value, 27, 0.001));
  assert.match(run("masse volumique de 500 g pour 0,4 L").steps.join(""), /flotte|floats|coule|sinks/);
});

test("speed, distance, time", () => {
  assert.ok(near(run("Une voiture parcourt 150 km en 2 h 30 min, quelle est sa vitesse ?").value, 150000 / 9000, 0.001));
  assert.ok(near(run("distance parcourue à 90 km/h pendant 20 min").value, 30000, 0.001));
  assert.ok(near(run("combien de temps pour parcourir 300 km à 120 km/h ?").value, 9000, 0.001));
  assert.ok(near(run("A train goes 240 km in 1h30. What is its speed?", { lang: "en" }).value, 240000 / 5400, 0.001));
});

test("MRUA, free fall, F = m·a", () => {
  const a = run("Une voiture accélère de 0 à 100 km/h en 8 s. Quelle accélération ?");
  assert.ok(near(a.value, 100 / 3.6 / 8, 0.001));
  const f = run("Une pierre tombe en chute libre pendant 3 s, quelle distance ?");
  assert.match(f.recap, /44,1 m/);
  const h = run("Combien de temps pour tomber en chute libre de 20 m ?");
  assert.ok(near(h.value, 2.02, 0.01));
  assert.ok(near(run("m = 5 kg, a = 2 m/s², quelle force ?").value, 10, 0.001));
  assert.ok(near(run("une force de 50 N sur 20 kg: quelle accélération ?").value, 2.5, 0.001));
  assert.ok(near(run("accélération de 2 m/s² pendant 5 s, v0 = 3 m/s").value, 13, 0.001));
});

test("follow-ups on a physics answer: pronoun, other planet, other mass", () => {
  const w = run("poids d'un objet de 60 kg sur la Terre");
  assert.match(run("elle est égale à quoi ?", { prev: w }).recap, /589 N/);
  assert.match(run("Du coup c'est égal à quoi ?", { prev: w }).recap, /589 N/);
  assert.ok(near(run("et sur la Lune ?", { prev: w }).value, 97.2, 0.002));
  assert.ok(near(run("et pour 80 kg ?", { prev: w }).value, 784.8, 0.002));
  assert.match(solvePhysics("what is it equal to?", { lang: "en", prev: w }).recap, /589 N/);
  const e = run("Et comment on calcule le poids de la terre?");
  const r = run("Du coup elle est égal à quoi?", { prev: e });
  assert.equal(r.sub, "recap"); assert.match(r.recap, /5,97·10²⁴ kg/);
  assert.match(solvePhysics("and what is it equal to?", { lang: "en", prev: e }).recap, /5\.97·10²⁴ kg/);
  assert.equal(run("et sur la Lune ?", { prev: e }).intent, "planetMass");
  assert.equal(run("Du coup elle est égal à quoi?"), null, "no previous physics → no answer");
});

test("not physics: maths, grammar, history, vague questions", () => {
  for (const q of ["x^2-5x+6>0", "Résous 2x+3=11", "Explain Newton's second law", "Explique la Réforme protestante à Genève", "pomme de terre", "Comment calcule-t-on la vitesse en MRU ?",
    "Qu'est-ce que le poids ?", "Quelle est la vitesse de la lumière ?", "Comment calculer la masse volumique ?", "Que vaut 3 m + 2 m ?", "sin(150°)", "Explique la loi d'Ohm", "Passive voice in English"]) {
    assert.equal(solvePhysics(q, { lang: "fr" }), null, q);
  }
});
