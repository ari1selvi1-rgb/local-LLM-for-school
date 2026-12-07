// v0.5: sanity filter for the small AI's text.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkAi } from "../js/aicheck.js";
import { byId } from "../js/knowledge.js";

const card = byId("ph-poids-masse");
const Q = "Et comment on calcule le poids de la terre?";
const ARI_NONSENSE = "La gravité se décompose en deux parties : la force verticale et l'inertie (force horizontale). Le poids total de la Terre est donc égal à la force verticale du sol au centre de la Terre et à la force horizontale due à l'inertie.";

test("the nonsense ARI saw under the verified card is dropped (invented concepts)", () => {
  const r = checkAi(ARI_NONSENSE, { question: Q, card, kind: "card" });
  assert.equal(r.ok, false); assert.equal(r.reason, "concepts");
});
test("“POURQUOI ?” and other 1-3 word replies are dropped", () => {
  for (const t of ["POURQUOI ?", "Pourquoi", "Oui.", "Je ne sais pas", "", "  ", "Quoi ?"]) assert.equal(checkAi(t, { question: Q, kind: "free" }).ok, false, t);
  assert.equal(checkAi("POURQUOI ?", { question: Q, kind: "card", card }).ok, false);
});
test("a reply made only of questions is dropped", () => {
  assert.equal(checkAi("Que veux-tu savoir exactement ? Peux-tu préciser ta question ?", { question: Q, kind: "free" }).reason, "question");
});
test("a reply that just repeats the question is dropped", () => {
  assert.equal(checkAi("Comment on calcule le poids de la Terre.", { question: Q, kind: "free", minWords: 3 }).reason, "echo");
});
test("good explanations pass (card kind), FR and EN", () => {
  assert.ok(checkAi("Le poids est la force avec laquelle un astre attire un objet. On le calcule avec P = m·g : pour 60 kg sur Terre, avec g = 9,81 N/kg, on trouve environ 589 N. La masse, elle, reste la même partout.", { question: Q, card, kind: "card" }).ok);
  assert.ok(checkAi("Weight is the pull of a planet on an object. You compute it with W = m·g: for 60 kg on Earth, with g = 9.81 N/kg, you get about 589 N, while the mass stays the same everywhere.", { question: "how do I compute weight?", card, kind: "card" }).ok);
  assert.ok(checkAi("Le poids d'un objet se calcule en multipliant sa masse par g. Sur la Lune, g est plus petit (environ 1,6 N/kg), donc le même objet de 60 kg pèse seulement 97 N, alors que sa masse ne change pas.", { question: Q, card, kind: "card" }).ok);
});
test("a contradicted value (g = 10 where the card says 9,81) is dropped", () => {
  const r = checkAi("On calcule le poids avec P = m·g où g = 10 N/kg, donc un objet de 60 kg a un poids de 600 N sur la Terre, ce qui est très simple.", { question: Q, card, kind: "card" });
  assert.equal(r.ok, false); assert.equal(r.reason, "contradiction");
});
test("an invented number is dropped, a derived one (60 × 9,81) is accepted", () => {
  const bad = checkAi("Le poids vaut m·g, et sur la Terre un objet de 60 kg pèse exactement 7342 N d'après les mesures faites hier.", { question: Q, card, kind: "card" });
  assert.equal(bad.ok, false); assert.equal(bad.reason, "numbers");
  assert.ok(checkAi("Pour un objet de 60 kg, le poids vaut P = m·g = 60 × 9,81 ≈ 588,6 N sur la Terre, alors que sur la Lune on trouve environ 97 N pour la même masse.", { question: Q, card, kind: "card" }).ok);
});
test("math explanations: short / question / echo are dropped, normal ones pass", () => {
  assert.equal(checkAi("Pourquoi ?", { question: "(5-3)^2", kind: "math" }).ok, false);
  assert.ok(checkAi("L'identité remarquable évite de calculer la parenthèse d'abord : on élève chaque terme au carré et on ajoute le double produit, avec le bon signe.", { question: "(5-3)^2", kind: "math" }).ok);
});
test("free answers: 4+ words and a statement pass", () => {
  assert.ok(checkAi("La mitose produit deux cellules filles identiques à la cellule mère.", { question: "mitose ?", kind: "free" }).ok);
  assert.equal(checkAi("Je ne sais pas.", { question: "mitose ?", kind: "free" }).ok, false);
});
