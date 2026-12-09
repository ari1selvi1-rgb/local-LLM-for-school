// v0.6.2 hotfix: ARI's iPhone 15 Pro Max (v0.6.1 · f36d31, Dec 9 2026, t170).
// He sent a photo of his handwritten page with "Corrige mon expression écrite" ("Check my work" + Explain mode on).
// The app answered with the IDH lesson card's review and then a muddled AI explanation of that card
// (numbered lists restarting at 1 three times, "0,96" for everything). It never corrected his text.
//  Cause: answerAttachment never used the request or "Check my work": the OCR noise of the blurry handwriting went
//  to findCard (a noise word matches a card), and the AI was asked to explain that card, not to correct anything.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { wantsCorrection, correctionBody, ocrQuality, combinedQuestion, MIN_OCR_CONFIDENCE } from "../js/attach.js";
import { degenerateAnswer, isDegenerate, isLooping, trimLoop, correctionMessages, CORRECT_MARK, explainOk } from "../js/prompts.js";
import { findCard, CARDS, renderCard } from "../js/knowledge.js";
import { checkAi } from "../js/aicheck.js";
import { configureLlm, streamChat, modelId } from "../js/llm.js";

const fx = (f) => readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8");
const MESSY = fx("t170-degenerate-small-model.txt");
const NOISE = [fx("t170-ocr-noise-1.txt"), fx("t170-ocr-noise-2.txt")];

test("t170: the AI answer from ARI's video is detected as muddled (the v0.6.1 checks all passed it)", () => {
  assert.equal(isLooping(MESSY), false, "not a loop: v0.6.1's loop check really missed it");
  assert.equal(trimLoop(MESSY).looped, false);
  assert.equal(checkAi(MESSY, { question: "Corrige mon expression écrite", kind: "free" }).ok, true, "checkAi passed it too");
  const d = degenerateAnswer(MESSY);
  assert.equal(d.degenerate, true);
  assert.match(d.reason, /0,96/);
  // as the model really writes it (bold labels), and with the restarting lists alone (different numbers)
  assert.ok(isDegenerate(MESSY.replace(/^(\d\. )([^:]+) :/gm, "$1**$2** :")));
  let i = 0;
  const varied = MESSY.replace(/0,96/g, () => `0,${50 + i++}`);
  assert.equal(degenerateAnswer(varied).degenerate, true);
  assert.match(degenerateAnswer(varied).reason, /restarts 3 times/);
});

test("t170: the same number for 4+ different things is muddled; numbered lists that don't restart are not", () => {
  assert.ok(isDegenerate("- PIB : 12\n- IDH : 12\n- Santé : 12\n- Éducation : 12"));
  assert.ok(!isDegenerate("- PIB : 12\n- IDH : 0,8\n- Santé : 80 ans\n- Éducation : 12"));
  assert.ok(!isDegenerate("1. Un\n2. Deux\n3. Trois\n4. Quatre\n5. Cinq\n6. Six"));
});

test("good answers are NOT muddled: every lesson card, real 0.5B answers, v0.6.1 fixtures, step-by-step answers", () => {
  let n = 0;
  for (const c of CARDS) for (const lang of ["fr", "en"]) for (const s of [-1, ...(c.more || []).map((_, k) => k), "review"]) {
    let t; try { t = renderCard(c, lang, s, null); } catch { continue; }
    n++;
    assert.equal(isDegenerate(t), false, `${c.id} ${lang} ${s}`);
  }
  assert.ok(n > 500, `${n} card texts`);
  for (const f of ["qwen05-card-explanations.json", "qwen05-many-subjects.json"]) {
    const texts = [];
    const walk = (x) => { if (typeof x === "string") { if (x.length > 80) texts.push(x); } else if (x && typeof x === "object") Object.values(x).forEach(walk); };
    walk(JSON.parse(fx(f)));
    for (const t of texts) assert.equal(isDegenerate(t), false, t.slice(0, 80));
  }
  for (const f of ["t166-latex-list.txt", "t168-loop-small-model.txt"]) assert.equal(isDegenerate(fx(f)), false, f);
  const steps = "1. **Ce qu'on cherche** : x.\n2. **Ce qu'on sait** : 3x + 5 = 20.\n3. **Étapes** :\n1. On enlève 5 des deux côtés, pour isoler 3x : 3x = 15.\n2. On divise par 3, parce que 3x veut dire 3 fois x : x = 5.\n4. **Vérification** : 3 · 5 + 5 = 20.\n5. **Réponse** : x = 5";
  assert.equal(isDegenerate(steps), false);
  const corr = "**Les fautes** :\n- « a la plage » → « à la plage » : préposition.\n- « mes ami » → « mes amis » : pluriel.\n\n**Le texte corrigé** :\nHier, je suis allé à la plage avec mes amis.\n\n**Un conseil** : relis les pluriels.";
  assert.equal(isDegenerate(corr), false);
});

test("t170: correction requests are recognised (fr, de, en), other questions are not", () => {
  for (const q of ["Corrige mon expression écrite", "corrige mon texte", "Corrige-moi", "vérifie mon travail", "Peux-tu corriger ma rédaction ?", "trouve les fautes",
    "Check my work", "Can you correct my essay?", "proofread this", "Fix the mistakes in my text",
    "Korrigiere meinen Text", "Kannst du meinen Aufsatz überprüfen?", "Kannst du meine Hausaufgaben korrigieren"]) assert.equal(wantsCorrection(q), true, q);
  for (const q of ["Donne-moi le corrigé de l'exercice", "comment corriger une erreur de calcul", "C'est quoi l'IDH ?", "Résous 2x+3=11", "Explique le passé simple",
    "what is the dative", "Was ist der Dativ?", "Vérifie que x = 4", "Je reprends la fiche autrement", ""]) assert.equal(wantsCorrection(q), false, q);
});

test("t170: the student's own text is separated from the request", () => {
  assert.equal(correctionBody("Corrige mon texte : Hier je suis allé a la plage avec mes ami."), "Hier je suis allé a la plage avec mes ami.");
  assert.equal(correctionBody("Corrige mon texte.\nHier je suis allé a la plage."), "Hier je suis allé a la plage.");
  assert.equal(correctionBody("Korrigiere meinen Text: Gestern ich bin ins Kino gegangen."), "Gestern ich bin ins Kino gegangen.");
  assert.equal(correctionBody("Corrige mon expression écrite"), "");
});

test("t170: why a card came up — OCR noise of handwriting matches a lesson card by one noise word", () => {
  // documents the cause: before v0.6.2 this text went straight to findCard
  const q = combinedQuestion("Corrige mon expression écrite", NOISE[0]);
  assert.ok(findCard(q), "a noise word ('res', 'ten'…) picks some card");
  assert.equal(findCard("Corrige mon expression écrite"), null, "the request alone matches no card");
});

test("t170: unreadable OCR (blurry handwriting) is recognised; real text, short sentences and maths are not", () => {
  for (const n of NOISE) { const q = ocrQuality(n); assert.equal(q.ok, false, JSON.stringify(q)); }
  assert.equal(ocrQuality("| | 'J F TEN) - | | 4\n| LARRY | ç").ok, false);
  assert.equal(ocrQuality("").ok, false);
  for (const t of ["Hier, je suis allé a la plage avec mes ami. Il faisait très beau et nous avons mangé des glace.",
    "Je suis allé a la plage hier avec mes amis.", "Il fait beau.",
    "Gestern bin ich mit meinen Freunden ins Kino gegangen. Der Film war sehr spannend.",
    "Yesterday I go to the park with my friend and we play football.",
    "Exercice 3 : Résous l'équation 2x + 3 = 11 puis vérifie ta réponse.",
    "Dans ce texte, l'auteur décrit une vilIe pendant la nuit. Les rues sont vides et Ia lumière éclaire les façades."]) assert.equal(ocrQuality(t).ok, true, t);
  // the OCR's own confidence: ARI's page read at 48, a synthetic blurry cursive page at 40, clear pages at 85-95
  const wordy = "ten rentrée wows wes cé dos be foret prev cup fos ares boy cms que ze nt nl clé des fut fre arms coute canis be wind ost evevn";
  assert.equal(ocrQuality(wordy, { confidence: 40 }).ok, false);
  assert.equal(ocrQuality(wordy, { confidence: 40 }).reason, "low-confidence");
  assert.equal(ocrQuality("Hier, je suis allé a la plage avec mes ami.", { confidence: 95 }).ok, true);
  assert.ok(MIN_OCR_CONFIDENCE > 48 && MIN_OCR_CONFIDENCE < 85);
});

test("t170: the AI gets the text read + the correction instruction, not a lesson card", () => {
  const read = "Hier, je suis allé a la plage avec mes ami.";
  const m = correctionMessages({ text: read, instruction: "Corrige mon expression écrite", lang: "fr", fromPhoto: true });
  assert.equal(m.length, 2);
  assert.ok(m[0].content.includes(CORRECT_MARK.fr) && /lu sur une photo/.test(m[0].content) && /corriger le texte que l'élève t'envoie/.test(m[0].content));
  assert.doesNotMatch(m[0].content, /FICHE DE COURS|EXPLICATION DÉTAILLÉE|LaTeX/);
  assert.equal(m[1].content, `Corrige mon expression écrite :\n\n${read}`, "the student's request and the text read, in the user message");
  // the plan has short headings only (the 0.5B copied long heading descriptions word for word)
  assert.doesNotMatch(m[0].content, /avec un tiret|au maximum/);
  const de = correctionMessages({ text: "Gestern ich bin ins Kino gegangen.", lang: "de" });
  assert.ok(de[0].content.includes(CORRECT_MARK.de) && !/Foto/.test(de[0].content));
  assert.equal(de[1].content, "Korrigiere meinen Text :\n\nGestern ich bin ins Kino gegangen.");
  const en = correctionMessages({ text: "I goed home.", instruction: "Check my work!", lang: "en", fromPhoto: true });
  assert.ok(en[0].content.includes(CORRECT_MARK.en) && /read from a photo/.test(en[0].content) && en[1].content === "Check my work :\n\nI goed home.");
  assert.ok(correctionMessages({ text: "x".repeat(5000), lang: "fr" })[1].content.length < 1600, "a long text is cut");
});

test("test AI: answers a correction request with a correction, and reproduces ARI's muddled answer on demand", async () => {
  configureLlm({ reset: true, mock: true, instant: true, downloaded: new Set() });
  const id = modelId("small", true);
  const msgs = correctionMessages({ text: "Hier, je suis allé a la plage avec mes ami.", instruction: "Corrige mon texte", lang: "fr", fromPhoto: true });
  const a = await streamChat(msgs, () => {}, { id });
  assert.match(a, /Les fautes/);
  assert.equal(isDegenerate(a), false);
  configureLlm({ messyNext: 1 });
  const b = await streamChat(msgs, () => {}, { id });
  assert.equal(isDegenerate(b), true);
  assert.equal(explainOk(b).ok, true, "explainOk alone would have accepted it");
  configureLlm({ messyNext: 0 });
});
