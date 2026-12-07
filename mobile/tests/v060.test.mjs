// v0.6.0: device tiers, chat attachments, Explain mode, Qwen3 models.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TIERS, DEVICES, deviceById, guessDevice, tierOf, modelsForTier, guardModel, mustUnloadForOcr, migrateSettings } from "../js/devices.js";
import { attachKind, attachError, cleanOcr, stripEnumerator, solveFromText, combinedQuestion, ocrLangsFor, MAX_ATTACH_BYTES } from "../js/attach.js";
import { MODELS, modelId, thinks, isQwen35, thinkingOff, prepareMessages, stripThinking } from "../js/llm.js";
import { explainMessages, explainOk, EXPLAIN_MARK } from "../js/prompts.js";
import { numbersOk } from "../js/aicheck.js";
import { foreignTerms, byId } from "../js/knowledge.js";
import { solveMath } from "../js/mathengine.js";
import { solvePhysics } from "../js/physics.js";

const vendor = readFileSync(new URL("../vendor/web-llm/index.js", import.meta.url), "utf8");

test("every model id the app offers exists in the bundled WebLLM model list (f16 and f32)", () => {
  for (const k of Object.keys(MODELS)) for (const f16 of [true, false]) {
    const id = modelId(k, f16);
    assert.ok(vendor.includes(`"${id}"`) || vendor.includes(`'${id}'`) || vendor.includes(`${id}"`), id);
  }
});

test("memory sizes in the app are not below WebLLM's own vram_required_MB (q4f16)", () => {
  for (const k of Object.keys(MODELS)) {
    const id = modelId(k, true);
    const at = vendor.indexOf(`${id}"`);
    const m = vendor.slice(at, at + 1500).match(/vram_required_MB:\s*([\d.]+)/);
    assert.ok(m, `vram for ${id}`);
    assert.ok(MODELS[k].memoryMB >= Number(m[1]) * 0.98, `${k}: app ${MODELS[k].memoryMB} MB vs WebLLM ${m[1]} MB`);
    if (MODELS[k].memoryMB32) {
      const id32 = modelId(k, false);
      const m32 = vendor.slice(vendor.indexOf(`${id32}"`), vendor.indexOf(`${id32}"`) + 1500).match(/vram_required_MB:\s*([\d.]+)/);
      assert.ok(MODELS[k].memoryMB32 >= Number(m32[1]) * 0.98, `${k} f32: app ${MODELS[k].memoryMB32} vs ${m32[1]}`);
    }
  }
});

test("tiers: 6 GB iPhones get only the small AI, 8–12 GB also 1.5B + experimental, iPad also the 4B", () => {
  assert.deepEqual(TIERS.iphone6.models, ["small"]);
  assert.deepEqual(TIERS.iphone8.models, ["small", "better", "exp"]);
  assert.ok(TIERS.ipad.models.includes("ipad4b") && !TIERS.iphone8.models.includes("ipad4b"));
  assert.ok(TIERS.ipad.models.includes("ipad35") && !TIERS.iphone8.models.includes("ipad35") && TIERS.iphone8.models.includes("exp"));
  assert.ok(TIERS.ipad.capMB - MODELS.ipad35.memoryMB >= 1200, "Qwen3.5-4B leaves at least 1.2 GB of the iPad's ~5 GB");
  for (const t of Object.values(TIERS)) for (const k of t.models) {
    if (t.budgetMB) assert.ok(MODELS[k].memoryMB <= t.budgetMB, `${t.key}/${k} fits the budget`);
  }
  assert.equal(tierOf("iphone15").key, "iphone6");
  assert.equal(tierOf("iphone16").key, "iphone8");
  assert.equal(tierOf("nonsense").key, "unknown");
  assert.equal(tierOf(null, { ios: false }).key, "computer");
  for (const d of DEVICES) assert.ok(TIERS[d.tier], d.id);
});

test("device guess from the screen is only a guess: 393×852 is an iPhone 15 (6 GB) or 15 Pro/16 (8 GB) → ask", () => {
  const g = guessDevice({ width: 393, height: 852 });
  assert.ok(g.candidates.includes("iphone15") && g.candidates.includes("iphone16"));
  assert.equal(g.tier, null);
  assert.equal(guessDevice({ width: 1180, height: 820 }).tier, null); // iPad: M1 or older? ask
  assert.equal(guessDevice({ width: 1400, height: 900, ios: false }).tier, "computer");
});

test("memory guard: a model of another tier is refused; the 1.5B on an 8 GB iPhone is allowed with a warning", () => {
  assert.equal(guardModel(TIERS.iphone6, MODELS.better).ok, false);
  assert.equal(guardModel(TIERS.iphone8, MODELS.ipad4b).ok, false);
  const g = guardModel(TIERS.iphone8, MODELS.better);
  assert.ok(g.ok && g.atLimit);
  assert.ok(guardModel(TIERS.iphone8, MODELS.small).ok && !guardModel(TIERS.iphone8, MODELS.small).atLimit);
  assert.ok(guardModel(TIERS.ipad, MODELS.ipad4b).ok);
  const g35 = guardModel(TIERS.ipad, MODELS.ipad35);
  assert.ok(g35.ok && g35.atLimit, "Qwen3.5-4B on iPad: allowed, with the at-the-limit warning");
  assert.equal(guardModel(TIERS.ipad, MODELS.ipad35, { f16: false }).reason, "f32", "no shader-f16 → the f32 4B builds (4.3–4.7 GB) are refused");
  assert.equal(guardModel(TIERS.ipad, MODELS.ipad4b, { f16: false }).ok, false);
  assert.ok(guardModel(TIERS.computer, MODELS.ipad35, { f16: false }).ok, "a computer has no iOS cap");
  assert.match(modelsForTier(TIERS.iphone8, MODELS).hidden.find((h) => h.key === "ipad35").why, /3\.9 GB/);
  const { shown, hidden } = modelsForTier(TIERS.iphone8, MODELS);
  assert.deepEqual(shown, ["small", "better", "exp"]);
  assert.match(hidden.find((h) => h.key === "ipad4b").why, /iPad/);
});

test("reading a photo while a big AI is loaded: free the AI first on iPhone, not on iPad or a computer", () => {
  assert.equal(mustUnloadForOcr(TIERS.iphone8, MODELS.better), true);
  assert.equal(mustUnloadForOcr(TIERS.iphone8, MODELS.small), false);
  assert.equal(mustUnloadForOcr(TIERS.ipad, MODELS.better), false);
  assert.equal(mustUnloadForOcr(TIERS.computer, MODELS.ipad4b), false);
  assert.equal(mustUnloadForOcr(TIERS.iphone8, null), false);
});

test("settings from 0.5.x are kept (model), unknown ones fall back safely", () => {
  assert.deepEqual(migrateSettings({ modelKey: "better" }, MODELS), { modelKey: "better", deviceId: null });
  assert.deepEqual(migrateSettings({ modelKey: "gone", deviceId: "iphone16" }, MODELS), { modelKey: "small", deviceId: "iphone16" });
  assert.deepEqual(migrateSettings({}, MODELS), { modelKey: "small", deviceId: null });
  assert.ok(deviceById("iphone16"));
});

test("attachments: photos and PDFs only, 25 MB max, clear messages in fr/de/en", () => {
  assert.equal(attachKind("IMG_1.HEIC", ""), "image");
  assert.equal(attachKind("x", "image/jpeg"), "image");
  assert.equal(attachKind("devoir.pdf", ""), "pdf");
  assert.equal(attachKind("notes.docx", "application/vnd.openxmlformats"), null);
  assert.match(attachError({ name: "a.docx", type: "", size: 10 }, "fr"), /PDF/);
  assert.match(attachError({ name: "a.jpg", type: "image/jpeg", size: MAX_ATTACH_BYTES + 1 }, "de"), /25 MB/);
  assert.equal(attachError({ name: "a.jpg", type: "image/jpeg", size: 1000 }, "en"), null);
});

test("OCR text clean-up and exercise numbers", () => {
  assert.equal(cleanOcr("Exercice 2 :\r\n  Résous  3x − 5 = 10 \n ~ \n"), "Exercice 2 :\nRésous 3x - 5 = 10");
  assert.equal(stripEnumerator("Exercice 3 : 2x + 1 = 7"), "2x + 1 = 7");
  assert.equal(stripEnumerator("b) développe (x+3)^2"), "développe (x+3)^2");
  assert.equal(combinedQuestion("Aide-moi", "2x+1=7"), "Aide-moi\n2x+1=7");
  assert.equal(combinedQuestion("", "2x+1=7"), "2x+1=7");
  assert.equal(ocrLangsFor("de"), "deu+eng");
  assert.equal(ocrLangsFor("??"), "fra+eng");
});

test("a photo of an exercise goes to the app's engines first (checked maths/physics, no AI)", () => {
  const m = solveFromText("Exercice 1\nRésous 3x - 5 = 10", { lang: "fr", solveMath, solvePhysics });
  assert.equal(m?.kind, "math");
  assert.match(m.res.resultTex, /x\s*=\s*5/);
  const f = solveFromText("2) factorise 9x^2-16", { lang: "fr", solveMath, solvePhysics });
  assert.equal(f?.kind, "math");
  const p = solveFromText("Calcule le poids d'une masse de 50 kg sur Terre.", { lang: "fr", solveMath, solvePhysics });
  assert.equal(p?.kind, "physics");
  assert.equal(solveFromText("Raconte tes vacances en 10 lignes.", { lang: "fr", solveMath, solvePhysics }), null);
});

test("Qwen3 models: thinking switched off and <think> blocks never shown", () => {
  assert.ok(thinks(modelId("exp")) && thinks(modelId("ipad4b")) && !thinks(modelId("small")));
  const msgs = prepareMessages(modelId("ipad4b"), [{ role: "system", content: "s" }, { role: "user", content: "Explique" }]);
  assert.match(msgs[1].content, /\/no_think$/);
  // Qwen3.5 does not support the /no_think soft switch: thinking is switched off with enable_thinking (WebLLM extra_body)
  assert.ok(isQwen35(modelId("exp")) && isQwen35(modelId("ipad35")) && !isQwen35(modelId("ipad4b")));
  assert.equal(prepareMessages(modelId("ipad35"), [{ role: "user", content: "Explique" }])[0].content, "Explique");
  for (const k of ["exp", "ipad35", "ipad4b"]) assert.deepEqual(thinkingOff(modelId(k)), { extra_body: { enable_thinking: false } });
  assert.deepEqual(thinkingOff(modelId("better")), {});
  assert.equal(prepareMessages(modelId("small"), [{ role: "user", content: "x" }])[0].content, "x");
  assert.equal(stripThinking("<think>hmm</think>\nRéponse"), "Réponse");
  assert.equal(stripThinking("Début <think>pas fini"), "Début ");
});

test("Explain mode prompt: verified calculation + plan; the result must be copied", () => {
  const [sys, user] = explainMessages({ kind: "calc", lang: "fr", question: "Explique", facts: "x = 5", steps: "3x = 15", result: "x = 5" });
  assert.match(sys.content, new RegExp(EXPLAIN_MARK.fr));
  assert.match(sys.content, /CALCUL VÉRIFIÉ/);
  assert.match(sys.content, /x = 5/);
  assert.equal(user.content, "Explique");
  const [cs] = explainMessages({ kind: "card", lang: "en", card: "Relative clauses…" });
  assert.match(cs.content, /LESSON CARD/);
  const [ps] = explainMessages({ kind: "free", lang: "de", problem: "Löse 2x = 8" });
  assert.match(ps.content, /AUFGABE/);
});

test("Explain mode: a one-liner is not an explanation; numbered steps are", () => {
  assert.equal(explainOk("On applique la formule et c'est fini.").ok, false);
  const good = "1. **Ce qu'on cherche** : la valeur de x dans l'équation de départ.\n2. **Ce qu'on sait** : 3x - 5 = 10, donc on va isoler x étape par étape.\n3. **Étapes** :\n   - On ajoute 5 des deux côtés, parce qu'on veut x seul : 3x = 15.\n   - On divise par 3 : x = 5.\n4. **Vérification** : 3·5 - 5 = 10, c'est juste.";
  assert.equal(explainOk(good).ok, true);
});

test("numbers an AI explanation adds must come from the problem or the verified steps", () => {
  const ok = (t, s) => { const r = numbersOk(t, s); return typeof r === "object" ? r.ok : r; };
  assert.equal(ok("3x = 15 donc x = 5", "3x - 5 = 10 ; 3x = 15 ; x = 5"), true);
  assert.equal(ok("3x = 15 donc x = 7, puis 42", "3x - 5 = 10 ; 3x = 15 ; x = 5"), false);
});

test("ordinary explanation words (réponse, résultat, because…) are not 'foreign concepts' that hide an explanation", () => {
  const t = "La réponse : on regarde le résultat de l'exercice, because the rule sounds right; check the whole sentence and the answer.";
  assert.equal(foreignTerms(t, byId("ma-identites")).length, 0);
  assert.ok(foreignTerms("La gravitation et l'inertie expliquent la photosynthèse et la mitose.", byId("ma-identites")).length >= 2);
});

test("the bundled WebLLM really supports switching thinking off (empty <think> block pre-filled)", () => {
  assert.match(vendor, /enable_thinking\) === false/);
  assert.match(vendor, /emptyThinkingBlockStr = "<think>\\n\\n<\/think>\\n\\n"/);
  assert.match(vendor, /enable_thinking: \(_b = request\.extra_body\)/);
});

test("v0.6 explain paths (maths, physics, cards, attachments) never hide the AI: label + amber note, only garbage left out", () => {
  const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const run = app.slice(app.indexOf("async function runExplain("), app.indexOf("function explainMath("));
  assert.match(run, /aiGarbage\(text\)/);
  assert.match(run, /showAi\(box, lang, text, \{ verifiedTex: verified/);
  assert.match(run, /showAi\(box, lang, text, \{ doubt:/);
  assert.doesNotMatch(run, /hiddenText\(/);
  assert.match(app, /verified: math\.finalTex \|\| math\.resultTex/);
});

test("a photo of a system of inequalities written on two lines is solved together (intersection), not line by line", async () => {
  const { solveFromText } = await import("../js/attach.js");
  const { solveMath } = await import("../js/mathengine.js");
  const { solvePhysics } = await import("../js/physics.js");
  const r = solveFromText("Exercice 3 : résous le système\n2x - 1 > 3\nx + 4 ≤ 9", { lang: "fr", solveMath, solvePhysics });
  assert.equal(r.res.kind, "ineqsys");
  assert.equal(r.res.finalTex, "S = ]2 ; 5]");
  assert.equal(solveFromText("Résous 3x - 5 = 10", { lang: "fr", solveMath, solvePhysics }).res.kind, "solve");
});
