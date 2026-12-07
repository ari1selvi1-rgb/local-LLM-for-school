// Physics calculator (v0.5): solves the usual M1 exercises exactly, with steps — like the maths engine, no AI involved.
//   weight P = m·g (Earth, Moon, planets) · "the weight / mass of the Earth" · universal gravitation F = G·m₁·m₂/d²
//   mass of a planet from g and R · g at an altitude · density · speed (v = d/t) · MRUA / free fall · F = m·a
// solvePhysics(question, {lang, prev}) → result | null.  Pure functions, tested in tests/physics.test.mjs.

export const G = 6.67e-11; // N·m²/kg² (the value on the lesson card)
export const G0 = 9.81;
// name → [mass kg, radius m, surface g N/kg, distance to the Sun m]
export const BODIES = {
  earth: { fr: "la Terre", en: "the Earth", M: 5.972e24, R: 6.371e6, g: 9.81, sun: 1.496e11 },
  moon: { fr: "la Lune", en: "the Moon", M: 7.342e22, R: 1.737e6, g: 1.62 },
  mars: { fr: "Mars", en: "Mars", M: 6.417e23, R: 3.3895e6, g: 3.71, sun: 2.279e11 },
  jupiter: { fr: "Jupiter", en: "Jupiter", M: 1.898e27, R: 6.9911e7, g: 24.79, sun: 7.785e11 },
  venus: { fr: "Vénus", en: "Venus", M: 4.867e24, R: 6.0518e6, g: 8.87, sun: 1.082e11 },
  mercury: { fr: "Mercure", en: "Mercury", M: 3.301e23, R: 2.4397e6, g: 3.70, sun: 5.79e10 },
  saturn: { fr: "Saturne", en: "Saturn", M: 5.683e26, R: 5.8232e7, g: 10.44, sun: 1.4267e12 },
  uranus: { fr: "Uranus", en: "Uranus", M: 8.681e25, R: 2.5362e7, g: 8.87, sun: 2.8707e12 },
  neptune: { fr: "Neptune", en: "Neptune", M: 1.024e26, R: 2.4622e7, g: 11.15, sun: 4.4984e12 },
  sun: { fr: "le Soleil", en: "the Sun", M: 1.989e30, R: 6.957e8, g: 274 },
};
const EARTH_MOON = 3.844e8;
const PLANET_RE = [
  ["earth", /\b(terre|earth|erde|tierra)\b/], ["moon", /\b(lune|moon|mond|luna)\b/], ["mars", /\bmars\b/], ["jupiter", /\bjupiter\b/],
  ["venus", /\bvenus\b/], ["mercury", /\b(mercure|mercury|merkur)\b/], ["saturn", /\b(saturne|saturn)\b/], ["uranus", /\buranus\b/],
  ["neptune", /\bneptun\w*\b/], ["sun", /\b(soleil|sun|sonne|sole)\b/],
];

// ---------- text → numbers ----------
const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
function prep(text) {
  let s = String(text ?? "").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => "^" + [...m].map((c) => SUP[c]).join(""));
  s = s.replace(/²/g, "^2").replace(/³/g, "^3");
  s = s.toLowerCase().replace(/ß/g, "ss").normalize("NFKD").replace(/\p{M}/gu, "").replace(/[’'`]/g, " ").replace(/·/g, "*").replace(/×/g, "x");
  s = s.replace(/\b(m|cm|dm)\s*\^\s*3\b/g, "$13").replace(/\bm\/s\s*\^\s*2\b/g, "m/s2");
  s = s.replace(/\b(\d+)\s*h\s*(\d{1,2})(?![\da-z]|[.,]\d)/g, "$1 h $2 min").replace(/\bkm\/h\b/g, "km/h");
  return s;
}
const NUM = String.raw`(-?\d+(?:[.,]\d+)?)(?:\s*(?:\*|x|fois|times)\s*10\s*\^\s*(-?\d+)|\s*e\s*(-?\d+)(?![a-z]))?`;
const UNIT_DEFS = [
  ["kg/m3", "rho", 1], ["g/cm3", "rho", 1000], ["g/ml", "rho", 1000], ["kg/l", "rho", 1000], ["km/h", "v", 1 / 3.6], ["m/s2", "a", 1], ["m/s/s", "a", 1],
  ["m/s", "v", 1], ["n/kg", "g", 1],
  ["kilogramme|kilogrammes|kilogram|kilograms|kilo|kilos|kg", "m", 1], ["milligramme|milligrammes|mg", "m", 1e-6], ["gramme|grammes|gram|grams|g", "m", 1e-3], ["tonne|tonnes|ton|tons", "m", 1e3],
  ["kilometre|kilometres|kilometer|kilometers|km", "x", 1e3], ["centimetre|centimetres|centimeter|centimeters|cm", "x", 1e-2], ["millimetre|millimetres|millimeter|millimeters|mm", "x", 1e-3], ["metre|metres|meter|meters|m", "x", 1],
  ["seconde|secondes|second|seconds|sec|s", "t", 1], ["minute|minutes|min", "t", 60], ["heure|heures|hour|hours|hr|hrs|h", "t", 3600],
  ["cm3", "V", 1e-6], ["dm3", "V", 1e-3], ["m3", "V", 1], ["litre|litres|liter|liters|l", "V", 1e-3], ["ml", "V", 1e-6],
  ["newton|newtons|n", "F", 1],
];
const UNITS = UNIT_DEFS.flatMap(([names, type, k]) => names.split("|").map((n) => ({ n, type, k }))).sort((a, b) => b.n.length - a.n.length);
const esc = (x) => x.replace(/[/]/g, "\\/");
const UNIT_RE = new RegExp(`${NUM}\\s*(${UNITS.map((u) => esc(u.n)).join("|")})(?![a-z0-9])`, "g");
function unitInfo(u) { return UNITS.find((x) => x.n === u) || null; }
const numOf = (a, b, c) => parseFloat(a.replace(",", ".")) * Math.pow(10, parseInt(b ?? c ?? "0", 10));

export function quantities(text) {
  const f = prep(text);
  const out = [];
  for (const m of f.matchAll(UNIT_RE)) {
    const info = unitInfo(m[4]);
    if (!info) continue;
    out.push({ type: info.type, v: numOf(m[1], m[2], m[3]) * info.k, unit: m[4], idx: m.index });
  }
  return out;
}

// ---------- number formatting ----------
const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const supers = (n) => String(n).split("").map((c) => (c === "-" ? "⁻" : SUPD[+c])).join("");
function sig(x, n = 3) { return Number(Number(x).toPrecision(n)); }
/** Format a number for text (txt) and LaTeX (tex), French decimal comma unless English. */
export function fmt(x, lang = "fr", n = 3) {
  const comma = lang !== "en";
  if (!isFinite(x)) return { txt: "?", tex: "?" };
  if (x === 0) return { txt: "0", tex: "0" };
  const a = Math.abs(x);
  const dec = (s) => (comma ? s.replace(".", ",") : s);
  const texDec = (s) => (comma ? s.replace(".", "{,}") : s);
  if (a >= 1e6 || a < 1e-2) {
    const e = Math.floor(Math.log10(a));
    let mant = sig(x / Math.pow(10, e), n);
    let ee = e;
    if (Math.abs(mant) >= 10) { mant = sig(mant / 10, n); ee += 1; }
    const ms = String(mant);
    return { txt: `${dec(ms)}·10${supers(ee)}`, tex: `${texDec(ms)}\\cdot 10^{${ee}}` };
  }
  const v = sig(x, n);
  const [ip, fp] = String(v).split(".");
  const grp = (s, sep) => s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const t = (sep) => `${grp(ip, sep)}${fp ? (comma ? "," : ".") : ""}${fp ?? ""}`;
  return { txt: ip.length > 4 ? t("\u202f") : t(""), tex: ip.length > 4 ? `${grp(ip, "\\,")}${fp ? (comma ? "{,}" : ".") : ""}${fp ?? ""}` : texDec(t("")) };
}

// ---------- parameters ----------
const SUBJECT_PLANET = new RegExp(String.raw`\b(?:poids|masse|weight|mass|gewicht|peso)\s+(?:de |du |d |of |der )?(?:la |le |l |the )?(terre|earth|erde|lune|moon|mond|mars|jupiter|venus|mercure|mercury|saturne|saturn|uranus|neptune|soleil|sun|sonne)\b|\b(?:combien|how much)\s+(?:pese|pesent|peser|does|do)\s+(?:la |le |l |the )?(terre|earth|lune|moon|mars|jupiter|venus|mercure|mercury|saturne|saturn|uranus|neptune|soleil|sun)(?:\s+weigh)?\b|\bhow heavy (?:is|are)\s+(?:the )?(terre|earth|moon|mars|jupiter|venus|mercury|saturn|uranus|neptune|sun)\b|\b(terre|earth|lune|moon|soleil|sun|mars|jupiter)\s+(?:pese|weighs|wiegt)\b`);
const WEIGHT_WORD = /\b(poids|weight|pese\w*|peser|gewicht|wiegt|peso)\b|\bp\s*=\s*m\s*\*?\s*g\b|\bw\s*=\s*m\s*\*?\s*g\b/;
const MASS_WORD = /\b(masse|mass|masa)\b/;
const ASKS_VALUE = /\b(egal\w*|equals?|vaut|valent|combien|how much|how many|what is it|what s it|resultat|result|valeur|value|donne|gives?)\b/;
const ANAPHORA = /\b(elle|elles|il|ils|ca|cela|celle|celui|ceux|it|its|that|this|they|them|those|these)\b/;

function planetsIn(f) {
  const out = [];
  for (const [k, re] of PLANET_RE) { const m = f.match(re); if (m) out.push({ k, i: m.index }); }
  return out.sort((a, b) => a.i - b.i).map((p) => p.k);
}

/** Pull every number/unit/planet out of the question into one parameter object. */
export function parseParams(question) {
  const f = prep(question);
  const q = quantities(question);
  const p = { f, planets: planetsIn(f) };
  const all = (t) => q.filter((x) => x.type === t);
  p.masses = all("m").map((x) => x.v);
  p.lengths = all("x").map((x) => x.v);
  p.velocities = all("v").map((x) => x.v);
  p.accels = all("a").map((x) => x.v);
  p.forces = all("F").map((x) => x.v);
  p.volumes = all("V").map((x) => x.v);
  p.rhos = all("rho").map((x) => x.v);
  p.gs = all("g").map((x) => x.v);
  const ts = all("t");
  p.times = ts.map((x) => x.v);
  p.time = ts.length >= 2 && new Set(ts.map((x) => x.unit)).size === ts.length ? ts.reduce((s, x) => s + x.v, 0) : ts[0]?.v;
  // "g = 3,7" without unit
  const gm = f.match(new RegExp(String.raw`\bg\s*=\s*${NUM}(?!\s*[a-z/])`));
  if (gm && !p.gs.length) p.gs.push(numOf(gm[1], gm[2], gm[3]));
  return p;
}

const near1 = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a));
const bodyName = (k, lang) => BODIES[k][lang === "en" ? "en" : "fr"];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- texts ----------
const T = {
  fr: {
    verified: "✅ Calcul vérifié par l'app (pas par l'IA)",
    data: "Données", formula: "Formule", calc: "Calcul", result: "Résultat",
  },
  en: {
    verified: "✅ Checked by the app's calculator (not by the AI)",
    data: "Data", formula: "Formula", calc: "Calculation", result: "Result",
  },
};
const tt = (lang) => (lang === "en" ? T.en : T.fr);
const I = (lang) => (lang === "en" ? "en" : "fr");
const S = (lang, fr, en) => (lang === "en" ? en : fr);
function mk(lang, kind, lines, extra) {
  return { kind: "physics", sub: kind, steps: lines, ...extra };
}
const k$ = (s) => `$${s}$`;

// ---------- the solvers ----------
function planetMass(P, lang) {
  const key = P.planet;
  const b = key ? BODIES[key] : null;
  const g = P.g ?? b?.g, R = P.R ?? b?.R;
  if (!g || !R) return null;
  const M = (g * R * R) / G;
  const name = b ? bodyName(key, lang) : S(lang, "la planète", "the planet");
  const Mf = fmt(M, lang), gf = fmt(g, lang), Rf = fmt(R, lang), Gf = fmt(G, lang);
  const lines = [];
  lines.push(`**${tt(lang).verified}**`);
  if (!P.g && !P.R || b) {
    lines.push(S(lang,
      `Le **poids** d'un objet est la force d'attraction que **${name}** exerce sur lui (P = m·g). Pour ${name} seule, un « poids » n'a pas de sens (rien ne l'attire de cette façon) : ce qu'on peut calculer, c'est sa **masse**.`,
      `The **weight** of an object is the pull of **${name}** on it (W = m·g). For ${name} on its own a “weight” isn't defined: what we can compute is its **mass**.`));
  }
  lines.push(S(lang, `**Données** : g = ${k$(gf.tex + "\\ \\text{N/kg}")} (à la surface), rayon R = ${k$(Rf.tex + "\\ \\text{m}")}, G = ${k$(Gf.tex + "\\ \\text{N·m}^2\\text{/kg}^2")}.`,
    `**Data**: g = ${k$(gf.tex + "\\ \\text{N/kg}")} (at the surface), radius R = ${k$(Rf.tex + "\\ \\text{m}")}, G = ${k$(Gf.tex + "\\ \\text{N·m}^2\\text{/kg}^2")}.`));
  lines.push(S(lang, "À la surface, le poids d'un objet vaut aussi la force de gravitation : $m·g = G·m·M / R^2$, donc $M = g·R^2 / G$.",
    "At the surface an object's weight equals the gravitational pull: $m·g = G·m·M / R^2$, so $M = g·R^2 / G$."));
  lines.push(`$$M = \\frac{g\\,R^2}{G} = \\frac{${gf.tex}\\cdot(${Rf.tex})^2}{${Gf.tex}} \\approx ${Mf.tex}\\ \\text{kg}$$`);
  const final = `M_{${key ? `\\text{${name.replace(/^(la|le) /, "")}}` : ""}} \\approx ${Mf.tex}\\ \\text{kg}`.replace("M_{}", "M");
  if (b && !P.g && !P.R) {
    lines.push(S(lang, `Valeur de référence (tables) : M ≈ ${k$(fmt(b.M, lang).tex + "\\ \\text{kg}")} ✔ (l'écart vient des arrondis de g et R).`, `Reference value (tables): M ≈ ${k$(fmt(b.M, lang).tex + "\\ \\text{kg}")} ✔ (the small gap comes from rounding g and R).`));
  }
  if (key === "earth" && !P.g && !P.R) {
    const sun = BODIES.sun, e = BODIES.earth;
    const F = (G * sun.M * e.M) / (e.sun * e.sun);
    const Ff = fmt(F, lang);
    lines.push(S(lang, `Si tu pensais à la force qui « tient » la Terre : le Soleil l'attire avec $F = G\\,m_S\\,m_T / d^2 ≈ ${Ff.tex}\\ \\text{N}$ (d = 1,496·10¹¹ m).`,
      `If you meant the force that “holds” the Earth: the Sun pulls on it with $F = G\\,m_S\\,m_E / d^2 ≈ ${Ff.tex}\\ \\text{N}$ (d = 1.496·10¹¹ m).`));
  }
  lines.push(`**${tt(lang).result} :** ${k$(final)}`.replace(" :", lang === "en" ? ":" : " :"));
  const rec = S(lang, `Le « poids » de ${name} n'est pas défini seul ; sa masse est M ≈ ${Mf.txt} kg (M = g·R²/G).`, `A planet's “weight” isn't defined on its own; ${name} has mass M ≈ ${Mf.txt} kg (M = g·R²/G).`);
  return mk(lang, "planetMass", lines, { value: M, params: { planet: key, g: P.g, R: P.R }, recap: rec, card: "ph-masse-planetes", facts: rec });
}

function weight(P, lang) {
  const key = P.planet || "earth";
  const b = BODIES[key];
  const g = P.g ?? b.g;
  const gf = fmt(g, lang);
  const place = P.g && !P.planet ? S(lang, "sur cet astre", "on that body") : S(lang, `sur ${bodyName(key, lang)}`, `on ${bodyName(key, lang)}`);
  const lines = [`**${tt(lang).verified}**`];
  if (P.m == null && P.F != null) {
    const m = P.F / g, mf = fmt(m, lang), Ff = fmt(P.F, lang);
    lines.push(S(lang, `On connaît le poids P = ${k$(Ff.tex + "\\ \\text{N}")} ${place} (g = ${k$(gf.tex + "\\ \\text{N/kg}")}). La **masse** se déduit de $P = m·g$ :`, `The weight is W = ${k$(Ff.tex + "\\ \\text{N}")} ${place} (g = ${k$(gf.tex + "\\ \\text{N/kg}")}). The **mass** follows from $W = m·g$:`));
    lines.push(`$$m = \\frac{P}{g} = \\frac{${Ff.tex}}{${gf.tex}} \\approx ${mf.tex}\\ \\text{kg}$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`m \\approx ${mf.tex}\\ \\text{kg}`)}`.replace(" :", lang === "en" ? ":" : " :"));
    const rec = S(lang, `m ≈ ${mf.txt} kg (m = P/g)`, `m ≈ ${mf.txt} kg (m = W/g)`);
    return mk(lang, "weight", lines, { value: m, params: { planet: P.planet, F: P.F, g: P.g }, recap: rec, card: "ph-poids-masse", facts: rec });
  }
  const m = P.m, mf = fmt(m, lang), W = m * g, Wf = fmt(W, lang);
  lines.push(S(lang, `Masse m = ${k$(mf.tex + "\\ \\text{kg}")} (la masse ne change pas d'un astre à l'autre), intensité de la pesanteur ${place} : g = ${k$(gf.tex + "\\ \\text{N/kg}")}.`,
    `Mass m = ${k$(mf.tex + "\\ \\text{kg}")} (mass doesn't change from one body to another), gravity ${place}: g = ${k$(gf.tex + "\\ \\text{N/kg}")}.`));
  lines.push(`$$P = m\\cdot g = ${mf.tex}\\cdot ${gf.tex} \\approx ${Wf.tex}\\ \\text{N}$$`);
  if (key !== "earth" && !P.g) {
    const WE = m * BODIES.earth.g, WEf = fmt(WE, lang);
    lines.push(S(lang, `Pour comparer, sur la Terre : $P = ${mf.tex}\\cdot 9{,}81 ≈ ${WEf.tex}\\ \\text{N}$ (même masse).`, `For comparison, on Earth: $W = ${mf.tex}\\cdot 9.81 ≈ ${WEf.tex}\\ \\text{N}$ (same mass).`));
  }
  lines.push(`**${tt(lang).result} :** ${k$(`P \\approx ${Wf.tex}\\ \\text{N}`)}`.replace(" :", lang === "en" ? ":" : " :"));
  const rec = S(lang, `P ≈ ${Wf.txt} N pour ${mf.txt} kg ${place} (P = m·g, g = ${gf.txt} N/kg)`, `W ≈ ${Wf.txt} N for ${mf.txt} kg ${place} (W = m·g, g = ${gf.txt} N/kg)`);
  return mk(lang, "weight", lines, { value: W, params: { planet: P.planet, m, g: P.g }, recap: rec, card: "ph-poids-masse", facts: rec });
}

function gravitation(P, lang) {
  let A = P.planet, Bk = P.planet2;
  let m1 = P.m, m2 = P.m2, d = P.d;
  const lines = [`**${tt(lang).verified}**`];
  const data = [];
  if (A && m1 == null) { m1 = BODIES[A].M; data.push(S(lang, `m₁ = masse de ${bodyName(A, lang)} = ${k$(fmt(m1, lang).tex + "\\ \\text{kg}")}`, `m₁ = mass of ${bodyName(A, lang)} = ${k$(fmt(m1, lang).tex + "\\ \\text{kg}")}`)); }
  else if (m1 != null) data.push(`m₁ = ${k$(fmt(m1, lang).tex + "\\ \\text{kg}")}`);
  if (Bk && m2 == null) { m2 = BODIES[Bk].M; data.push(S(lang, `m₂ = masse de ${bodyName(Bk, lang)} = ${k$(fmt(m2, lang).tex + "\\ \\text{kg}")}`, `m₂ = mass of ${bodyName(Bk, lang)} = ${k$(fmt(m2, lang).tex + "\\ \\text{kg}")}`)); }
  else if (m2 != null) data.push(`m₂ = ${k$(fmt(m2, lang).tex + "\\ \\text{kg}")}`);
  if (d == null) {
    const set = new Set([A, Bk]);
    if (set.has("earth") && set.has("moon")) d = EARTH_MOON;
    else if (set.has("sun") && (A !== "sun" ? BODIES[A]?.sun : BODIES[Bk]?.sun)) d = A === "sun" ? BODIES[Bk].sun : BODIES[A].sun;
    else if (A && !Bk && P.m2 != null) d = BODIES[A].R;
    else if (Bk && !A) d = BODIES[Bk].R;
    if (d != null) data.push(S(lang, `d = distance entre les centres = ${k$(fmt(d, lang).tex + "\\ \\text{m}")}`, `d = distance between the centres = ${k$(fmt(d, lang).tex + "\\ \\text{m}")}`));
  } else data.push(`d = ${k$(fmt(d, lang).tex + "\\ \\text{m}")}`);
  if (m1 == null || m2 == null || d == null || d <= 0) return null;
  const F = (G * m1 * m2) / (d * d);
  const Ff = fmt(F, lang);
  lines.push(`**${tt(lang).data} :** ${data.join(" ; ")} ; G = ${k$("6{,}67\\cdot 10^{-11}\\ \\text{N·m}^2\\text{/kg}^2".replace("{,}", lang === "en" ? "." : "{,}"))}.`);
  lines.push(S(lang, "**Loi de la gravitation universelle** :", "**Universal gravitation**:"));
  lines.push(`$$F = G\\,\\frac{m_1\\,m_2}{d^2} = ${fmt(G, lang).tex}\\cdot\\frac{${fmt(m1, lang).tex}\\cdot ${fmt(m2, lang).tex}}{(${fmt(d, lang).tex})^2} \\approx ${Ff.tex}\\ \\text{N}$$`);
  lines.push(S(lang, "Rappel : la force est la même sur les deux corps (action-réaction) ; doubler la distance divise la force par 4.", "Reminder: the force is the same on both bodies (action–reaction); doubling the distance divides the force by 4."));
  lines.push(`**${tt(lang).result} :** ${k$(`F \\approx ${Ff.tex}\\ \\text{N}`)}`.replace(" :", lang === "en" ? ":" : " :"));
  const rec = S(lang, `F ≈ ${Ff.txt} N (F = G·m₁·m₂/d²)`, `F ≈ ${Ff.txt} N (F = G·m₁·m₂/d²)`);
  return mk(lang, "gravitation", lines, { value: F, params: { planet: A, planet2: Bk, m: P.m, m2: P.m2, d: P.d }, recap: rec, card: "ph-poids-masse", facts: rec });
}

function gAltitude(P, lang) {
  const key = P.planet || "earth", b = BODIES[key];
  const h = P.h;
  if (h == null) return null;
  const R = b.R, M = b.M, r = R + h;
  const g = (G * M) / (r * r), g0 = (G * M) / (R * R);
  const gf = fmt(g, lang), hf = fmt(h, lang), Rf = fmt(R, lang), Mf = fmt(M, lang);
  const lines = [`**${tt(lang).verified}**`];
  lines.push(S(lang, `**Données** (${bodyName(key, lang)}) : M = ${k$(Mf.tex + "\\ \\text{kg}")}, R = ${k$(Rf.tex + "\\ \\text{m}")}, altitude h = ${k$(hf.tex + "\\ \\text{m}")}.`,
    `**Data** (${bodyName(key, lang)}): M = ${k$(Mf.tex + "\\ \\text{kg}")}, R = ${k$(Rf.tex + "\\ \\text{m}")}, altitude h = ${k$(hf.tex + "\\ \\text{m}")}.`));
  lines.push(S(lang, "On mesure la distance depuis le **centre** de l'astre : r = R + h. Alors g = G·M / r².", "Distance is measured from the **centre**: r = R + h. Then g = G·M / r²."));
  lines.push(`$$g(h) = \\frac{G\\,M}{(R+h)^2} = \\frac{${fmt(G, lang).tex}\\cdot ${Mf.tex}}{(${fmt(r, lang).tex})^2} \\approx ${gf.tex}\\ \\text{N/kg}$$`);
  lines.push(S(lang, `À la surface : g₀ = G·M/R² ≈ ${fmt(g0, lang).txt} N/kg, donc g(h) ≈ ${fmt((g / g0) * 100, lang, 3).txt} % de g₀. Le poids diminue, mais n'est pas nul (en orbite on « flotte » parce qu'on est en chute libre, pas parce qu'il n'y a pas de gravité).`,
    `At the surface: g₀ = G·M/R² ≈ ${fmt(g0, lang).txt} N/kg, so g(h) ≈ ${fmt((g / g0) * 100, lang, 3).txt}% of g₀. Weight decreases but isn't zero (in orbit you float because you're in free fall, not because gravity is gone).`));
  lines.push(`**${tt(lang).result} :** ${k$(`g(h) \\approx ${gf.tex}\\ \\text{N/kg}`)}`.replace(" :", lang === "en" ? ":" : " :"));
  const rec = S(lang, `g(${hf.txt} m) ≈ ${gf.txt} N/kg (g = G·M/(R+h)²)`, `g(${hf.txt} m) ≈ ${gf.txt} N/kg (g = G·M/(R+h)²)`);
  return mk(lang, "gAlt", lines, { value: g, params: { planet: P.planet, h }, recap: rec, card: "ph-poids-masse", facts: rec });
}

function surfaceG(P, lang) {
  const key = P.planet;
  if (!key) return null;
  const b = BODIES[key];
  const g = (G * b.M) / (b.R * b.R), gf = fmt(g, lang);
  const lines = [`**${tt(lang).verified}**`,
    S(lang, `**Données** (${bodyName(key, lang)}) : M = ${k$(fmt(b.M, lang).tex + "\\ \\text{kg}")}, R = ${k$(fmt(b.R, lang).tex + "\\ \\text{m}")}.`, `**Data** (${bodyName(key, lang)}): M = ${k$(fmt(b.M, lang).tex + "\\ \\text{kg}")}, R = ${k$(fmt(b.R, lang).tex + "\\ \\text{m}")}.`),
    `$$g = \\frac{G\\,M}{R^2} = \\frac{${fmt(G, lang).tex}\\cdot ${fmt(b.M, lang).tex}}{(${fmt(b.R, lang).tex})^2} \\approx ${gf.tex}\\ \\text{N/kg}$$`,
    `**${tt(lang).result} :** ${k$(`g \\approx ${gf.tex}\\ \\text{N/kg}`)}`.replace(" :", lang === "en" ? ":" : " :")];
  const rec = S(lang, `g ≈ ${gf.txt} N/kg à la surface de ${bodyName(key, lang)}`, `g ≈ ${gf.txt} N/kg at the surface of ${bodyName(key, lang)}`);
  return mk(lang, "surfaceG", lines, { value: g, params: { planet: key }, recap: rec, card: "ph-poids-masse", facts: rec });
}

function density(P, lang) {
  const m = P.m, V = P.V, rho = P.rho;
  const lines = [`**${tt(lang).verified}**`];
  let rec, value;
  if (m != null && V != null && V > 0 && rho == null) {
    value = m / V;
    const gcm = value / 1000;
    lines.push(S(lang, `**Données** : m = ${k$(fmt(m, lang).tex + "\\ \\text{kg}")}, V = ${k$(fmt(V, lang).tex + "\\ \\text{m}^3")} (conversion en unités SI).`, `**Data**: m = ${k$(fmt(m, lang).tex + "\\ \\text{kg}")}, V = ${k$(fmt(V, lang).tex + "\\ \\text{m}^3")} (converted to SI units).`));
    lines.push(`$$\\rho = \\frac{m}{V} = \\frac{${fmt(m, lang).tex}}{${fmt(V, lang).tex}} \\approx ${fmt(value, lang).tex}\\ \\text{kg/m}^3 = ${fmt(gcm, lang).tex}\\ \\text{g/cm}^3$$`);
    lines.push(S(lang, `L'eau a ρ = 1000 kg/m³ = 1 g/cm³ : ${value > 1000 ? "cet objet est plus dense, il coule dans l'eau" : value < 1000 ? "cet objet est moins dense, il flotte sur l'eau" : "même densité que l'eau"}.`,
      `Water has ρ = 1000 kg/m³ = 1 g/cm³: ${value > 1000 ? "this is denser, it sinks in water" : value < 1000 ? "this is less dense, it floats on water" : "same density as water"}.`));
    lines.push(`**${tt(lang).result} :** ${k$(`\\rho \\approx ${fmt(value, lang).tex}\\ \\text{kg/m}^3`)}`.replace(" :", lang === "en" ? ":" : " :"));
    rec = `ρ ≈ ${fmt(value, lang).txt} kg/m³ (= ${fmt(gcm, lang).txt} g/cm³)`;
  } else if (rho != null && V != null && m == null) {
    value = rho * V;
    lines.push(S(lang, `**Données** : ρ = ${k$(fmt(rho, lang).tex + "\\ \\text{kg/m}^3")}, V = ${k$(fmt(V, lang).tex + "\\ \\text{m}^3")}.`, `**Data**: ρ = ${k$(fmt(rho, lang).tex + "\\ \\text{kg/m}^3")}, V = ${k$(fmt(V, lang).tex + "\\ \\text{m}^3")}.`));
    lines.push(`$$m = \\rho\\cdot V = ${fmt(rho, lang).tex}\\cdot ${fmt(V, lang).tex} \\approx ${fmt(value, lang).tex}\\ \\text{kg}$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`m \\approx ${fmt(value, lang).tex}\\ \\text{kg}`)}`.replace(" :", lang === "en" ? ":" : " :"));
    rec = `m ≈ ${fmt(value, lang).txt} kg (m = ρ·V)`;
  } else if (rho != null && m != null && rho > 0 && V == null) {
    value = m / rho;
    lines.push(S(lang, `**Données** : m = ${k$(fmt(m, lang).tex + "\\ \\text{kg}")}, ρ = ${k$(fmt(rho, lang).tex + "\\ \\text{kg/m}^3")}.`, `**Data**: m = ${k$(fmt(m, lang).tex + "\\ \\text{kg}")}, ρ = ${k$(fmt(rho, lang).tex + "\\ \\text{kg/m}^3")}.`));
    lines.push(`$$V = \\frac{m}{\\rho} = \\frac{${fmt(m, lang).tex}}{${fmt(rho, lang).tex}} \\approx ${fmt(value, lang).tex}\\ \\text{m}^3 = ${fmt(value * 1000, lang).tex}\\ \\text{L}$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`V \\approx ${fmt(value, lang).tex}\\ \\text{m}^3`)}`.replace(" :", lang === "en" ? ":" : " :"));
    rec = `V ≈ ${fmt(value, lang).txt} m³ (V = m/ρ)`;
  } else return null;
  return mk(lang, "density", lines, { value, params: { m, V, rho }, recap: rec, card: "ph-masse-volumique", facts: rec });
}

function speed(P, lang) {
  const { x, v, t } = P;
  const lines = [`**${tt(lang).verified}**`];
  let value, rec;
  const kmh = (u) => fmt(u * 3.6, lang);
  if (x != null && t != null && v == null && t > 0) {
    value = x / t;
    lines.push(S(lang, `**Données** : distance d = ${k$(fmt(x, lang).tex + "\\ \\text{m}")}, durée t = ${k$(fmt(t, lang).tex + "\\ \\text{s}")} (en unités SI).`, `**Data**: distance d = ${k$(fmt(x, lang).tex + "\\ \\text{m}")}, time t = ${k$(fmt(t, lang).tex + "\\ \\text{s}")} (SI units).`));
    lines.push(`$$v = \\frac{d}{t} = \\frac{${fmt(x, lang).tex}}{${fmt(t, lang).tex}} \\approx ${fmt(value, lang).tex}\\ \\text{m/s} = ${kmh(value).tex}\\ \\text{km/h}$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`v \\approx ${fmt(value, lang).tex}\\ \\text{m/s}\\ (= ${kmh(value).tex}\\ \\text{km/h})`)}`.replace(" :", lang === "en" ? ":" : " :"));
    rec = `v ≈ ${fmt(value, lang).txt} m/s (= ${kmh(value).txt} km/h)`;
  } else if (v != null && t != null && x == null) {
    value = v * t;
    lines.push(S(lang, `**Données** : v = ${k$(fmt(v, lang).tex + "\\ \\text{m/s}")} (= ${kmh(v).txt} km/h), t = ${k$(fmt(t, lang).tex + "\\ \\text{s}")}.`, `**Data**: v = ${k$(fmt(v, lang).tex + "\\ \\text{m/s}")} (= ${kmh(v).txt} km/h), t = ${k$(fmt(t, lang).tex + "\\ \\text{s}")}.`));
    lines.push(`$$d = v\\cdot t = ${fmt(v, lang).tex}\\cdot ${fmt(t, lang).tex} \\approx ${fmt(value, lang).tex}\\ \\text{m} = ${fmt(value / 1000, lang).tex}\\ \\text{km}$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`d \\approx ${fmt(value, lang).tex}\\ \\text{m}\\ (= ${fmt(value / 1000, lang).tex}\\ \\text{km})`)}`.replace(" :", lang === "en" ? ":" : " :"));
    rec = `d ≈ ${fmt(value, lang).txt} m (= ${fmt(value / 1000, lang).txt} km)`;
  } else if (x != null && v != null && t == null && v > 0) {
    value = x / v;
    lines.push(S(lang, `**Données** : d = ${k$(fmt(x, lang).tex + "\\ \\text{m}")}, v = ${k$(fmt(v, lang).tex + "\\ \\text{m/s}")}.`, `**Data**: d = ${k$(fmt(x, lang).tex + "\\ \\text{m}")}, v = ${k$(fmt(v, lang).tex + "\\ \\text{m/s}")}.`));
    lines.push(`$$t = \\frac{d}{v} = \\frac{${fmt(x, lang).tex}}{${fmt(v, lang).tex}} \\approx ${fmt(value, lang).tex}\\ \\text{s} = ${fmt(value / 60, lang).tex}\\ \\text{min}$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`t \\approx ${fmt(value, lang).tex}\\ \\text{s}\\ (= ${fmt(value / 60, lang).tex}\\ \\text{min})`)}`.replace(" :", lang === "en" ? ":" : " :"));
    rec = `t ≈ ${fmt(value, lang).txt} s (= ${fmt(value / 60, lang).txt} min)`;
  } else return null;
  return mk(lang, "speed", lines, { value, params: { x, v, t }, recap: rec, card: "ph-mru", facts: rec });
}

function mrua(P, lang) {
  const lines = [`**${tt(lang).verified}**`];
  const fall = P.fall;
  let a = P.a, v0 = P.v0 ?? 0, t = P.t, v = P.v1, d = P.x;
  if (fall) { a = G0; v0 = 0; }
  const L = (s) => `${s}`;
  let rec;
  if (fall && t == null && d != null) {
    t = Math.sqrt((2 * d) / a);
    lines.push(S(lang, `**Chute libre** depuis h = ${k$(fmt(d, lang).tex + "\\ \\text{m}")} sans vitesse initiale, a = g = 9,81 m/s².`, `**Free fall** from h = ${k$(fmt(d, lang).tex + "\\ \\text{m}")} with no initial speed, a = g = 9.81 m/s².`));
    lines.push(`$$t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{2\\cdot ${fmt(d, lang).tex}}{9{,}81}} \\approx ${fmt(t, lang).tex}\\ \\text{s}$$`.replace("9{,}81", lang === "en" ? "9.81" : "9{,}81"));
    v = a * t;
    lines.push(`$$v = g\\,t \\approx ${fmt(v, lang).tex}\\ \\text{m/s}\\ (= ${fmt(v * 3.6, lang).tex}\\ \\text{km/h})$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`t \\approx ${fmt(t, lang).tex}\\ \\text{s},\\ v \\approx ${fmt(v, lang).tex}\\ \\text{m/s}`)}`.replace(" :", lang === "en" ? ":" : " :"));
    rec = `t ≈ ${fmt(t, lang).txt} s, v ≈ ${fmt(v, lang).txt} m/s`;
    return mk(lang, "mrua", lines, { value: t, params: { fall: true, x: d }, recap: rec, card: "ph-chute-libre", facts: rec });
  }
  if (a != null && t != null) {
    v = v0 + a * t; d = v0 * t + 0.5 * a * t * t;
    lines.push(S(lang, `**Données** : a = ${k$(fmt(a, lang).tex + "\\ \\text{m/s}^2")}${fall ? " (= g)" : ""}, v₀ = ${k$(fmt(v0, lang).tex + "\\ \\text{m/s}")}, t = ${k$(fmt(t, lang).tex + "\\ \\text{s}")}.`,
      `**Data**: a = ${k$(fmt(a, lang).tex + "\\ \\text{m/s}^2")}${fall ? " (= g)" : ""}, v₀ = ${k$(fmt(v0, lang).tex + "\\ \\text{m/s}")}, t = ${k$(fmt(t, lang).tex + "\\ \\text{s}")}.`));
    lines.push(`$$v = v_0 + a\\,t = ${fmt(v0, lang).tex} + ${fmt(a, lang).tex}\\cdot ${fmt(t, lang).tex} \\approx ${fmt(v, lang).tex}\\ \\text{m/s}\\ (= ${fmt(v * 3.6, lang).tex}\\ \\text{km/h})$$`);
    lines.push(`$$d = v_0\\,t + \\tfrac12 a\\,t^2 \\approx ${fmt(d, lang).tex}\\ \\text{m}$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`v \\approx ${fmt(v, lang).tex}\\ \\text{m/s},\\ d \\approx ${fmt(d, lang).tex}\\ \\text{m}`)}`.replace(" :", lang === "en" ? ":" : " :"));
    rec = `v ≈ ${fmt(v, lang).txt} m/s, d ≈ ${fmt(d, lang).txt} m (MRUA)`;
    return mk(lang, "mrua", lines, { value: v, params: { a: P.a, v0: P.v0, t, fall }, recap: rec, card: fall ? "ph-chute-libre" : "ph-mrua", facts: rec });
  }
  if (P.v0 != null && v != null && t != null) {
    a = (v - P.v0) / t; d = ((P.v0 + v) / 2) * t;
    lines.push(S(lang, `**Données** : v₀ = ${k$(fmt(P.v0, lang).tex + "\\ \\text{m/s}")}, v = ${k$(fmt(v, lang).tex + "\\ \\text{m/s}")}, t = ${k$(fmt(t, lang).tex + "\\ \\text{s}")}.`, `**Data**: v₀ = ${k$(fmt(P.v0, lang).tex + "\\ \\text{m/s}")}, v = ${k$(fmt(v, lang).tex + "\\ \\text{m/s}")}, t = ${k$(fmt(t, lang).tex + "\\ \\text{s}")}.`));
    lines.push(`$$a = \\frac{v - v_0}{t} = \\frac{${fmt(v, lang).tex} - ${fmt(P.v0, lang).tex}}{${fmt(t, lang).tex}} \\approx ${fmt(a, lang).tex}\\ \\text{m/s}^2$$`);
    lines.push(`$$d = \\frac{v_0 + v}{2}\\,t \\approx ${fmt(d, lang).tex}\\ \\text{m}$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`a \\approx ${fmt(a, lang).tex}\\ \\text{m/s}^2,\\ d \\approx ${fmt(d, lang).tex}\\ \\text{m}`)}`.replace(" :", lang === "en" ? ":" : " :"));
    rec = `a ≈ ${fmt(a, lang).txt} m/s², d ≈ ${fmt(d, lang).txt} m`;
    return mk(lang, "mrua", lines, { value: a, params: { v0: P.v0, v1: v, t }, recap: rec, card: "ph-mrua", facts: rec });
  }
  if (a != null && d != null && t == null) {
    const v2 = v0 * v0 + 2 * a * d;
    if (v2 < 0) return null;
    v = Math.sqrt(v2);
    lines.push(S(lang, `**Données** : a = ${k$(fmt(a, lang).tex + "\\ \\text{m/s}^2")}, v₀ = ${k$(fmt(v0, lang).tex + "\\ \\text{m/s}")}, Δx = ${k$(fmt(d, lang).tex + "\\ \\text{m}")}.`, `**Data**: a = ${k$(fmt(a, lang).tex + "\\ \\text{m/s}^2")}, v₀ = ${k$(fmt(v0, lang).tex + "\\ \\text{m/s}")}, Δx = ${k$(fmt(d, lang).tex + "\\ \\text{m}")}.`));
    lines.push(`$$v^2 = v_0^2 + 2a\\,\\Delta x \\Rightarrow v = \\sqrt{${fmt(v0, lang).tex}^2 + 2\\cdot ${fmt(a, lang).tex}\\cdot ${fmt(d, lang).tex}} \\approx ${fmt(v, lang).tex}\\ \\text{m/s}$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`v \\approx ${fmt(v, lang).tex}\\ \\text{m/s}`)}`.replace(" :", lang === "en" ? ":" : " :"));
    rec = `v ≈ ${fmt(v, lang).txt} m/s (v² = v₀² + 2aΔx)`;
    return mk(lang, "mrua", lines, { value: v, params: { a, v0: P.v0, x: d }, recap: rec, card: "ph-mrua", facts: rec });
  }
  return null;
}

function newtonForce(P, lang) {
  const lines = [`**${tt(lang).verified}**`];
  if (P.m != null && P.a != null) {
    const F = P.m * P.a;
    lines.push(S(lang, `**Données** : m = ${k$(fmt(P.m, lang).tex + "\\ \\text{kg}")}, a = ${k$(fmt(P.a, lang).tex + "\\ \\text{m/s}^2")}.`, `**Data**: m = ${k$(fmt(P.m, lang).tex + "\\ \\text{kg}")}, a = ${k$(fmt(P.a, lang).tex + "\\ \\text{m/s}^2")}.`));
    lines.push(`$$F = m\\,a = ${fmt(P.m, lang).tex}\\cdot ${fmt(P.a, lang).tex} \\approx ${fmt(F, lang).tex}\\ \\text{N}$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`F \\approx ${fmt(F, lang).tex}\\ \\text{N}`)}`.replace(" :", lang === "en" ? ":" : " :"));
    const rec = `F ≈ ${fmt(F, lang).txt} N (ΣF = m·a)`;
    return mk(lang, "force", lines, { value: F, params: { m: P.m, a: P.a }, recap: rec, card: "ph-lois-newton", facts: rec });
  }
  if (P.m != null && P.F != null && P.m > 0) {
    const a = P.F / P.m;
    lines.push(S(lang, `**Données** : F = ${k$(fmt(P.F, lang).tex + "\\ \\text{N}")}, m = ${k$(fmt(P.m, lang).tex + "\\ \\text{kg}")}.`, `**Data**: F = ${k$(fmt(P.F, lang).tex + "\\ \\text{N}")}, m = ${k$(fmt(P.m, lang).tex + "\\ \\text{kg}")}.`));
    lines.push(`$$a = \\frac{F}{m} = \\frac{${fmt(P.F, lang).tex}}{${fmt(P.m, lang).tex}} \\approx ${fmt(a, lang).tex}\\ \\text{m/s}^2$$`);
    lines.push(`**${tt(lang).result} :** ${k$(`a \\approx ${fmt(a, lang).tex}\\ \\text{m/s}^2`)}`.replace(" :", lang === "en" ? ":" : " :"));
    const rec = `a ≈ ${fmt(a, lang).txt} m/s² (a = F/m)`;
    return mk(lang, "force", lines, { value: a, params: { m: P.m, F: P.F }, recap: rec, card: "ph-lois-newton", facts: rec });
  }
  return null;
}

const RUN = { planetMass, weight, gravitation, gAlt: gAltitude, surfaceG, density, speed, mrua, force: newtonForce };

/** Decide what is asked and with which numbers. Returns {intent, P} or null. */
export function detect(question) {
  const raw = parseParams(question);
  const f = raw.f;
  const [pl1, pl2] = raw.planets;
  const P = { planet: pl1, planet2: pl2, m: raw.masses[0], m2: raw.masses[1], d: undefined, g: raw.gs[0], R: undefined, h: undefined, F: raw.forces[0], V: raw.volumes[0], rho: raw.rhos[0], a: raw.accels[0], t: raw.time, x: raw.lengths[0], v: raw.velocities[0], v0: undefined, v1: undefined, fall: /\b(chute libre|free fall|tombe|lache|dropped|falls?|fallen|freier fall)\b/.test(f) };
  const hasQ = (re) => re.test(f);
  const v0m = f.match(new RegExp(String.raw`(?:\bv\s*0\s*=|vitesse initiale(?: de| of)?|initial (?:speed|velocity)(?: of)?)\s*${NUM}\s*(km/h|m/s)?`));
  if (v0m) {
    P.v0 = numOf(v0m[1], v0m[2], v0m[3]) * (v0m[4] === "km/h" ? 1 / 3.6 : 1);
    const i = raw.velocities.findIndex((x) => near1(x, P.v0));
    if (i >= 0) { raw.velocities.splice(i, 1); P.v = raw.velocities[0]; }
  }
  // density
  if (hasQ(/\b(masse volumique|densite|density|dichte|rho)\b/) && (P.m != null || P.V != null || P.rho != null)) return { intent: "density", P };
  // altitude
  if (hasQ(/\b(altitude|au dessus|above|hauteur de|d altitude|in orbit|en orbite)\b/) && hasQ(/\b(gravite|pesanteur|gravity|g\b|poids|weight)\b/) && raw.lengths.length) { P.h = raw.lengths[0]; return { intent: "gAlt", P }; }
  // gravitation between two bodies
  const hasGrav = hasQ(/\b(gravitation\w*|attraction|attire|attirent|attracts?|gravitational|force entre|force between|anziehung)\b/);
  const twin = hasQ(/\b(deux masses|two masses|chacune|each|identiques|identical|meme masse|same mass)\b/);
  if (hasGrav && (raw.planets.length >= 2 || (raw.planets.length >= 1 && raw.masses.length >= 1) || raw.masses.length >= 2 || (twin && raw.masses.length === 1))) {
    if (raw.planets.length === 0) { P.m = raw.masses[0]; P.m2 = raw.masses[1] ?? (hasQ(/\b(deux masses|two masses|chacune|each|identiques|identical|meme masse|same mass)\b/) ? raw.masses[0] : undefined); }
    else if (raw.planets.length === 1 && raw.masses.length >= 1) { P.m = undefined; P.m2 = raw.masses[0]; }
    if (raw.lengths.length) P.d = raw.lengths[0];
    return { intent: "gravitation", P };
  }
  // planet's own mass / "weight of the Earth"
  const subj = f.match(SUBJECT_PLANET);
  if (subj) {
    const word = subj[1] || subj[2] || subj[3] || subj[4];
    const key = PLANET_RE.find(([, re]) => re.test(word))?.[0];
    if (key && raw.masses.length === 0) { P.planet = key; return { intent: "planetMass", P }; }
  }
  if (hasQ(MASS_WORD) && raw.gs.length && raw.lengths.length && !raw.masses.length) { P.R = raw.lengths[0]; P.planet = undefined; return { intent: "planetMass", P }; }
  // g at the surface
  if (hasQ(/\b(gravite|pesanteur|gravity|intensite de la pesanteur|valeur de g|value of g)\b/) && pl1 && !raw.masses.length && !raw.lengths.length && hasQ(/\b(sur|at|on|de|of|surface|a la surface)\b/)) return { intent: "surfaceG", P };
  // weight of an object
  if (hasQ(WEIGHT_WORD) && (P.m != null || P.F != null || raw.gs.length)) {
    if (P.m != null || P.F != null) return { intent: "weight", P };
  }
  // F = m a
  if (hasQ(/\b(force|f\s*=\s*m|newton|resultante|2eme loi|second law|deuxieme loi)\b/) && ((P.m != null && P.a != null) || (P.m != null && P.F != null && hasQ(/\b(acceleration|accelere|accelerates?)\b/)))) return { intent: "force", P };
  // MRUA / free fall
  if (hasQ(/\b(acceler\w*|chute libre|free fall|freine|freinage|mrua|tombe|lache|dropped|falls?)\b/)) {
    if (P.fall && P.t == null && P.x != null) return { intent: "mrua", P };
    if (P.fall && P.t != null) return { intent: "mrua", P };
    if (P.a != null && (P.t != null || P.x != null)) return { intent: "mrua", P };
    if (raw.velocities.length >= 2 && P.t != null) { P.v0 = raw.velocities[0]; P.v1 = raw.velocities[1]; return { intent: "mrua", P }; }
    const z = f.match(/\bde\s*0\s*a\s*(\d+(?:[.,]\d+)?)\s*(km\/h|m\/s)/);
    if (z && P.t != null) { P.v0 = 0; P.v1 = parseFloat(z[1].replace(",", ".")) * (z[2] === "km/h" ? 1 / 3.6 : 1); return { intent: "mrua", P }; }
  }
  // speed / distance / time
  const have = [P.x != null, P.t != null, P.v != null].filter(Boolean).length;
  if (have === 2 && hasQ(/\b(vitesse|speed|velocity|parcour\w*|roule|distance|duree|combien de temps|how long|how far|how fast|geschwindigkeit|v\s*=\s*d|temps|rapide|avance|marche|court|nage|vole)\b/)) return { intent: "speed", P };
  return null;
}

/**
 * Main entry. prev = the previous physics result ({intent, params, recap}) so "et sur la Lune ?" / "elle est égale à quoi ?" work.
 * Returns null when this isn't a physics calculation the app can check.
 */
export function solvePhysics(question, { lang = "fr", prev = null } = {}) {
  const L = lang === "en" ? "en" : "fr";
  const d = detect(question);
  if (d) {
    const res = RUN[d.intent](d.P, L);
    if (res) { res.intent = d.intent; return res; }
    return null;
  }
  if (!prev) return null;
  // Follow-ups on the last physics answer.
  const raw = parseParams(question);
  const f = raw.f;
  const words = f.split(/\s+/).filter(Boolean).length;
  if (words > 12) return null;
  const newEntity = raw.planets.length || raw.masses.length || raw.lengths.length || raw.times.length || raw.velocities.length;
  if (!newEntity) {
    if (ASKS_VALUE.test(f) || ANAPHORA.test(f)) {
      let recap = prev.recap;
      try { recap = RUN[prev.intent]?.(prev.params, L)?.recap || recap; } catch { /* keep */ }
      return { kind: "physics", sub: "recap", intent: prev.intent, steps: [`**${tt(L).verified}**`, S(L, `D'après le calcul juste au-dessus : ${recap}`, `From the calculation just above: ${recap}`)], value: prev.value, params: prev.params, recap, card: prev.card, facts: recap, finalOnly: true };
    }
    return null;
  }
  // "et sur la Lune ?" / "et pour 80 kg ?" → same exercise with the new data
  if (!/^(et|and|mais|but|alors|donc|du coup|so|ok)\b|\b(et|and)\s+(sur|pour|si|on|for|with|avec|if)\b|\bwhat about\b|\bet\s+(si|avec)\b/.test(f) && words > 6) return null;
  const P = { ...prev.params };
  if (raw.planets.length) { P.planet = raw.planets[0]; if (raw.planets.length > 1) P.planet2 = raw.planets[1]; if (prev.intent === "planetMass") { P.g = undefined; P.R = undefined; } }
  if (raw.masses.length) { if (prev.intent === "gravitation" && prev.params.m != null && prev.params.m2 == null) P.m2 = raw.masses[0]; else P.m = raw.masses[0]; }
  if (raw.lengths.length) { if (prev.intent === "gAlt") P.h = raw.lengths[0]; else if (prev.intent === "gravitation") P.d = raw.lengths[0]; else P.x = raw.lengths[0]; }
  if (raw.times.length) P.t = raw.time;
  if (raw.velocities.length) P.v = raw.velocities[0];
  if (prev.intent === "weight" && raw.planets.length) P.g = undefined;
  const res = RUN[prev.intent]?.(P, L);
  if (res) { res.intent = prev.intent; return res; }
  return null;
}

/** Markdown for the chat. */
export function renderPhysics(res) {
  return res.steps.join("\n\n");
}
