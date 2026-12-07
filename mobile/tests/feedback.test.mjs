// v0.6.0: Feedback page — mailto URL, encoding, iOS length cap, no lesson/personal data in the technical block.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  FEEDBACK_EMAIL, MAILTO_MAX, feedbackSubject, techInfo, feedbackBody, buildMailto, composeFeedback, fbT,
} from "../js/feedback.js";

const sampleTech = (over = {}) => techInfo({
  version: "0.6.0",
  build: "abc123",
  modelKey: "better",
  modelLabel: "Smarter (big) · Qwen2.5-1.5B-Instruct",
  modelId: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC",
  deviceId: "iphone16",
  deviceName: "iPhone 16",
  ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15",
  lastError: { key: "err.devicelost", detail: "DeviceLost: GPU device was lost" },
  lite: false,
  f16: true,
  ...over,
}, "fr");

test("the feedback e-mail lives in one constant that is easy to change", () => {
  assert.equal(FEEDBACK_EMAIL, "ari1.selvi1@gmail.com");
  const src = readFileSync(new URL("../js/feedback.js", import.meta.url), "utf8");
  assert.equal((src.match(/ari1\.selvi1@gmail\.com/g) || []).length, 1);
});

test("subject is “[School Helper v0.6.0] Problème : …” (and Idée / Idea / Problem in each language)", () => {
  assert.equal(feedbackSubject({ kind: "problem", version: "0.6.0", lang: "fr" }), "[School Helper v0.6.0] Problème");
  assert.match(feedbackSubject({ kind: "problem", version: "0.6.0", text: "l'IA s'arrête après 2 questions", lang: "fr" }), /^\[School Helper v0\.6\.0\] Problème : l'IA s'arrête/);
  assert.match(feedbackSubject({ kind: "idea", version: "0.6.0", lang: "fr" }), /Idée$/);
  assert.match(feedbackSubject({ kind: "idea", version: "0.6.0", lang: "en" }), /Idea$/);
  assert.match(feedbackSubject({ kind: "problem", version: "0.6.0", lang: "de" }), /Problem$/);
});

test("the mailto URL is encoded (accents, &, ?, newlines) and points at the configured address", () => {
  const { url, subject, body, to } = buildMailto({
    kind: "problem", version: "0.6.0", lang: "fr",
    text: "Ça & ça ? L'IA s'arrête\nsur 2+2.",
    includeTech: true, tech: sampleTech(),
  });
  assert.equal(to, FEEDBACK_EMAIL);
  assert.ok(url.startsWith(`mailto:${FEEDBACK_EMAIL}?subject=`), url.slice(0, 80));
  assert.ok(!url.includes(" "), "the URL has no raw spaces");
  assert.ok(!url.includes("Ça"), "accents are encoded");
  assert.match(url, /subject=[^&]+&body=/);
  const q = new URL(url).searchParams;
  assert.equal(q.get("subject"), subject);
  assert.equal(q.get("body"), body);
  assert.match(body, /Ça & ça \?/);
  assert.match(body, /err\.devicelost/);
  assert.match(body, /iPhone 16/);
  assert.match(body, /v0\.6\.0/);
});

test("a long technical block is truncated so the whole mailto URL stays under the iOS length cap", () => {
  const huge = sampleTech({ ua: "X".repeat(5000), lastError: { key: "err.other", detail: "Y".repeat(5000) } });
  const longMsg = "Le problème : ".repeat(80);
  const { url, body, truncated } = buildMailto({
    kind: "problem", version: "0.6.0", lang: "fr",
    text: longMsg, includeTech: true, tech: huge,
  });
  assert.ok(url.length <= MAILTO_MAX, `url is ${url.length}, cap is ${MAILTO_MAX}`);
  assert.equal(truncated, true);
  assert.match(body, /raccourci pour tenir dans Mail/);
  assert.ok(url.startsWith(`mailto:${FEEDBACK_EMAIL}?`));
  // still decodes
  assert.equal(new URL(url).searchParams.get("body"), body);
});

test("technical info has version, model, device, UA and last error — never lesson or chat content", () => {
  const t = sampleTech();
  assert.match(t, /School Helper v0\.6\.0 · abc123/);
  assert.match(t, /better/);
  assert.match(t, /Qwen2\.5-1\.5B-Instruct-q4f16_1-MLC/);
  assert.match(t, /iphone16/);
  assert.match(t, /iPhone OS 18_1/);
  assert.match(t, /err\.devicelost/);
  assert.doesNotMatch(t, /photosynthèse|C'est quoi|élève|password|@gmail|lesson card|Identités remarquables/i);
  // even if a caller tried to sneak a question in, techInfo only reads the known fields
  const sneaky = techInfo({ version: "0.6.0", build: "x", question: "Comment factoriser (a+b)^2 ?", history: "secret lesson" }, "fr");
  assert.doesNotMatch(sneaky, /factoriser|secret lesson/);
});

test("the copy fallback is plain text with To, Subject and the same body as the mailto", () => {
  const mail = composeFeedback({ kind: "idea", version: "0.6.0", text: "Ajouter un mode sombre plus contrasté", lang: "fr" });
  assert.match(mail.copy, new RegExp(`^À : ${FEEDBACK_EMAIL}`));
  assert.match(mail.copy, /Objet : \[School Helper v0\.6\.0\] Idée/);
  assert.match(mail.copy, /Ajouter un mode sombre plus contrasté/);
  assert.equal(mail.copy.includes(mail.body), true);
});

test("leaving the technical box unchecked omits it from the body", () => {
  const { body } = buildMailto({ kind: "idea", text: "hello", includeTech: false, tech: sampleTech(), lang: "en" });
  assert.equal(body, "hello");
  assert.doesNotMatch(body, /Technical info|err\.devicelost/);
});

test("FR is the default language of the page copy, with EN and DE also present", () => {
  assert.match(fbT("zz").title, /Feedback/);
  assert.equal(fbT("zz").idea, "💡 Idée");
  assert.equal(fbT("en").idea, "💡 Idea");
  assert.equal(fbT("de").problem, "🐞 Problem");
});
