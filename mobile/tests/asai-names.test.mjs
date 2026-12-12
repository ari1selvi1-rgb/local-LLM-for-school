// ARI (t182u): "can you rename the ai on the app instead of Qwen use Asai" — display names only.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { MODELS, modelId } from "../js/llm.js";
import { asaiBuild, techInfo } from "../js/feedback.js";

test("model names shown in the app say Asai, never Qwen", () => {
  for (const m of Object.values(MODELS)) for (const k of ["label", "detail", "asai"]) assert.ok(m[k] && !/qwen/i.test(m[k]), `${m.key}.${k}: ${m[k]}`);
  const dir = new URL("../js/", import.meta.url);
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".js") && x !== "build.js")) {
    const code = readFileSync(new URL(f, dir), "utf8").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    // strings, not identifiers or the real model ids used for downloads
    for (const q of code.match(/"[^"\n]*"|'[^'\n]*'|`[^`]*`/g) || []) {
      if (/Qwen[\d.]*-[^ ]*-MLC|^\W*Qwen/.test(q) && /\^|MLC|base|-Instruct|-0\.|-1\.|-4B|-0\.8B/.test(q)) continue;
      assert.ok(!/qwen/i.test(q) || /^["'`]base/.test(q), `${f}: ${q.slice(0, 120)}`);
    }
  }
});

test("download ids (WebLLM / MLC) are unchanged", () => {
  assert.equal(modelId("small"), "Qwen2.5-0.5B-Instruct-q4f16_1-MLC");
  assert.equal(modelId("better"), "Qwen2.5-1.5B-Instruct-q4f16_1-MLC");
  assert.equal(modelId("better", false), "Qwen2.5-1.5B-Instruct-q4f32_1-MLC");
  assert.equal(modelId("exp"), "Qwen3.5-0.8B-q4f16_1-MLC");
  assert.equal(modelId("ipad35"), "Qwen3.5-4B-q4f16_1-MLC");
  assert.equal(modelId("ipad4b"), "Qwen3-4B-q4f16_1-MLC");
});

test("feedback technical block shows the Asai name", () => {
  assert.equal(asaiBuild("Qwen2.5-1.5B-Instruct-q4f16_1-MLC"), "Asai p2 (q4f16_1)");
  const t = techInfo({ modelKey: "better", modelLabel: "Asai p2 — Smarter (big) · Asai p2", modelId: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC" }, "fr");
  assert.ok(!/qwen/i.test(t), t);
});

test("v0.7.2 (ARI t187u): the five models are Asai p1, p2, p3, Luna, Helios — no old size names in visible text", async () => {
  const want = { small: ["Asai p1", "Asai p1 — Small & safe"], better: ["Asai p2", "Asai p2 — Smarter (big)"], exp: ["Asai p3", "Asai p3 (experimental)"], ipad35: ["Asai Luna", "Asai Luna (iPad only)"], ipad4b: ["Asai Helios", "Asai Helios (iPad only)"] };
  for (const [k, [asai, label]] of Object.entries(want)) { assert.equal(MODELS[k].asai, asai); assert.equal(MODELS[k].label, label); assert.ok(MODELS[k].detail.startsWith(asai), MODELS[k].detail); }
  const { TIERS } = await import("../js/devices.js");
  const { ERRORS, errorText } = await import("../js/errors.js").then((m) => m).catch(() => ({}));
  const old = /Asai (0\.5B|1\.5B|3\.5|3 4B)|\((0\.5B|1\.5B|0\.8B)\)|Qwen|Small & fast/;
  const visible = [...Object.values(MODELS).flatMap((m) => [m.label, m.detail, m.asai]), ...Object.values(TIERS).map((t) => t.note || "")];
  for (const f of ["errors.js"]) visible.push(...(readFileSync(new URL(`../js/${f}`, import.meta.url), "utf8").split("\n").filter((l) => /^\s+"err\./.test(l))));
  for (const v of visible) assert.ok(!old.test(v), v);
  for (const [id, n] of [["Qwen2.5-0.5B-Instruct-q4f16_1-MLC", "Asai p1"], ["Qwen3.5-0.8B-q4f16_1-MLC", "Asai p3"], ["Qwen3.5-4B-q4f16_1-MLC", "Asai Luna"], ["Qwen3-4B-q4f16_1-MLC", "Asai Helios"]]) assert.ok(asaiBuild(id).startsWith(n), asaiBuild(id));
});
