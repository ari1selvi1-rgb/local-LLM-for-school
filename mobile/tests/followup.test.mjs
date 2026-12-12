// v0.5: short / pronoun follow-ups ("Du coup elle est égale à quoi ?", "so what is it equal to?") stay on the previous card.
import { test } from "node:test";
import assert from "node:assert/strict";
import { findCard, focusedPart, byId, isFollowUp, isAnaphoric } from "../js/knowledge.js";

// [first question, expected card, follow-ups that must stay on it]
const SEQ = [
  ["Comment fonctionne la mitose ?", "bi-mitose", ["Et combien ça dure ?", "Du coup elle sert à quoi ?", "et donc ça donne quoi à la fin ?", "So what does it produce?", "And what is it for?"]],
  ["Explique la loi d'Ohm", "ph-electricite", ["Du coup elle est égale à quoi ?", "Et l'unité c'est quoi ?", "donc U vaut combien ?", "What is it equal to?", "and the unit?"]],
  ["Comment calcule-t-on la vitesse en MRU ?", "ph-mru", ["Du coup elle vaut combien ?", "Et la formule ?", "donc c'est égal à quoi", "so what is it equal to?", "what's the formula then?"]],
  ["Comment calculer la masse volumique ?", "ph-masse-volumique", ["Et l'eau elle vaut combien ?", "du coup c'est égal à quoi ?", "and for water?", "so how much is it?"]],
  ["What is the passive voice in English?", "an-passive", ["and how do I form it?", "so what is it for?", "and an example?", "du coup on fait comment ?"]],
  ["Explique la Réforme protestante à Genève", "hi-reforme-geneve", ["Et en quelle année ?", "du coup c'était qui ?", "and when did it happen?", "so who led it?"]],
  ["Comment fonctionne la photosynthèse ?", "bi-photosynthese", ["Du coup elle donne quoi ?", "and what does it produce?", "et ça sert à quoi ?"]],
  ["Qu'est-ce que le théorème de Pythagore ?", "ma-pythagore", ["Du coup c'est égal à quoi ?", "et la formule ?", "donc ça sert à quoi ?", "so what is it equal to?"]],
  ["Comment fonctionne un prêt à intérêts composés ?", "m1-interets-composes", ["et la formule ?", "du coup ça vaut combien après 5 ans ?", "so what's the formula?"]],
  ["Explique le passé composé", "fr-passe-compose", ["Et avec être ?", "du coup on accorde quand ?", "and when do we agree?"]],
  ["Explique le théorème de Thalès", "ma-thales", ["et la formule ?", "du coup c'est égal à quoi ?"]],
  ["Qu'est-ce que le PIB ?", "ec-macroeconomie", ["Du coup il se calcule comment ?", "and how is it computed?", "et c'est égal à quoi ?"]],
  ["Et comment on calcule le poids de la terre?", null, []], // handled by the physics engine, no card needed
];
for (const [q, id, fus] of SEQ) {
  if (!id) continue;
  test(`follow-ups stay on ${id}`, () => {
    assert.equal(findCard(q)?.card.id, id, q);
    for (const f of fus) {
      const r = findCard(f, { prev: id });
      assert.equal(r?.card.id, id, `“${f}” should stay on ${id}, got ${r?.card.id}`);
      assert.ok(r.followUp, f);
    }
  });
}

test("ARI's follow-up 'Du coup elle est égal à quoi?' after the weight card shows the P = m·g part", () => {
  const q1 = "Et comment on calcule le poids de la terre?";
  const card = byId("ph-poids-masse");
  const r = findCard("Du coup elle est égal à quoi?", { prev: card.id });
  assert.equal(r?.card.id, card.id);
  const part = focusedPart(card, "Du coup elle est égal à quoi?", "fr", q1);
  assert.match(part, /P = m·g/);
  assert.match(part, /9,81/);
  const en = focusedPart(card, "so what is it equal to?", "en", "how do you calculate weight");
  assert.match(en, /W = m·g/);
});

test("focused part: Ohm's law, Reformation date, compound interest formula", () => {
  assert.match(focusedPart(byId("ph-electricite"), "Du coup elle est égale à quoi ?", "fr", "Explique la loi d'Ohm"), /U = R·I/);
  assert.match(focusedPart(byId("hi-reforme-geneve"), "Et en quelle année ?", "fr", "Explique la Réforme protestante à Genève"), /1536/);
  assert.match(focusedPart(byId("ph-masse-volumique"), "du coup c'est égal à quoi ?", "fr", "Comment calculer la masse volumique ?"), /ρ = m \/ V/);
});

test("a follow-up with a new topic word still switches card", () => {
  assert.equal(findCard("et la méiose ?", { prev: "bi-mitose" })?.card.id, "bi-meiose");
  assert.equal(findCard("Et la loi d'Ohm alors ?", { prev: "ph-poids-masse" })?.card.id, "ph-electricite");
});

test("pronoun / connector detection", () => {
  for (const q of ["Du coup elle est égal à quoi?", "donc ça fait combien ?", "so what is it equal to?", "and why?", "Et pour la Lune ?", "alors il vaut combien"]) assert.ok(isFollowUp(q), q);
  for (const q of ["Comment fonctionne la mitose ?", "Explique le passé composé", "Qu'est-ce que le PIB ?"]) assert.ok(!isAnaphoric(q), q);
});

test("a fresh pronoun-free question with no previous card is not forced onto a card", () => {
  assert.equal(findCard("Du coup elle est égal à quoi?"), null);
});

test("pointsBack: pronoun follow-ups point back, questions that name their topic again do not", async () => {
  const { pointsBack } = await import("../js/knowledge.js");
  for (const q of ["Du coup elle est égal à quoi?", "And what is it equal to?", "Et ça sert à quoi ?", "Du coup ?", "Und was ist es gleich?"]) assert.ok(pointsBack(q), q);
  for (const q of ["Mais quelle temps on utilise pour un récit?", "Explique la photosynthèse", "Quelle est la capitale de la France ?"]) assert.ok(!pointsBack(q), q);
});
