import { solveInequalitySystem } from "./ineqsys.js";
// Deterministic maths: a tiny computer-algebra engine that runs on the phone, with no AI and no internet.
// It finds a calculation in the question (expand, factor, solve, evaluate, "identités remarquables"),
// computes the TRUE result with exact fractions, and writes school-style steps in French, German or English.
// The AI is then only allowed to explain these verified steps; it can never change the result.
//
// Supported: + - * / ^ (and ², ³, ×, ·, ÷, −), parentheses, implicit products (2x, 3(x+1), (a+b)(a-b)),
// whole numbers, decimals (2.5 or 2,5) and fractions, any letters as variables (x, y, a, b…),
// equations of degree 1 and 2 in one unknown. Anything else returns null (the AI answers alone, as before).

// ---------------------------------------------------------------- exact numbers
const babs = (a) => (a < 0n ? -a : a);
function bgcd(a, b) { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; }
function bsqrt(n) { // exact integer square root or null
  if (n < 0n) return null;
  if (n < 2n) return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (x * x > n) x -= 1n;
  while ((x + 1n) * (x + 1n) <= n) x += 1n;
  return x * x === n ? x : null;
}

export class MathError extends Error {
  constructor(code) { super(code); this.name = "MathError"; this.code = code; }
}

export class R {
  constructor(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new MathError("div0");
    if (d < 0n) { n = -n; d = -d; }
    const g = bgcd(n, d) || 1n;
    this.n = n / g; this.d = d / g;
  }
  static of(x) { return x instanceof R ? x : new R(x); }
  static parse(s) {
    s = String(s).replace(",", ".");
    if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) throw new MathError("number");
    const [i, f = ""] = s.split(".");
    return new R(BigInt((i || "0") + f), 10n ** BigInt(f.length));
  }
  add(o) { return new R(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new R(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new R(this.n * o.n, this.d * o.d); }
  div(o) { if (o.n === 0n) throw new MathError("div0"); return new R(this.n * o.d, this.d * o.n); }
  neg() { return new R(-this.n, this.d); }
  pow(k) { return k >= 0 ? new R(this.n ** BigInt(k), this.d ** BigInt(k)) : new R(this.d ** BigInt(-k), this.n ** BigInt(-k)); }
  isZero() { return this.n === 0n; }
  isOne() { return this.n === 1n && this.d === 1n; }
  isInt() { return this.d === 1n; }
  sign() { return this.n > 0n ? 1 : this.n < 0n ? -1 : 0; }
  eq(o) { return this.n === o.n && this.d === o.d; }
  sqrt() { const a = bsqrt(this.n), b = bsqrt(this.d); return a !== null && b !== null ? new R(a, b) : null; }
  toNumber() { return Number(this.n) / Number(this.d); }
  terminates() { let d = this.d; for (const p of [2n, 5n]) while (d % p === 0n) d /= p; return d === 1n; }
  toLatex() {
    if (this.d === 1n) return this.n.toString();
    const s = this.n < 0n ? "-" : "";
    return `${s}\\frac{${babs(this.n)}}{${this.d}}`;
  }
  toPlain() { return this.d === 1n ? this.n.toString() : `${this.n}/${this.d}`; }
  /** "0.75" for terminating fractions, else null. */
  decimal(maxDigits = 6) {
    if (this.d === 1n || !this.terminates()) return null;
    const s = this.toNumber().toFixed(maxDigits).replace(/0+$/, "").replace(/\.$/, "");
    return s;
  }
}
const ZERO = new R(0n), ONE = new R(1n);

// ---------------------------------------------------------------- polynomials (several letters, exact fractions)
const MAX_TERMS = 300;
function monoKey(m) { return m.map(([v, e]) => (e === 1 ? v : `${v}^${e}`)).join("*"); }
function monoMul(a, b) {
  const map = new Map(a);
  for (const [v, e] of b) map.set(v, (map.get(v) || 0) + e);
  return [...map].filter(([, e]) => e).sort((x, y) => (x[0] < y[0] ? -1 : 1));
}
const monoDeg = (m) => m.reduce((s, [, e]) => s + e, 0);

export class Poly {
  constructor(terms = new Map()) { this.terms = terms; } // key -> {m, c}
  static num(r) { const p = new Poly(); if (!r.isZero()) p.terms.set("", { m: [], c: r }); return p; }
  static v(name) { const p = new Poly(); p.terms.set(name, { m: [[name, 1]], c: ONE }); return p; }
  clone() { return new Poly(new Map([...this.terms].map(([k, t]) => [k, { m: t.m, c: t.c }]))); }
  addTerm(m, c) {
    const k = monoKey(m);
    const cur = this.terms.get(k);
    const nc = cur ? cur.c.add(c) : c;
    if (nc.isZero()) this.terms.delete(k); else this.terms.set(k, { m, c: nc });
    if (this.terms.size > MAX_TERMS) throw new MathError("too-big");
    return this;
  }
  add(o) { const p = this.clone(); for (const t of o.terms.values()) p.addTerm(t.m, t.c); return p; }
  neg() { const p = new Poly(); for (const t of this.terms.values()) p.addTerm(t.m, t.c.neg()); return p; }
  sub(o) { return this.add(o.neg()); }
  mul(o) {
    const p = new Poly();
    for (const a of this.terms.values()) for (const b of o.terms.values()) p.addTerm(monoMul(a.m, b.m), a.c.mul(b.c));
    return p;
  }
  scale(r) { const p = new Poly(); for (const t of this.terms.values()) p.addTerm(t.m, t.c.mul(r)); return p; }
  pow(k) {
    if (k > 12) throw new MathError("too-big");
    let p = Poly.num(ONE);
    for (let i = 0; i < k; i++) p = p.mul(this);
    return p;
  }
  isZero() { return this.terms.size === 0; }
  isConst() { return [...this.terms.keys()].every((k) => k === ""); }
  constValue() { return this.terms.get("")?.c || ZERO; }
  vars() { const s = new Set(); for (const t of this.terms.values()) for (const [v] of t.m) s.add(v); return [...s].sort(); }
  degree(v) {
    let d = 0;
    for (const t of this.terms.values()) d = Math.max(d, v ? (t.m.find(([x]) => x === v)?.[1] || 0) : monoDeg(t.m));
    return d;
  }
  /** Univariate coefficient of v^k (assumes only v appears). */
  coef(v, k) { const key = k === 0 ? "" : monoKey([[v, k]]); return this.terms.get(key)?.c || ZERO; }
  eq(o) { return this.sub(o).isZero(); }
  evalAt(v, r) {
    let total = ZERO;
    for (const t of this.terms.values()) {
      let c = t.c;
      for (const [x, e] of t.m) { if (x !== v) throw new MathError("vars"); c = c.mul(r.pow(e)); }
      total = total.add(c);
    }
    return total;
  }
  sorted() {
    const vars = this.vars();
    const exp = (m, v) => m.find(([x]) => x === v)?.[1] || 0;
    return [...this.terms.values()].sort((a, b) => {
      const d = monoDeg(b.m) - monoDeg(a.m);
      if (d) return d;
      for (const v of vars) { const e = exp(b.m, v) - exp(a.m, v); if (e) return e; } // a^2, ab, b^2
      return 0;
    });
  }
  termCount() { return this.terms.size; }
  toLatex() {
    if (this.isZero()) return "0";
    return joinSigned(this.sorted().map((t) => termLatex(t.m, t.c)));
  }
}

function monoLatex(m) { return m.map(([v, e]) => (e === 1 ? v : `${v}^{${e}}`)).join(""); }
function termLatex(m, c) {
  if (!m.length) return c.toLatex();
  const ml = monoLatex(m);
  if (c.isOne()) return ml;
  if (c.neg().isOne()) return `-${ml}`;
  if (c.isInt()) return `${c.n}${ml}`;
  const s = c.sign() < 0 ? "-" : "";
  return `${s}\\frac{${babs(c.n)}}{${c.d}}${ml}`;
}
/** Join pieces with + / − signs: ["25","-30","9"] -> "25 - 30 + 9". */
export function joinSigned(parts) {
  let out = "";
  parts.forEach((p, i) => {
    p = String(p).trim();
    if (i === 0) { out = p; return; }
    if (p.startsWith("-")) out += ` - ${p.slice(1).trim()}`;
    else out += ` + ${p}`;
  });
  return out;
}
const wrapIfSum = (p) => (p.termCount() > 1 ? `\\left(${p.toLatex()}\\right)` : p.toLatex());

// ---------------------------------------------------------------- text -> tokens -> tree
const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };

/** Make typed maths uniform: ² -> ^2, × -> *, − -> -, 2,5 -> 2.5 (French decimal comma). */
export function normalizeMath(s) {
  return String(s ?? "")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^${[...m].map((c) => SUP[c]).join("")}`)
    .replace(/[×·⋅∙✕]/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/[−–—‒]/g, "-")
    .replace(/\*\*/g, "^")
    .replace(/(\d),(\d)/g, "$1.$2");
}

/** Light LaTeX -> plain maths, used to read what the AI wrote. */
export function latexToPlain(s) {
  let t = String(s ?? "");
  for (let i = 0; i < 4; i++) t = t.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  return t
    .replace(/\\left|\\right|\\,|\\!|\\;|\\quad/g, "")
    .replace(/\\(cdot|times)/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\^\{([^{}]*)\}/g, "^($1)")
    .replace(/[{}]/g, "")
    .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, " ");
}

function tokenize(src) {
  const s = normalizeMath(src);
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const raw = s.slice(i, j);
      if (!/^\d*\.?\d+$/.test(raw)) throw new MathError("number");
      out.push({ t: "num", v: R.parse(raw), raw }); i = j; continue;
    }
    if (/[a-zA-Z]/.test(c)) { out.push({ t: "var", v: c }); i++; continue; }
    if ("+-*/^=()".includes(c)) { out.push({ t: c }); i++; continue; }
    if (c === "[" ) { out.push({ t: "(" }); i++; continue; }
    if (c === "]") { out.push({ t: ")" }); i++; continue; }
    throw new MathError("char");
  }
  return out;
}

function parseTokens(tokens) {
  let p = 0;
  const peek = () => tokens[p];
  const take = (t) => { if (tokens[p]?.t !== t) throw new MathError("syntax"); return tokens[p++]; };
  function expr() {
    let node = term();
    while (peek() && (peek().t === "+" || peek().t === "-")) {
      const op = tokens[p++].t;
      node = { type: op === "+" ? "add" : "sub", a: node, b: term() };
    }
    return node;
  }
  function term() {
    let node = unary();
    for (;;) {
      const t = peek();
      if (t && (t.t === "*" || t.t === "/")) { p++; node = { type: t.t === "*" ? "mul" : "div", a: node, b: unary() }; continue; }
      if (t && (t.t === "var" || t.t === "(")) { node = { type: "mul", a: node, b: power(), implicit: true }; continue; }
      if (t && t.t === "num" && (node.type === "paren" || (node.type === "pow" && node.a.type === "paren"))) throw new MathError("syntax");
      return node;
    }
  }
  function unary() {
    const t = peek();
    if (t && t.t === "-") { p++; return { type: "neg", a: unary() }; }
    if (t && t.t === "+") { p++; return unary(); }
    return power();
  }
  function power() {
    const base = atom();
    if (peek()?.t === "^") { p++; return { type: "pow", a: base, b: unary() }; }
    return base;
  }
  function atom() {
    const t = tokens[p++];
    if (!t) throw new MathError("syntax");
    if (t.t === "num") return { type: "num", v: t.v, raw: t.raw };
    if (t.t === "var") return { type: "var", name: t.v };
    if (t.t === "(") { const e = expr(); take(")"); return { type: "paren", a: e }; }
    throw new MathError("syntax");
  }
  const left = expr();
  let right = null;
  if (peek()?.t === "=") { p++; right = expr(); }
  if (p !== tokens.length) throw new MathError("syntax");
  return { left, right };
}

export function parse(src) { return parseTokens(tokenize(src)); }

export function toPoly(n) {
  switch (n.type) {
    case "num": return Poly.num(n.v);
    case "var": return Poly.v(n.name);
    case "paren": return toPoly(n.a);
    case "neg": return toPoly(n.a).neg();
    case "add": return toPoly(n.a).add(toPoly(n.b));
    case "sub": return toPoly(n.a).sub(toPoly(n.b));
    case "mul": return toPoly(n.a).mul(toPoly(n.b));
    case "div": {
      const d = toPoly(n.b);
      if (!d.isConst()) throw new MathError("rational-function");
      if (d.constValue().isZero()) throw new MathError("div0");
      return toPoly(n.a).scale(ONE.div(d.constValue()));
    }
    case "pow": {
      const e = toPoly(n.b);
      if (!e.isConst() || !e.constValue().isInt()) throw new MathError("exponent");
      const k = Number(e.constValue().n);
      const base = toPoly(n.a);
      if (k < 0) {
        if (!base.isConst()) throw new MathError("exponent");
        return Poly.num(base.constValue().pow(k));
      }
      return base.pow(k);
    }
    default: throw new MathError("syntax");
  }
}

const hasParen = (n) => !!n && (n.type === "paren" || hasParen(n.a) || hasParen(n.b));
const strip = (n) => (n.type === "paren" ? strip(n.a) : n);
const isAtom = (n) => n.type === "num" || n.type === "var" || n.type === "paren";

let DEC_COMMA = true; // French and German write 2,5
const decTex = (s) => (DEC_COMMA ? String(s).replace(".", "{,}") : String(s));
export function texOf(n) {
  switch (n.type) {
    case "num": return n.raw ? (DEC_COMMA ? n.raw.replace(".", "{,}") : n.raw) : n.v.toLatex();
    case "var": return n.name;
    case "paren": return `(${texOf(n.a)})`;
    case "neg": return `-${isAtom(n.a) || n.a.type === "pow" || n.a.type === "mul" ? texOf(n.a) : `(${texOf(n.a)})`}`;
    case "add": return `${texOf(n.a)} + ${texOf(n.b)}`;
    case "sub": return `${texOf(n.a)} - ${texOf(n.b)}`;
    case "mul": {
      const a = texOf(n.a), b = texOf(n.b);
      const tight = n.implicit || (n.b.type === "var" || n.b.type === "paren" || (n.b.type === "pow" && n.b.a.type !== "num"));
      return tight && !/^\d/.test(b) ? `${a}${b}` : `${a} \\cdot ${b}`;
    }
    case "div": return `\\frac{${texOf(strip(n.a))}}{${texOf(strip(n.b))}}`;
    case "pow": return `${isAtom(n.a) ? texOf(n.a) : `(${texOf(n.a)})`}^{${texOf(strip(n.b))}}`;
    default: return "?";
  }
}
/** Wrap a term in brackets when squaring it needs them: 2x -> (2x), x -> x, 5 -> 5. */
const sqTex = (n) => { const s = strip(n); return s.type === "num" || s.type === "var" ? texOf(s) : `(${texOf(s)})`; };
const hasVar = (n) => toPoly(n).vars().length > 0;

// ---------------------------------------------------------------- finding maths in a sentence
const OPS = /[+\-*/^=]/;
/**
 * Return the maths pieces of a message, longest first. Words are skipped; single letters next to numbers or
 * operators are variables. "Du coup si j'ai (5-3)^2 c'est égale à quoi ?" -> ["(5-3)^2"].
 */
export function findExpressions(text) {
  const s = normalizeMath(String(text ?? "").replace(/\$+/g, " "));
  // Mark which characters can belong to a formula.
  const n = s.length;
  const ok = new Array(n).fill(false);
  const isL = (c) => /[a-zA-Z]/.test(c || "");
  const isWordChar = (c) => /[\p{L}'’]/u.test(c || "");
  for (let i = 0; i < n; i++) {
    const c = s[i];
    if (/[0-9.()\[\]+\-*/^=\s]/.test(c)) { ok[i] = true; continue; }
    if (isL(c)) {
      let j = i; while (j < n && isWordChar(s[j])) j++;
      const word = s.slice(i, j);
      const before = s[i - 1] || " ", after = s[j] || " ";
      const glued = /[0-9()+\-*/^=]/.test(before) || /[0-9()+\-*/^=]/.test(after);
      if (/^[a-zA-Z]{1,3}$/.test(word) && (word.length === 1 || glued)) { for (let k = i; k < j; k++) ok[k] = true; }
      i = j - 1;
    }
  }
  const spans = [];
  let i = 0;
  while (i < n) {
    if (!ok[i]) { i++; continue; }
    let j = i; while (j < n && ok[j]) j++;
    spans.push(s.slice(i, j)); i = j;
  }
  const found = [];
  for (const span of spans) {
    // Two operands separated only by a space are two different things ("x et y", "il y a 3"): split there.
    const parts = span.split(/(?<=[0-9a-zA-Z])\s+(?=[0-9a-zA-Z])/);
    for (let part of parts) {
      part = part.trim().replace(/^[=+*/^.\s]+|[=+\-*/^.\s]+$/g, "");
      if (!part || !OPS.test(part.replace(/^-/, ""))) continue;
      if (!/[0-9a-zA-Z]/.test(part)) continue;
      // balance brackets that the sentence cut off
      const open = (part.match(/\(/g) || []).length, close = (part.match(/\)/g) || []).length;
      if (open !== close) part = part.replace(/^\(+(?=[^()]*$)/, "").replace(/\)+$/, (m) => (open < close ? m.slice(close - open) : m));
      let t = null;
      try { t = parse(part); toPoly(t.left); if (t.right) toPoly(t.right); found.push({ src: part, tree: t }); } catch (e) {
        if (t && e?.code === "div0") found.push({ src: part, tree: t }); // "5/0": maths, with a clear message
      }
    }
  }
  // Ignore lone dates/ranges like "5-3" written as text? Keep: they are maths in a maths question.
  return found.sort((a, b) => b.src.length - a.src.length);
}

// ---------------------------------------------------------------- words
const T = {
  fr: {
    idPlus: "On utilise l'identité remarquable $(a+b)^2 = a^2 + 2ab + b^2$, avec $a = {A}$ et $b = {B}$.",
    idMinus: "On utilise l'identité remarquable $(a-b)^2 = a^2 - 2ab + b^2$, avec $a = {A}$ et $b = {B}$.",
    idDiff: "On utilise l'identité remarquable $(a+b)(a-b) = a^2 - b^2$, avec $a = {A}$ et $b = {B}$.",
    replace: "On remplace $a$ et $b$ :", compute: "On calcule chaque terme :", reduce: "On réduit :",
    check: "Vérification sans l'identité :", result: "Résultat", verified: "✅ Calcul vérifié par l'app (pas par l'IA)",
    dist: "On développe avec la double distributivité (chaque terme de la 1re parenthèse multiplie chaque terme de la 2e) :",
    distSimple: "On développe (distributivité) :", expand: "On développe et on réduit :",
    factorCommon: "On met le facteur commun ${F}$ en évidence :",
    factorDiff: "3. C'est la forme $a^2 - b^2 = (a-b)(a+b)$ avec $a = {A}$ et $b = {B}$ :",
    factorSqPlus: "3. C'est la forme $a^2 + 2ab + b^2 = (a+b)^2$ avec $a = {A}$ et $b = {B}$ :",
    factorSqMinus: "3. C'est la forme $a^2 - 2ab + b^2 = (a-b)^2$ avec $a = {A}$ et $b = {B}$ :",
    recogSquares: "1. On repère deux carrés : ${A2} = ({A})^2$ et ${B2} = ({B})^2$. Donc $a = {A}$ et $b = {B}$.",
    recogMid: "2. On contrôle le terme du milieu (le double produit) : $2 \\cdot {A} \\cdot {B} = {M}$. C'est bien le terme du milieu, avec le signe {S} : on utilise $(a {S} b)^2$.",
    recogDiff: "2. Il n'y a que deux termes séparés par un « moins » : c'est une différence de deux carrés, $a^2 - b^2 = (a-b)(a+b)$.",
    checkExpand: "Vérification en redéveloppant :",
    factorRoots: "On cherche deux nombres dont la somme vaut ${S}$ et le produit ${P}$ : ce sont ${R1}$ et ${R2}$.",
    noFactor: "Cette expression ne se factorise pas avec des nombres rationnels.",
    moveSides: "On met les termes en ${X}$ à gauche et les nombres à droite :",
    expandFirst: "On développe d'abord :", divide: "On divise les deux côtés par ${K}$ :",
    oneSolution: "Solution", solutions: "Solutions", noSolution: "Aucune solution : on obtient ${E}$, ce qui est faux.",
    allSolutions: "Tous les nombres sont solutions : on obtient ${E}$, toujours vrai.",
    allZero: "On met tout du même côté :", zeroProduct: "Un produit est nul si l'un des facteurs est nul :",
    delta: "Discriminant : $\\Delta = b^2 - 4ac = {D}$.", deltaNeg: "Comme $\\Delta < 0$, il n'y a pas de solution réelle.",
    formula: "Formule : $x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$ :",
    verif: "Vérification : on remplace ${X}$ par ${V}$ :",
    commonDen: "On met au même dénominateur ({D}) :", calc: "Calcul :",
    right: "C'est juste ✅", wrong: "Ce n'est pas juste ❌ : ${L}$ vaut ${V}$.",
    same: "C'est bien le même résultat que ${E}$ : les deux valent ${V}$ ✅",
    notSame: "Attention : ce n'est pas le même résultat que ${E}$, qui vaut ${V}$.",
    simplify: "On réduit (on additionne les termes semblables) :",
    alsoFactor: "Forme factorisée :",
  },
  de: {
    idPlus: "Wir benutzen die binomische Formel $(a+b)^2 = a^2 + 2ab + b^2$ mit $a = {A}$ und $b = {B}$.",
    idMinus: "Wir benutzen die binomische Formel $(a-b)^2 = a^2 - 2ab + b^2$ mit $a = {A}$ und $b = {B}$.",
    idDiff: "Wir benutzen die binomische Formel $(a+b)(a-b) = a^2 - b^2$ mit $a = {A}$ und $b = {B}$.",
    replace: "Einsetzen:", compute: "Jeden Term ausrechnen:", reduce: "Zusammenfassen:",
    check: "Probe ohne Formel:", result: "Ergebnis", verified: "✅ Von der App nachgerechnet (nicht von der KI)",
    dist: "Ausmultiplizieren (jeder Term der 1. Klammer mal jeden Term der 2.):",
    distSimple: "Ausmultiplizieren:", expand: "Ausmultiplizieren und zusammenfassen:",
    factorCommon: "Gemeinsamen Faktor ${F}$ ausklammern:",
    factorDiff: "3. Das ist $a^2 - b^2 = (a-b)(a+b)$ mit $a = {A}$ und $b = {B}$:",
    factorSqPlus: "3. Das ist $a^2 + 2ab + b^2 = (a+b)^2$ mit $a = {A}$ und $b = {B}$:",
    factorSqMinus: "3. Das ist $a^2 - 2ab + b^2 = (a-b)^2$ mit $a = {A}$ und $b = {B}$:",
    recogSquares: "1. Wir finden zwei Quadrate: ${A2} = ({A})^2$ und ${B2} = ({B})^2$. Also $a = {A}$ und $b = {B}$.",
    recogMid: "2. Wir prüfen den mittleren Term (das doppelte Produkt): $2 \\cdot {A} \\cdot {B} = {M}$. Das ist der mittlere Term, mit dem Zeichen {S}: also $(a {S} b)^2$.",
    recogDiff: "2. Nur zwei Terme mit einem Minus dazwischen: eine Differenz von zwei Quadraten, $a^2 - b^2 = (a-b)(a+b)$.",
    checkExpand: "Kontrolle durch Ausmultiplizieren:",
    factorRoots: "Zwei Zahlen mit Summe ${S}$ und Produkt ${P}$: ${R1}$ und ${R2}$.",
    noFactor: "Dieser Ausdruck lässt sich mit rationalen Zahlen nicht faktorisieren.",
    moveSides: "Terme mit ${X}$ nach links, Zahlen nach rechts:",
    expandFirst: "Zuerst ausmultiplizieren:", divide: "Beide Seiten durch ${K}$ teilen:",
    oneSolution: "Lösung", solutions: "Lösungen", noSolution: "Keine Lösung: es bleibt ${E}$, das ist falsch.",
    allSolutions: "Jede Zahl ist eine Lösung: es bleibt ${E}$, das stimmt immer.",
    allZero: "Alles auf eine Seite:", zeroProduct: "Ein Produkt ist null, wenn ein Faktor null ist:",
    delta: "Diskriminante: $D = b^2 - 4ac = {D}$.", deltaNeg: "Da $D < 0$, gibt es keine reelle Lösung.",
    formula: "Formel: $x = \\dfrac{-b \\pm \\sqrt{D}}{2a}$:",
    verif: "Probe: ${X}$ durch ${V}$ ersetzen:",
    commonDen: "Gleichnamig machen (Nenner {D}):", calc: "Rechnung:",
    right: "Das stimmt ✅", wrong: "Das stimmt nicht ❌: ${L}$ ergibt ${V}$.",
    same: "Das ist dasselbe Ergebnis wie ${E}$: beide ergeben ${V}$ ✅",
    notSame: "Achtung: das ist nicht dasselbe wie ${E}$, das ${V}$ ergibt.",
    simplify: "Zusammenfassen (gleichartige Terme addieren):",
    alsoFactor: "Faktorisiert:",
  },
  en: {
    idPlus: "Use the special product $(a+b)^2 = a^2 + 2ab + b^2$ with $a = {A}$ and $b = {B}$.",
    idMinus: "Use the special product $(a-b)^2 = a^2 - 2ab + b^2$ with $a = {A}$ and $b = {B}$.",
    idDiff: "Use the special product $(a+b)(a-b) = a^2 - b^2$ with $a = {A}$ and $b = {B}$.",
    replace: "Substitute $a$ and $b$:", compute: "Work out each term:", reduce: "Simplify:",
    check: "Check without the formula:", result: "Result", verified: "✅ Checked by the app's calculator (not by the AI)",
    dist: "Expand: multiply each term of the 1st bracket by each term of the 2nd:",
    distSimple: "Expand (distribute):", expand: "Expand and simplify:",
    factorCommon: "Take out the common factor ${F}$:",
    factorDiff: "3. This is $a^2 - b^2 = (a-b)(a+b)$ with $a = {A}$ and $b = {B}$:",
    factorSqPlus: "3. This is $a^2 + 2ab + b^2 = (a+b)^2$ with $a = {A}$ and $b = {B}$:",
    factorSqMinus: "3. This is $a^2 - 2ab + b^2 = (a-b)^2$ with $a = {A}$ and $b = {B}$:",
    recogSquares: "1. Spot two squares: ${A2} = ({A})^2$ and ${B2} = ({B})^2$. So $a = {A}$ and $b = {B}$.",
    recogMid: "2. Check the middle term (twice the product): $2 \\cdot {A} \\cdot {B} = {M}$. That is the middle term, with the sign {S}: so it is $(a {S} b)^2$.",
    recogDiff: "2. Only two terms with a minus between them: a difference of two squares, $a^2 - b^2 = (a-b)(a+b)$.",
    checkExpand: "Check by expanding again:",
    factorRoots: "Find two numbers that add to ${S}$ and multiply to ${P}$: ${R1}$ and ${R2}$.",
    noFactor: "This expression does not factor with rational numbers.",
    moveSides: "Put the ${X}$ terms on the left and the numbers on the right:",
    expandFirst: "First expand:", divide: "Divide both sides by ${K}$:",
    oneSolution: "Solution", solutions: "Solutions", noSolution: "No solution: we get ${E}$, which is false.",
    allSolutions: "Every number is a solution: we get ${E}$, always true.",
    allZero: "Move everything to one side:", zeroProduct: "A product is zero when one of its factors is zero:",
    delta: "Discriminant: $\\Delta = b^2 - 4ac = {D}$.", deltaNeg: "Since $\\Delta < 0$, there is no real solution.",
    formula: "Formula: $x = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$:",
    verif: "Check: replace ${X}$ with ${V}$:",
    commonDen: "Common denominator ({D}):", calc: "Calculation:",
    right: "That's right ✅", wrong: "That's not right ❌: ${L}$ is ${V}$.",
    same: "That's the same result as ${E}$: both are ${V}$ ✅",
    notSame: "Careful: that's not the same as ${E}$, which is ${V}$.",
    simplify: "Simplify (add like terms):",
    alsoFactor: "Factored form:",
  },
};
function w(lang, key, vars = {}) {
  const s = (T[lang] || T.fr)[key] || T.en[key];
  return s.replace(/\{([A-Z]\w*)\}/g, (_, k) => vars[k] ?? "");
}

// ---------------------------------------------------------------- what does the student want?
const fold = (s) => String(s ?? "").toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "");
export function intentOf(text) {
  const f = fold(text);
  if (/factoris|factor|faktoris|ausklammer|mise? en evidence/.test(f)) return "factor";
  if (/develop|expand|ausmultiplizier|identit|remarquable|binomisch|special product/.test(f)) return "expand";
  if (/resou|resolu|solve|los(e|en|ung)|loes|equation|gleichung|trouve[rz]? x|find x|valeur de x|wert von x/.test(f)) return "solve";
  if (/simplifi|reduis|reduire|vereinfach|simplify/.test(f)) return "simplify";
  return null;
}
const COMPARE_WORDS = /egal|egale|fait|font|vaut|valent|equal|equals|gleich|ergibt|prof|teacher|lehrer|juste|correct|richtig|stimmt|right|=/;

// ---------------------------------------------------------------- the solvers
const nb = (t) => String(t).replace(/[{}\s]/g, "");
const disp = (tex) => `$$${tex}$$`;
const valTex = (r) => { const d = r.decimal(); return d && !r.isInt() ? `${r.toLatex()} = ${decTex(d)}` : r.toLatex(); };

function identity(tree, lang) {
  const n = strip(tree);
  // (A ± B)^2
  if (n.type === "pow" && n.a.type === "paren") {
    const e = toPoly(n.b);
    const base = strip(n.a);
    if (e.isConst() && e.constValue().eq(new R(2n)) && (base.type === "add" || base.type === "sub")) {
      const A = base.a, B = base.b, minus = base.type === "sub";
      const pa = toPoly(A), pb = toPoly(B);
      const a2 = pa.pow(2), ab2 = pa.mul(pb).scale(new R(2n)), b2 = pb.pow(2);
      const total = toPoly(n);
      const steps = [w(lang, minus ? "idMinus" : "idPlus", { A: texOf(A), B: texOf(B) })];
      const line1 = `${texOf(n)} = ${sqTex(A)}^2 ${minus ? "-" : "+"} 2 \\cdot ${sqTex(A)} \\cdot ${sqTex(B)} + ${sqTex(B)}^2`;
      const termsTex = joinSigned([wrapIfSum(a2), (minus ? "-" : "") + wrapIfSum(ab2), wrapIfSum(b2)]);
      steps.push(w(lang, "replace"), disp(line1));
      if (nb(line1.split(" = ")[1]) !== nb(termsTex)) steps.push(w(lang, "compute"), disp(`= ${termsTex}`));
      const totalTex = total.toLatex();
      if (nb(totalTex) !== nb(termsTex)) steps.push(disp(`= ${totalTex}`));
      if (total.isConst()) {
        const inner = toPoly(base);
        steps.push(w(lang, "check"), disp(`${texOf(n)} = (${inner.toLatex()})^2 = ${totalTex}`));
      }
      return { kind: "identity", method: `${minus ? "(a-b)^2 = a^2 - 2ab + b^2" : "(a+b)^2 = a^2 + 2ab + b^2"}, a = ${texOf(A)}, b = ${texOf(B)}`, inputTex: texOf(n), resultTex: totalTex, value: total, steps, chain: `${line1} = ${termsTex} = ${totalTex}` };
    }
  }
  // (A + B)(A - B)
  if (n.type === "mul" && n.a.type === "paren" && n.b.type === "paren") {
    const x = strip(n.a), y = strip(n.b);
    if ((x.type === "add" && y.type === "sub") || (x.type === "sub" && y.type === "add")) {
      const A = x.a, B = x.b;
      if (toPoly(A).eq(toPoly(y.a)) && toPoly(B).eq(toPoly(y.b))) {
        const pa = toPoly(A), pb = toPoly(B);
        const total = toPoly(n);
        const termsTex = joinSigned([wrapIfSum(pa.pow(2)), `-${wrapIfSum(pb.pow(2))}`]);
        const steps = [w(lang, "idDiff", { A: texOf(A), B: texOf(B) }), w(lang, "replace"),
          disp(`${texOf(n)} = ${sqTex(A)}^2 - ${sqTex(B)}^2`)];
        if (nb(`${sqTex(A)}^2 - ${sqTex(B)}^2`) !== nb(termsTex)) steps.push(w(lang, "compute"), disp(`= ${termsTex}`));
        const totalTex = total.toLatex();
        if (nb(totalTex) !== nb(termsTex)) steps.push(disp(`= ${totalTex}`));
        return { kind: "identity", method: `(a+b)(a-b) = a^2 - b^2, a = ${texOf(A)}, b = ${texOf(B)}`, inputTex: texOf(n), resultTex: totalTex, value: total, steps, chain: `${texOf(n)} = ${sqTex(A)}^2 - ${sqTex(B)}^2 = ${termsTex} = ${totalTex}` };
      }
    }
  }
  return null;
}

function sumTerms(n) { // top-level terms of a sum, with their signs
  n = strip(n);
  if (n.type === "add") return [...sumTerms(n.a), ...sumTerms(n.b)];
  if (n.type === "sub") return [...sumTerms(n.a), ...sumTerms(n.b).map((t) => ({ node: t.node, neg: !t.neg }))];
  return [{ node: n, neg: false }];
}

function expand(tree, lang) {
  const id = identity(tree, lang);
  if (id) return id;
  const n = strip(tree);
  const total = toPoly(n);
  const steps = [];
  let chain = texOf(n);
  if (n.type === "mul" && strip(n.a).type !== "mul") {
    const ta = sumTerms(n.a), tb = sumTerms(n.b);
    if (ta.length * tb.length > 1 && ta.length * tb.length <= 9) {
      const prods = [];
      for (const x of ta) for (const y of tb) {
        const p = toPoly(x.node).mul(toPoly(y.node));
        prods.push(((x.neg !== y.neg) ? p.neg() : p));
      }
      const prodTex = joinSigned(prods.map((p) => (p.termCount() > 1 ? `(${p.toLatex()})` : p.toLatex())));
      steps.push(w(lang, ta.length > 1 && tb.length > 1 ? "dist" : "distSimple"), disp(`${texOf(n)} = ${prodTex}`));
      chain += ` = ${prodTex}`;
      if (prodTex !== total.toLatex()) { steps.push(w(lang, "reduce"), disp(`= ${total.toLatex()}`)); chain += ` = ${total.toLatex()}`; }
      return { kind: "expand", inputTex: texOf(n), resultTex: total.toLatex(), value: total, steps, chain };
    }
  }
  steps.push(w(lang, "expand"), disp(`${texOf(n)} = ${total.toLatex()}`));
  return { kind: "expand", inputTex: texOf(n), resultTex: total.toLatex(), value: total, steps, chain: `${chain} = ${total.toLatex()}` };
}

// ---- factoring
function monoSqrt(t) { // sqrt of one term c·m, or null
  if (t.c.sign() < 0) return null;
  const c = t.c.sqrt(); if (!c) return null;
  if (t.m.some(([, e]) => e % 2)) return null;
  return { m: t.m.map(([v, e]) => [v, e / 2]), c };
}
const termPoly = (t) => { const p = new Poly(); p.addTerm(t.m, t.c); return p; };
function bigLcm(a, b) { return (a / bgcd(a, b)) * b; }

function commonFactor(p) {
  const ts = p.sorted();
  let g = 0n, l = 1n;
  for (const t of ts) { g = bgcd(g, t.c.n); l = bigLcm(l, t.c.d); }
  let c = new R(g, l);
  if (ts[0].c.sign() < 0) c = c.neg();
  // smallest power of each letter present in every term
  const vars = p.vars();
  const m = [];
  for (const v of vars) {
    let min = Infinity;
    for (const t of ts) min = Math.min(min, t.m.find(([x]) => x === v)?.[1] || 0);
    if (min > 0) m.push([v, min]);
  }
  const f = new Poly(); f.addTerm(m, c);
  return f;
}
function divideByMonomial(p, f) {
  const [ft] = f.terms.values();
  const q = new Poly();
  for (const t of p.terms.values()) {
    const m = t.m.map(([v, e]) => [v, e - (ft.m.find(([x]) => x === v)?.[1] || 0)]).filter(([, e]) => e);
    q.addTerm(m, t.c.div(ft.c));
  }
  return q;
}
const isTrivial = (f) => { const [t] = f.terms.values(); return f.termCount() === 1 && !t.m.length && t.c.isOne(); };

/** Factor without the common factor: returns {tex, steps} or null. */
function factorCore(p, lang) {
  const ts = p.sorted();
  if (ts.length === 2) {
    let [a, b] = ts;
    if (a.c.sign() < 0 && b.c.sign() > 0) [a, b] = [b, a]; // 25 - x^2 = (5 - x)(5 + x)
    if (a.c.sign() > 0 && b.c.sign() < 0) {
      const ra = monoSqrt(a), rb = monoSqrt({ m: b.m, c: b.c.neg() });
      if (ra && rb) {
        const A = termLatex(ra.m, ra.c), B = termLatex(rb.m, rb.c);
        const A2 = termLatex(a.m, a.c), B2 = termLatex(b.m, b.c.neg());
        return { tex: `(${A} - ${B})(${A} + ${B})`, steps: [w(lang, "recogSquares", { A, B, A2, B2 }), w(lang, "recogDiff"), w(lang, "factorDiff", { A, B })] };
      }
    }
  }
  if (ts.length === 3) {
    for (const [i, j, k] of [[0, 2, 1], [0, 1, 2], [1, 2, 0]]) {
      const ra = monoSqrt(ts[i]), rb = monoSqrt(ts[j]);
      if (!ra || !rb) continue;
      const mid = termPoly(ts[k]);
      const twoAB = termPoly({ m: ra.m, c: ra.c }).mul(termPoly({ m: rb.m, c: rb.c })).scale(new R(2n));
      const A = termLatex(ra.m, ra.c), B = termLatex(rb.m, rb.c);
      const A2 = termLatex(ts[i].m, ts[i].c), B2 = termLatex(ts[j].m, ts[j].c), M = twoAB.toLatex();
      if (mid.eq(twoAB)) return { tex: `(${A} + ${B})^2`, steps: [w(lang, "recogSquares", { A, B, A2, B2 }), w(lang, "recogMid", { A, B, M, S: "+" }), w(lang, "factorSqPlus", { A, B })] };
      if (mid.eq(twoAB.neg())) return { tex: `(${A} - ${B})^2`, steps: [w(lang, "recogSquares", { A, B, A2, B2 }), w(lang, "recogMid", { A, B, M, S: "-" }), w(lang, "factorSqMinus", { A, B })] };
    }
  }
  const vars = p.vars();
  if (vars.length === 1 && p.degree() === 2) {
    const x = vars[0];
    const a = p.coef(x, 2), b = p.coef(x, 1), c = p.coef(x, 0);
    const D = b.mul(b).sub(new R(4n).mul(a).mul(c));
    const sd = D.sqrt();
    if (sd) {
      let r1 = b.neg().sub(sd).div(a.mul(new R(2n))), r2 = b.neg().add(sd).div(a.mul(new R(2n)));
      const absCmp = (u, v) => { const au = u.sign() < 0 ? u.neg() : u, av = v.sign() < 0 ? v.neg() : v; return au.sub(av).sign() || u.sub(v).sign(); };
      if (absCmp(r1, r2) > 0) [r1, r2] = [r2, r1]; // (x + 2)(x + 3), (x - 2)(x - 3)
      const lin = (r) => (r.isZero() ? x : joinSigned([x, r.neg().toLatex()]));
      const lead = a.isOne() ? "" : a.neg().isOne() ? "-" : a.toLatex();
      if (a.isOne()) return { tex: `(${lin(r1)})(${lin(r2)})`, steps: [w(lang, "factorRoots", { S: b.toLatex(), P: c.toLatex(), R1: r1.neg().toLatex(), R2: r2.neg().toLatex() })], roots: [r1, r2] };
      const steps = [wx(lang, "deltaFactor"), disp(`\\Delta = ${wrapR(b)}^2 - 4 \\cdot ${wrapR(a)} \\cdot ${wrapR(c)} = ${D.toLatex()} \\quad x_1 = ${r1.toLatex()} \\quad x_2 = ${r2.toLatex()}`)];
      let tex = `${lead}(${lin(r1)})(${lin(r2)})`;
      // integer coefficients: write 2(x - 1/2)(x - 3) as (2x - 1)(x - 3)
      const k = a.isInt() && b.isInt() && c.isInt() ? a.div(new R(r1.d * r2.d)) : null;
      if (k && k.isInt() && (r1.d !== 1n || r2.d !== 1n)) {
        const fac = (r) => (r.isZero() ? x : joinSigned([`${r.d === 1n ? "" : r.d}${x}`, new R(-r.n).toLatex()]));
        const kk = k.isOne() ? "" : k.neg().isOne() ? "-" : k.toLatex();
        steps.push(disp(`${tex} = ${kk}(${fac(r1)})(${fac(r2)})`));
        tex = `${kk}(${fac(r1)})(${fac(r2)})`;
      }
      return { tex, steps, roots: [r1, r2] };
    }
  }
  return null;
}

function factor(tree, lang) {
  const n = strip(tree);
  const p = toPoly(n);
  if (p.isConst() || p.termCount() < 2) return null;
  const steps = [];
  let f = commonFactor(p);
  let rest = p;
  let pre = "";
  if (f.toLatex() === "-1" && p.termCount() === 2 && factorCore(p, lang)) f = commonFactor(toPoly({ type: "num", v: new R(1n) }));
  if (!isTrivial(f)) {
    rest = divideByMonomial(p, f);
    pre = f.toLatex() === "-1" ? "-" : f.toLatex();
    steps.push(w(lang, "factorCommon", { F: f.toLatex() }), disp(`${p.toLatex()} = ${pre}(${rest.toLatex()})`));
  }
  const core = factorCore(rest, lang);
  let result;
  if (core) {
    steps.push(...core.steps);
    result = `${pre}${core.tex}`;
    steps.push(disp(`${p.toLatex()} = ${result}`));
    if (/recog/.test(JSON.stringify(core.steps)) || core.steps.some((x) => /\(a-b\)\(a\+b\)|\(a[+-]b\)\^2/.test(x))) steps.push(w(lang, "checkExpand"), disp(`${result} = ${p.toLatex()} \\; \\checkmark`));
  } else if (pre) {
    result = `${pre}(${rest.toLatex()})`;
  } else {
    steps.push(w(lang, "noFactor"));
    return { kind: "factor", inputTex: texOf(n), resultTex: p.toLatex(), value: p, steps, chain: `${p.toLatex()}`, noFactor: true };
  }
  return { kind: "factor", inputTex: texOf(n), resultTex: result, value: p, steps, chain: `${p.toLatex()} = ${result}` };
}

// ---- equations
function substitute(n, x, r) {
  if (!n) return n;
  if (n.type === "var" && n.name === x) {
    const num = { type: "num", v: r.sign() < 0 ? r.neg() : r, raw: r.isInt() ? babs(r.n).toString() : null };
    const node = r.isInt() ? num : { type: "paren", a: { type: "div", a: { type: "num", v: new R(babs(r.n)), raw: babs(r.n).toString() }, b: { type: "num", v: new R(r.d), raw: r.d.toString() } } };
    return r.sign() < 0 ? { type: "paren", a: { type: "neg", a: node } } : node;
  }
  const out = { ...n };
  if (n.a) out.a = substitute(n.a, x, r);
  if (n.b) out.b = substitute(n.b, x, r);
  if (n.type === "mul" && out.implicit && (out.b.type === "num" || out.b.type === "paren")) out.implicit = false;
  return out;
}

function solve(tree, lang) {
  const L = toPoly(tree.left), Rr = toPoly(tree.right);
  const P = L.sub(Rr);
  const vars = [...new Set([...L.vars(), ...Rr.vars()])];
  const lhsTex = texOf(tree.left), rhsTex = texOf(tree.right);
  if (vars.length !== 1) return null;
  const x = vars[0];
  const deg = P.degree(x);
  const steps = [];
  const needExpand = L.toLatex() !== lhsTex.replace(/\s/g, "") && /[()]/.test(lhsTex + rhsTex);
  if (needExpand) steps.push(w(lang, "expandFirst"), disp(`${L.toLatex()} = ${Rr.toLatex()}`));
  if (deg === 0) {
    const e = `${P.constValue().toLatex()} = 0`;
    return { kind: "solve", inputTex: `${lhsTex} = ${rhsTex}`, resultTex: P.isZero() ? "\\mathbb{R}" : "\\emptyset", steps: [...steps, w(lang, P.isZero() ? "allSolutions" : "noSolution", { E: P.isZero() ? "0 = 0" : e })], solutions: P.isZero() ? "all" : [], chain: `${lhsTex} = ${rhsTex} \\Rightarrow ${P.isZero() ? "\\text{every number}" : "\\text{no solution}"}` };
  }
  if (deg === 1) {
    const l1 = L.coef(x, 1), l0 = L.coef(x, 0), r1 = Rr.coef(x, 1), r0 = Rr.coef(x, 0);
    const k = l1.sub(r1), rhs = r0.sub(l0);
    const leftParts = [termLatex([[x, 1]], l1)];
    if (!r1.isZero()) leftParts.push(termLatex([[x, 1]], r1.neg()));
    const rightParts = [r0.toLatex()];
    if (!l0.isZero()) rightParts.push(l0.neg().toLatex());
    steps.push(w(lang, "moveSides", { X: x }));
    if (leftParts.length > 1 || rightParts.length > 1) steps.push(disp(`${joinSigned(leftParts)} = ${joinSigned(rightParts)}`));
    steps.push(disp(`${termLatex([[x, 1]], k)} = ${rhs.toLatex()}`));
    const sol = rhs.div(k);
    if (!k.isOne()) steps.push(w(lang, "divide", { K: k.toLatex() }), disp(`${x} = ${k.isInt() && rhs.isInt() ? `\\frac{${rhs.toLatex()}}{${k.toLatex()}} = ` : ""}${valTex(sol)}`));
    const lv = L.evalAt(x, sol), rv = Rr.evalAt(x, sol);
    const and = lang === "de" ? "und" : lang === "en" ? "and" : "et";
    const sub = (t) => texOf(substitute(t, x, sol));
    const isNum = (t) => strip(t).type === "num";
    steps.push(w(lang, "verif", { X: x, V: sol.toLatex() }),
      disp(isNum(tree.right) ? `${sub(tree.left)} = ${lv.toLatex()} \\ \\checkmark`
        : `${sub(tree.left)} = ${lv.toLatex()} \\quad\\text{${and}}\\quad ${sub(tree.right)} = ${rv.toLatex()} \\ \\checkmark`));
    return { kind: "solve", inputTex: `${lhsTex} = ${rhsTex}`, resultTex: `${x} = ${sol.toLatex()}`, solutions: [sol], steps, chain: `${lhsTex} = ${rhsTex} \\Rightarrow ${x} = ${sol.toLatex()}` };
  }
  if (deg === 2 && P.vars().length === 1) {
    steps.push(w(lang, "allZero"), disp(`${P.toLatex()} = 0`));
    const a = P.coef(x, 2), b = P.coef(x, 1), c = P.coef(x, 0);
    const D = b.mul(b).sub(new R(4n).mul(a).mul(c));
    let core = null;
    try { core = factorCore(P, lang); } catch { core = null; }
    let sols;
    if (core && D.sqrt()) {
      steps.push(...core.steps, disp(`${core.tex} = 0`), w(lang, "zeroProduct"));
      const r1 = b.neg().sub(D.sqrt()).div(a.mul(new R(2n))), r2 = b.neg().add(D.sqrt()).div(a.mul(new R(2n)));
      sols = r1.eq(r2) ? [r1] : [r1, r2].sort((u, v) => u.sub(v).sign());
    } else {
      steps.push(w(lang, "delta", { D: `${wrapR(b)}^2 - 4 \\cdot ${wrapR(a)} \\cdot ${wrapR(c)} = ${D.toLatex()}` }));
      if (D.sign() < 0) {
        steps.push(w(lang, "deltaNeg"));
        return { kind: "solve", inputTex: `${lhsTex} = ${rhsTex}`, resultTex: "\\emptyset", solutions: [], steps, chain: `${lhsTex} = ${rhsTex}: \\Delta = ${D.toLatex()} < 0 \\Rightarrow \\text{no real solution}` };
      }
      const sd = D.sqrt();
      if (sd) {
        const r1 = b.neg().sub(sd).div(a.mul(new R(2n))), r2 = b.neg().add(sd).div(a.mul(new R(2n)));
        sols = r1.eq(r2) ? [r1] : [r1, r2].sort((u, v) => u.sub(v).sign());
        steps.push(w(lang, "formula"));
      } else {
        const s = Math.sqrt(D.toNumber());
        const x1 = (-b.toNumber() - s) / (2 * a.toNumber()), x2 = (-b.toNumber() + s) / (2 * a.toNumber());
        const exact = radicalRoots(a, b, D, x);
        steps.push(w(lang, "formula"), disp(exact));
        const [lo, hi] = [x1, x2].sort((u, v) => u - v);
        steps.push(disp(`${x}_1 \\approx ${round(lo)} \\quad ${x}_2 \\approx ${round(hi)}`));
        return { kind: "solve", inputTex: `${lhsTex} = ${rhsTex}`, resultTex: exact, solutions: [lo, hi], approx: true, steps, chain: `${lhsTex} = ${rhsTex} \\Rightarrow ${exact}` };
      }
    }
    const solTex = sols.length === 1 ? `${x} = ${sols[0].toLatex()}` : sols.map((s, i) => `${x}_${i + 1} = ${s.toLatex()}`).join(" \\quad ");
    steps.push(disp(solTex));
    return { kind: "solve", inputTex: `${lhsTex} = ${rhsTex}`, resultTex: solTex, solutions: sols, steps, chain: `${lhsTex} = ${rhsTex} \\Rightarrow ${solTex}` };
  }
  return null;
}
/** x = (-b ± √D) / 2a written simply: √8 -> 2√2, fractions reduced. D is not a perfect square here. */
function radicalRoots(a, b, D, x) {
  // write D = num/den, √D = √(num·den)/den
  let inside = D.n * D.d; const outDen = D.d;
  let k = 1n;
  for (let f = 2n; f * f <= inside; f++) while (inside % (f * f) === 0n) { inside /= f * f; k *= f; }
  // x = (-b ± (k/outDen)√inside) / 2a
  const twoA = a.mul(new R(2n));
  const p = b.neg().div(twoA);          // rational part
  const q = new R(k, outDen).div(twoA); // coefficient of √inside
  const qa = q.sign() < 0 ? q.neg() : q;
  const rad = `${qa.isOne() ? "" : qa.isInt() ? qa.toLatex() : qa.toLatex()}\\sqrt{${inside}}`;
  return p.isZero() ? `${x} = \\pm ${rad}` : `${x} = ${p.toLatex()} \\pm ${rad}`;
}
const wrapR = (r) => (r.sign() < 0 || !r.isInt() ? `(${r.toLatex()})` : r.toLatex());
const round = (v) => decTex(String(Math.round(v * 1000) / 1000));

// ---- numbers
function evaluate(tree, lang) {
  const n = strip(tree);
  const id = identity(tree, lang);
  if (id) return id;
  const v = toPoly(n).constValue();
  const steps = [];
  const terms = sumTerms(n);
  const fracs = terms.map((t) => { try { return { r: toPoly(t.node).constValue(), neg: t.neg, node: t.node }; } catch { return null; } });
  const hasDiv = (x) => !!x && (x.type === "div" || hasDiv(x.a) || hasDiv(x.b));
  const hasFrac = fracs.every(Boolean) && fracs.length > 1 && fracs.some((f) => !f.r.isInt()) && hasDiv(n);
  if (hasFrac) {
    const den = fracs.reduce((l, f) => bigLcm(l, f.r.d), 1n);
    const parts = fracs.map((f) => { const r = f.neg ? f.r.neg() : f.r; const num = r.n * (den / r.d); return `${num < 0n ? "-" : ""}\\frac{${babs(num)}}{${den}}`; });
    steps.push(w(lang, "commonDen", { D: den.toString() }), disp(`${texOf(n)} = ${joinSigned(parts)} = ${v.toLatex()}`));
  } else {
    steps.push(w(lang, "calc"), disp(`${texOf(n)} = ${v.toLatex()}`));
  }
  const d = v.decimal();
  if (d && !v.isInt()) steps.push(disp(`${v.toLatex()} = ${decTex(d)}`));
  else if (!v.isInt()) steps.push(disp(`${v.toLatex()} \\approx ${round(v.toNumber())}`));
  return { kind: "evaluate", inputTex: texOf(n), resultTex: v.toLatex(), value: Poly.num(v), steps, chain: `${texOf(n)} = ${v.toLatex()}` };
}

function checkEquality(tree, lang) { // "25 - 30 + 9 = 4": no letters, is it true?
  const lv = toPoly(tree.left).constValue(), rv = toPoly(tree.right).constValue();
  const ok = lv.eq(rv);
  const steps = [disp(`${texOf(tree.left)} = ${lv.toLatex()}`), ok ? w(lang, "right") : w(lang, "wrong", { L: texOf(tree.left), V: lv.toLatex() })];
  return { kind: "check", inputTex: `${texOf(tree.left)} = ${texOf(tree.right)}`, resultTex: lv.toLatex(), value: Poly.num(lv), correct: ok, steps, chain: `${texOf(tree.left)} = ${lv.toLatex()}` };
}

// ---------------------------------------------------------------- v0.4: inequalities, systems, |x|, trigonometry
const TX = {
  fr: {
    ineqMove: "On met tout du même côté :", ineqDiv: "On divise par ${K}${F} :", flip: " (nombre négatif : on **inverse** le sens de l'inégalité)",
    ineqAll: "Tous les nombres réels sont solutions.", ineqNone: "Aucun nombre n'est solution.",
    signTable: "Tableau des signes ($a = {A}$, le trinôme a le signe de $a$ à l'extérieur des racines) :",
    roots: "Racines (zéros) du trinôme :", doubleRoot: "Racine double : ${R}$.",
    noRootsSign: "$\\Delta < 0$ : pas de racine, le trinôme a toujours le signe de $a$ (${S}$).",
    sysStart: "On numérote les équations et on élimine une inconnue (méthode de combinaison, comme le pivot de Gauss) :",
    sysOp: "On remplace ${L}$ par ${OP}$ :", sysBack: "On remonte (substitution) :", sysNone: "Les équations se contredisent ({E}) : le système n'a **aucune solution**.",
    sysInf: "Une équation devient $0 = 0$ : le système a **une infinité de solutions**.", sysCheck: "Vérification dans chaque équation :",
    absCases: "Une valeur absolue vaut ${C}$ si ce qu'il y a dedans vaut ${C}$ **ou** ${NC}$ :", absNeg: "Une valeur absolue n'est jamais négative : **aucune solution**.",
    trigConv: "Conversion : ${D}$ correspond à ${RAD}$.", trigReduce: "Angle associé : ${A} = {B}$, donc ${F}({A}) = {S}{F}({REF})$.",
    trigTable: "Valeur remarquable : ${F}({REF}) = {V}$.", trigUndef: "$\\tan$ n'est pas définie ici, car $\\cos({A}) = 0$.",
    toRad: "Pour passer des degrés aux radians, on multiplie par $\\dfrac{\\pi}{180}$ :", toDeg: "Pour passer des radians aux degrés, on multiplie par $\\dfrac{180}{\\pi}$ :",
    deltaFactor: "On calcule le discriminant et les racines, puis $ax^2+bx+c = a(x-x_1)(x-x_2)$ :",
    solutionSet: "Ensemble des solutions", result: "Résultat",
  },
  en: {
    ineqMove: "Move everything to one side:", ineqDiv: "Divide by ${K}${F}:", flip: " (a negative number: **reverse** the inequality sign)",
    ineqAll: "Every real number is a solution.", ineqNone: "No number is a solution.",
    signTable: "Sign table ($a = {A}$; outside the roots the quadratic has the sign of $a$):",
    roots: "Roots (zeros) of the quadratic:", doubleRoot: "Double root: ${R}$.",
    noRootsSign: "$\\Delta < 0$: no root, the quadratic always has the sign of $a$ (${S}$).",
    sysStart: "Number the equations and eliminate one unknown at a time (elimination, as in Gaussian elimination):",
    sysOp: "Replace ${L}$ with ${OP}$:", sysBack: "Back-substitute:", sysNone: "The equations contradict each other ({E}): the system has **no solution**.",
    sysInf: "One equation becomes $0 = 0$: the system has **infinitely many solutions**.", sysCheck: "Check in every equation:",
    absCases: "An absolute value equals ${C}$ when what is inside equals ${C}$ **or** ${NC}$:", absNeg: "An absolute value is never negative: **no solution**.",
    trigConv: "Conversion: ${D}$ is ${RAD}$.", trigReduce: "Related angle: ${A} = {B}$, so ${F}({A}) = {S}{F}({REF})$.",
    trigTable: "Exact value: ${F}({REF}) = {V}$.", trigUndef: "$\\tan$ is not defined here, because $\\cos({A}) = 0$.",
    toRad: "Degrees to radians: multiply by $\\dfrac{\\pi}{180}$:", toDeg: "Radians to degrees: multiply by $\\dfrac{180}{\\pi}$:",
    deltaFactor: "Work out the discriminant and the roots, then $ax^2+bx+c = a(x-x_1)(x-x_2)$:",
    solutionSet: "Solution set", result: "Result",
  },
};
TX.de = { ...TX.en,
  ineqMove: "Alles auf eine Seite:", ineqDiv: "Durch ${K}${F} teilen:", flip: " (negative Zahl: Ungleichheitszeichen **umdrehen**)",
  ineqAll: "Jede reelle Zahl ist eine Lösung.", ineqNone: "Keine Zahl ist eine Lösung.",
  sysNone: "Die Gleichungen widersprechen sich ({E}): **keine Lösung**.", sysInf: "Eine Gleichung wird $0 = 0$: **unendlich viele Lösungen**.",
  absNeg: "Ein Betrag ist nie negativ: **keine Lösung**.", solutionSet: "Lösungsmenge", result: "Ergebnis" };
function wx(lang, key, vars = {}) {
  const s = (TX[lang] || TX.fr)[key] ?? TX.en[key];
  return s.replace(/\{([A-Z]\w*)\}/g, (_, k) => vars[k] ?? "");
}
const FR_INT = (lang) => lang !== "en"; // French/Swiss notation ]a ; b[ , English (a, b)
function interval(lang, lo, hi, loIn, hiIn) {
  const a = lo === null ? "-\\infty" : lo, b = hi === null ? "+\\infty" : hi;
  if (FR_INT(lang)) return `${loIn && lo !== null ? "[" : "]"}${a} \\, ; ${b}${hiIn && hi !== null ? "]" : "["}`;
  return `${loIn && lo !== null ? "[" : "("}${a}, ${b}${hiIn && hi !== null ? "]" : ")"}`;
}
const REL = { "<": "<", ">": ">", "<=": "\\leq", ">=": "\\geq" };
const FLIP = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };
const holds = (sign, op) => (op === "<" ? sign < 0 : op === ">" ? sign > 0 : op === "<=" ? sign <= 0 : sign >= 0);

/** Pull "left OP right" out of a sentence: letters count only when they stand alone (x, y), not inside words. */
function grabAround(s, i, j) {
  const okc = (k) => {
    const c = s[k];
    if (c === undefined) return false;
    if (/[0-9.()+\-*/^\s]/.test(c)) return true;
    if (/[a-zA-Z]/.test(c)) return !/[\p{L}]/u.test(s[k - 1] || " ") && !/[\p{L}]/u.test(s[k + 1] || " ");
    return false;
  };
  let a = i; while (a > 0 && okc(a - 1)) a--;
  let b = j; while (b < s.length && okc(b)) b++;
  return [s.slice(a, i).trim(), s.slice(j, b).trim()];
}
function cleanSide(t) { return t.replace(/^[+*/^.\s]+|[+\-*/^.\s]+$/g, "").trim(); }

function solveInequality(question, lang) {
  const s = normalizeMath(question).replace(/≤|=<|⩽/g, "<=").replace(/≥|=>|⩾/g, ">=");
  const m = s.match(/<=|>=|<|>/);
  if (!m) return null;
  const op = m[0];
  let [l, r] = grabAround(s, m.index, m.index + op.length);
  l = cleanSide(l); r = cleanSide(r);
  if (!l || !r) return null;
  let L, Rr, tl, tr;
  try { tl = parse(l).left; tr = parse(r).left; L = toPoly(tl); Rr = toPoly(tr); } catch { return null; }
  const P = L.sub(Rr);
  const vars = P.vars();
  if (vars.length !== 1) return null;
  const x = vars[0];
  const deg = P.degree(x);
  const inputTex = `${texOf(tl)} ${REL[op]} ${texOf(tr)}`;
  const steps = [];
  const base = { kind: "ineq", inputTex, value: null, labelKey: "solutionSet" };
  if (deg === 1) {
    const k = P.coef(x, 1), c = P.coef(x, 0).neg();
    steps.push(wx(lang, "ineqMove"), disp(`${termLatex([[x, 1]], k)} ${REL[op]} ${c.toLatex()}`));
    const v = c.div(k);
    const op2 = k.sign() < 0 ? FLIP[op] : op;
    if (!k.isOne()) steps.push(wx(lang, "ineqDiv", { K: k.toLatex(), F: k.sign() < 0 ? wx(lang, "flip") : "" }), disp(`${x} ${REL[op2]} ${valTex(v)}`));
    const vt = v.toLatex();
    const set = op2 === "<" || op2 === "<=" ? interval(lang, null, vt, false, op2 === "<=") : interval(lang, vt, null, op2 === ">=", false);
    steps.push(disp(`S = ${set}`));
    return { ...base, steps, resultTex: `${x} ${REL[op2]} ${vt}`, finalTex: `S = ${set}`, chain: `${inputTex} \\Leftrightarrow ${x} ${REL[op2]} ${vt}` };
  }
  if (deg === 2) {
    const a = P.coef(x, 2), b = P.coef(x, 1), c = P.coef(x, 0);
    steps.push(wx(lang, "ineqMove"), disp(`${P.toLatex()} ${REL[op]} 0`));
    const D = b.mul(b).sub(new R(4n).mul(a).mul(c));
    steps.push(w(lang, "delta", { D: `${wrapR(b)}^2 - 4 \\cdot ${wrapR(a)} \\cdot ${wrapR(c)} = ${D.toLatex()}` }));
    const sa = a.sign();
    let set;
    if (D.sign() < 0) {
      steps.push(wx(lang, "noRootsSign", { S: sa > 0 ? "+" : "-" }));
      set = holds(sa, op) ? "\\mathbb{R}" : "\\emptyset";
      steps.push(holds(sa, op) ? wx(lang, "ineqAll") : wx(lang, "ineqNone"));
    } else {
      let r1, r2, t1, t2, n1, n2;
      const sd = D.sqrt();
      if (sd) {
        r1 = b.neg().sub(sd).div(a.mul(new R(2n))); r2 = b.neg().add(sd).div(a.mul(new R(2n)));
        if (r1.sub(r2).sign() > 0) [r1, r2] = [r2, r1];
        t1 = r1.toLatex(); t2 = r2.toLatex(); n1 = r1.toNumber(); n2 = r2.toNumber();
      } else {
        const sq = Math.sqrt(D.toNumber());
        const ex = radicalRoots(a, b, D, x).replace(/^.*= /, ""); // "p \pm q\sqrt{n}"
        const [p, q] = ex.includes("\\pm") ? ex.split(" \\pm ") : ["", ex.replace("\\pm ", "")];
        const lo = (-b.toNumber() - sq) / (2 * a.toNumber()), hi = (-b.toNumber() + sq) / (2 * a.toNumber());
        n1 = Math.min(lo, hi); n2 = Math.max(lo, hi);
        t1 = p ? `${p} - ${q}` : `-${q}`; t2 = p ? `${p} + ${q}` : q;
      }
      if (n1 === n2) {
        steps.push(wx(lang, "doubleRoot", { R: `${x} = ${t1}` }));
        // a(x - r)^2: sign of a everywhere except 0 at r
        if (op === "<" || op === ">") set = holds(sa, op) ? `\\mathbb{R} \\setminus \\{${t1}\\}` : "\\emptyset";
        else set = holds(sa, op) ? "\\mathbb{R}" : `\\{${t1}\\}`;
      } else {
        steps.push(wx(lang, "roots"), disp(`${x}_1 = ${t1} \\quad ${x}_2 = ${t2}` + (sd ? "" : ` \\quad (${x}_1 \\approx ${round(n1)},\\ ${x}_2 \\approx ${round(n2)})`)));
        const sg = (v) => (v > 0 ? "+" : "−");
        steps.push(wx(lang, "signTable", { A: a.toLatex() }),
          `| $${x}$ | $-\\infty$ | | $${t1}$ | | $${t2}$ | | $+\\infty$ |\n|---|---|---|---|---|---|---|---|\n| $${P.toLatex()}$ | | ${sg(sa)} | 0 | ${sg(-sa)} | 0 | ${sg(sa)} | |`);
        const strict = op === "<" || op === ">";
        if (holds(sa, op)) set = `${interval(lang, null, t1, false, !strict)} \\cup ${interval(lang, t2, null, !strict, false)}`;
        else set = interval(lang, t1, t2, !strict, !strict);
      }
    }
    steps.push(disp(`S = ${set}`));
    return { ...base, steps, resultTex: set, finalTex: `S = ${set}`, chain: `${inputTex} \\Leftrightarrow S = ${set}` };
  }
  return null;
}

/** Linear systems with 2 or 3 unknowns, by elimination. eqs = [{tree}] */
function solveSystem(eqs, lang) {
  const rows = [];
  let vars = new Set();
  for (const e of eqs) {
    const P = toPoly(e.tree.left).sub(toPoly(e.tree.right));
    if (P.degree() > 1) return null;
    P.vars().forEach((v) => vars.add(v));
    rows.push({ P, tree: e.tree });
  }
  vars = [...vars].sort((p, q) => ("xyzabc".indexOf(p) + 10) % 16 - ("xyzabc".indexOf(q) + 10) % 16 || p.localeCompare(q));
  const n = vars.length;
  if (n < 2 || n > 3 || rows.length !== n) return null;
  // row: coefficients [..] = rhs
  let M = rows.map(({ P }) => [...vars.map((v) => P.coef(v, 1)), P.coef(vars[0], 0).neg()]);
  const eqTex = (row) => {
    const parts = vars.map((v, i) => (row[i].isZero() ? null : termLatex([[v, 1]], row[i]))).filter(Boolean);
    return `${parts.length ? joinSigned(parts) : "0"} = ${row[n].toLatex()}`;
  };
  const sysTex = (MM) => `\\begin{cases} ${MM.map((r, i) => `${eqTex(r)} & (${i + 1})`).join(" \\\\ ")} \\end{cases}`;
  const steps = [wx(lang, "sysStart"), disp(sysTex(M))];
  const inputTex = rows.map((r) => `${texOf(r.tree.left)} = ${texOf(r.tree.right)}`).join(" ; ");
  const fail = (key, E = "") => ({ kind: "system", inputTex, value: null, steps: [...steps, wx(lang, key, { E })], resultTex: key === "sysNone" ? "\\emptyset" : "", finalTex: "", noFinal: true, chain: `${inputTex}: ${key === "sysNone" ? "no solution" : "infinitely many solutions"}` });
  for (let col = 0; col < n; col++) {
    let piv = -1;
    for (let r = col; r < n; r++) if (!M[r][col].isZero()) { piv = r; break; }
    if (piv < 0) continue;
    if (piv !== col) [M[piv], M[col]] = [M[col], M[piv]];
    for (let r = col + 1; r < n; r++) {
      if (M[r][col].isZero()) continue;
      const a = M[col][col], b = M[r][col];
      // (r) <- a·(r) − b·(col): integer multipliers, school style
      M[r] = M[r].map((v, k) => a.mul(v).sub(b.mul(M[col][k])));
      let g = M[r].reduce((acc, v) => (v.isInt() ? bgcd(acc, v.n) : 1n), 0n) || 1n;
      if (M[r].find((v) => !v.isZero())?.sign() < 0) g = -g; // keep the first coefficient positive
      if (g !== 1n) M[r] = M[r].map((v) => v.div(new R(g)));
      const fa = a.isOne() ? "" : `${wrapR(a)} \\cdot `, fb = b.sign() < 0 ? `+ ${b.neg().isOne() ? "" : `${b.neg().toLatex()} \\cdot `}` : `- ${b.isOne() ? "" : `${b.toLatex()} \\cdot `}`;
      steps.push(wx(lang, "sysOp", { L: `(${r + 1})`, OP: `${fa}(${r + 1}) ${fb}(${col + 1})${g !== 1n ? `\\ (\\div ${g < 0n ? `(${g})` : g})` : ""}` }), disp(sysTex(M)));
    }
  }
  for (let r = 0; r < n; r++) {
    if (M[r].slice(0, n).every((v) => v.isZero())) return M[r][n].isZero() ? fail("sysInf") : fail("sysNone", `0 = ${M[r][n].toLatex()}`);
  }
  const sol = new Array(n);
  const back = [];
  for (let r = n - 1; r >= 0; r--) {
    let rhs = M[r][n];
    for (let k = r + 1; k < n; k++) rhs = rhs.sub(M[r][k].mul(sol[k]));
    sol[r] = rhs.div(M[r][r]);
    back.push(`${vars[r]} = ${sol[r].toLatex()}`);
  }
  steps.push(wx(lang, "sysBack"), disp(back.join(" \\quad ")));
  const check = rows.map(({ tree }) => {
    let lt = tree.left, rt = tree.right;
    vars.forEach((v, i) => { lt = substitute(lt, v, sol[i]); rt = substitute(rt, v, sol[i]); });
    return `${texOf(lt)} = ${toPoly(lt).constValue().toLatex()} \\ \\checkmark`;
  });
  steps.push(wx(lang, "sysCheck"), disp(`\\begin{gathered} ${check.join(" \\\\ ")} \\end{gathered}`));
  const res = `(${sol.map((s) => s.toLatex()).join(FR_INT(lang) ? " \\, ; " : ", ")})`;
  const named = vars.map((v, i) => `${v} = ${sol[i].toLatex()}`).join(" \\quad ");
  return { kind: "system", inputTex, value: null, steps, resultTex: named, finalTex: `(${vars.join(FR_INT(lang) ? " \\, ; " : ", ")}) = ${res}`, labelKey: "solutionSet", solutions: sol, vars, chain: `${inputTex} \\Rightarrow ${named}` };
}

function solveAbs(question, lang) {
  const s = normalizeMath(question);
  const m = s.match(/\|([^|]+)\|\s*=\s*([-+]?[\d.]+(?:\s*\/\s*\d+)?)/);
  if (!m) return null;
  let inner, c;
  try { inner = parse(m[1].trim()).left; c = toPoly(parse(m[2]).left).constValue(); } catch { return null; }
  const P = toPoly(inner);
  const vars = P.vars();
  if (vars.length !== 1 || P.degree(vars[0]) !== 1) return null;
  const x = vars[0];
  const inputTex = `\\left|${texOf(inner)}\\right| = ${c.toLatex()}`;
  if (c.sign() < 0) return { kind: "abs", inputTex, value: null, steps: [wx(lang, "absNeg")], resultTex: "\\emptyset", finalTex: "S = \\emptyset", labelKey: "solutionSet", solutions: [], chain: `${inputTex} \\Rightarrow S = \\emptyset` };
  const k = P.coef(x, 1), b = P.coef(x, 0);
  const steps = [wx(lang, "absCases", { C: c.toLatex(), NC: c.neg().toLatex() })];
  const sols = [];
  const cases = c.isZero() ? [c] : [c, c.neg()];
  for (const cc of cases) {
    const v = cc.sub(b).div(k);
    sols.push(v);
    steps.push(disp(`${texOf(inner)} = ${cc.toLatex()} \\Rightarrow ${termLatex([[x, 1]], k)} = ${cc.sub(b).toLatex()} \\Rightarrow ${x} = ${v.toLatex()}`));
  }
  sols.sort((p, q) => p.sub(q).sign());
  const set = `\\{${sols.map((v) => v.toLatex()).join(FR_INT(lang) ? " \\, ; " : ", ")}\\}`;
  return { kind: "abs", inputTex, value: null, steps, resultTex: set, finalTex: `S = ${set}`, labelKey: "solutionSet", solutions: sols, chain: `${inputTex} \\Rightarrow S = ${set}` };
}

// ---- trigonometry: exact values at multiples of 30° and 45°
const SQ = { "0": "0", "1/2": "\\frac{1}{2}", "r2/2": "\\frac{\\sqrt{2}}{2}", "r3/2": "\\frac{\\sqrt{3}}{2}", "1": "1" };
const FIRST = { 0: ["0", "1"], 30: ["1/2", "r3/2"], 45: ["r2/2", "r2/2"], 60: ["r3/2", "1/2"], 90: ["1", "0"] };
const TAN = { 0: "0", 30: "\\frac{\\sqrt{3}}{3}", 45: "1", 60: "\\sqrt{3}" };
function radTex(deg) { // degrees (integer) -> k\pi/n
  if (deg === 0) return "0";
  const r = new R(BigInt(deg), 180n);
  const num = r.n, den = r.d;
  const top = num === 1n ? "\\pi" : num === -1n ? "-\\pi" : `${num}\\pi`;
  return den === 1n ? top : `${num < 0n ? "-" : ""}\\frac{${babs(num) === 1n ? "" : babs(num)}\\pi}{${den}}`;
}
function parseAngle(raw) { // -> {deg, tex} or null
  let t = raw.replace(/\s+/g, "").replace(/π/g, "pi");
  let m = t.match(/^(-?\d+)(?:°|deg|degres?|degrees?)?$/);
  if (m) return { deg: Number(m[1]), tex: `${m[1]}^\\circ`, unit: "deg" };
  m = t.match(/^(-?)(\d*)\*?pi(?:\/(\d+))?$/) || t.match(/^(-?)\(?(\d*)\*?pi\)?\/(\d+)$/);
  if (m) {
    const k = Number(m[2] || 1) * (m[1] ? -1 : 1), n = Number(m[3] || 1);
    const deg = (180 * k) / n;
    if (!Number.isInteger(deg)) return null;
    return { deg, tex: radTex(deg), unit: "rad" };
  }
  return null;
}
function trigValue(question, lang) {
  const s = normalizeMath(question).replace(/π/g, "pi");
  const m = s.match(/\b(sin|cos|tan|tg)\s*\(?\s*(-?\s*\d*\s*\*?\s*pi\s*(?:\/\s*\d+)?|-?\s*\d+\s*(?:°|deg\w*)?)\s*\)?/i);
  if (!m) return null;
  const f = m[1].toLowerCase() === "tg" ? "tan" : m[1].toLowerCase();
  const ang = parseAngle(m[2]);
  if (!ang || ang.deg % 15 !== 0) return null;
  const d = ((ang.deg % 360) + 360) % 360;
  let ref, sgnS = 1, sgnC = 1, rel;
  if (d <= 90) { ref = d; rel = null; } else if (d <= 180) { ref = 180 - d; sgnC = -1; rel = `180^\\circ - ${ref}^\\circ`; } else if (d < 270) { ref = d - 180; sgnS = -1; sgnC = -1; rel = `180^\\circ + ${ref}^\\circ`; } else { ref = 360 - d; sgnS = -1; rel = `360^\\circ - ${ref}^\\circ`; }
  if (FIRST[ref] === undefined) return null;
  const steps = [];
  const fx = `\\${f}`;
  if (ang.unit === "rad") steps.push(wx(lang, "trigConv", { D: ang.tex, RAD: `${ang.deg}^\\circ` }));
  else steps.push(wx(lang, "trigConv", { D: `${ang.deg}^\\circ`, RAD: radTex(ang.deg) }));
  const A = `${ang.deg}^\\circ`;
  if (d !== ang.deg) steps.push(disp(`${A} = ${d}^\\circ + ${(ang.deg - d) / 360} \\cdot 360^\\circ \\Rightarrow ${fx}(${A}) = ${fx}(${d}^\\circ)`));
  let sign = f === "sin" ? sgnS : f === "cos" ? sgnC : sgnS * sgnC;
  if (rel) steps.push(wx(lang, "trigReduce", { A: `${d}^\\circ`, B: rel, F: fx, S: sign < 0 ? "-" : "", REF: `${ref}^\\circ` }));
  let v;
  if (f === "tan") {
    if (ref === 90) { steps.push(wx(lang, "trigUndef", { A })); return { kind: "trig", inputTex: `${fx}(${ang.tex})`, value: null, steps, resultTex: "", noFinal: true, chain: `${fx}(${ang.tex}) undefined` }; }
    v = TAN[ref];
  } else v = SQ[FIRST[ref][f === "sin" ? 0 : 1]];
  steps.push(wx(lang, "trigTable", { F: fx, REF: `${ref}^\\circ`, V: v }));
  const val = v === "0" ? "0" : `${sign < 0 ? "-" : ""}${v}`;
  return { kind: "trig", inputTex: `${fx}(${ang.tex})`, value: null, steps, resultTex: val, chain: `${fx}(${ang.tex}) = ${val}` };
}
function convertAngle(question, lang) {
  const s = normalizeMath(question).replace(/π/g, "pi");
  const f = fold(s);
  if (!/radian|degre|degree|grad|°|\bpi\b|\brad\b/.test(f) || !/conver|en radian|in radian|en degre|in degree|rad\b|in grad|en rad/.test(f)) return null;
  let m = s.match(/(-?\d+(?:\.\d+)?)\s*(?:°|deg\w*|degr\w*)/i);
  if (m && /radian|\brad\b/.test(f)) {
    const deg = R.parse(m[1].replace("-", ""));
    const r = deg.div(new R(180n));
    const sg = m[1].startsWith("-") ? "-" : "";
    const tex = r.isOne() ? "\\pi" : r.isInt() ? `${r.toLatex()}\\pi` : `\\frac{${r.n === 1n ? "" : r.n}\\pi}{${r.d}}`;
    return { kind: "convert", inputTex: `${sg}${m[1].replace("-", "")}^\\circ`, value: null, steps: [wx(lang, "toRad"), disp(`${sg}${m[1].replace("-", "")}^\\circ \\cdot \\frac{\\pi}{180} = ${sg}${tex} \\approx ${sg}${round(r.toNumber() * Math.PI)}`)], resultTex: `${sg}${tex}\\ \\text{rad}`, chain: `${m[1]}° = ${sg}${tex} rad` };
  }
  m = s.match(/(-?)\s*(\d*)\s*\*?\s*pi\s*(?:\/\s*(\d+))?/i);
  if (m && /degre|degree|°/.test(f)) {
    const k = new R(BigInt(m[2] || 1), BigInt(m[3] || 1));
    const deg = k.mul(new R(180n));
    const sg = m[1] ? "-" : "";
    const tex = `${sg}${k.isOne() ? "\\pi" : k.isInt() ? `${k.toLatex()}\\pi` : `\\frac{${k.n === 1n ? "" : k.n}\\pi}{${k.d}}`}`;
    return { kind: "convert", inputTex: tex, value: null, steps: [wx(lang, "toDeg"), disp(`${tex} \\cdot \\frac{180^\\circ}{\\pi} = ${sg}${deg.toLatex()}^\\circ`)], resultTex: `${sg}${deg.toLatex()}^\\circ`, chain: `${tex} = ${sg}${deg.toLatex()}°` };
  }
  return null;
}

/** New v0.4 solvers, tried before the classic ones. */
function solveExtra(question, found, lang) {
  const tries = [() => solveAbs(question, lang), () => convertAngle(question, lang), () => trigValue(question, lang)];
  if (/[<>≤≥⩽⩾]/.test(question)) tries.unshift(() => solveInequality(question, lang));
  const eqs = found.filter((f) => f.tree.right && (hasVar(f.tree.left) || hasVar(f.tree.right)));
  if (eqs.length >= 2) {
    const uniq = []; for (const e of eqs) if (!uniq.some((u) => u.src === e.src)) uniq.push(e);
    const nq = normalizeMath(question);
    uniq.sort((p, q) => nq.indexOf(p.src) - nq.indexOf(q.src)); // keep the student's order
    tries.unshift(() => solveSystem(uniq.slice(0, 3), lang) || solveSystem(uniq.slice(0, 2), lang));
  }
  for (const t of tries) { try { const r = t(); if (r) return r; } catch { /* next */ } }
  return null;
}

/**
 * Main entry. Returns null when there is no maths we can verify.
 * prev = the result of the previous maths question ({inputTex, value}) so "my teacher says it's 25-30+9" can be compared.
 */
export function solveMath(question, { lang = "fr", prev = null } = {}) {
  DEC_COMMA = lang !== "en";
  // v0.5.3: a system of linear inequalities ("2x-1>3 et x+4<=9") → solved with the interval intersection
  try { const sys = solveInequalitySystem(question, lang); if (sys) { sys.src = question; return sys; } } catch { /* not a system */ }
  let found;
  try { found = findExpressions(question); } catch { found = []; }
  const extra = solveExtra(question, found, lang);
  if (extra) { extra.src = question; return extra; }
  if (!found.length) return null;
  const intent = intentOf(question);
  for (const { src, tree } of found) {
    let res = null;
    try {
      const anyVar = hasVar(tree.left) || (tree.right && hasVar(tree.right));
      if (tree.right) res = anyVar ? solve(tree, lang) : checkEquality(tree, lang);
      else if (!anyVar) res = evaluate(tree.left, lang);
      else if (intent === "factor") res = factor(tree.left, lang);
      else {
        const n = strip(tree.left);
        const isExpanded = sumTerms(n).every((t) => !hasParen(t.node));
        if (isExpanded && intent !== "expand") {
          const p = toPoly(n);
          const steps = [];
          if (p.toLatex() !== texOf(n)) steps.push(w(lang, "simplify"), disp(`${texOf(n)} = ${p.toLatex()}`));
          let f = null;
          try { f = factor(n, lang); } catch { f = null; }
          if (f && !f.noFactor) steps.push(w(lang, "alsoFactor"), ...f.steps.filter((s) => !s.startsWith("$$")), disp(`${p.toLatex()} = ${f.resultTex}`));
          if (!steps.length) continue;
          const changed = nb(p.toLatex()) !== nb(texOf(n));
          res = { kind: f && !f.noFactor ? "factor" : "simplify", inputTex: changed ? texOf(n) : p.toLatex(), resultTex: f && !f.noFactor ? f.resultTex : p.toLatex(), value: p, steps,
            chain: dedupeChain(`${texOf(n)} = ${p.toLatex()}${f && !f.noFactor ? ` = ${f.resultTex}` : ""}`) };
        } else res = expand(tree.left, lang);
      }
    } catch (e) { if (e?.code === "div0") return { kind: "error", error: "div0", src, steps: [lang === "de" ? "Division durch null ist nicht definiert." : lang === "en" ? "Division by zero is not defined." : "La division par zéro n'est pas définie."], inputTex: src, resultTex: "", chain: "" }; res = null; }
    if (!res) continue;
    res.src = src;
    // Follow-up: compare with the previous result when the student says "my teacher says it's …"
    if (prev?.value && res.value && prev.value.isConst?.() && res.value.isConst() && (res.kind === "evaluate" || res.kind === "check") && COMPARE_WORDS.test(fold(question))) {
      const same = prev.value.eq(res.value);
      res.steps.push(w(lang, same ? "same" : "notSame", { E: prev.inputTex, V: prev.value.toLatex() }));
      res.comparedWith = { inputTex: prev.inputTex, same };
    }
    return res;
  }
  return null;
}

/** The verified answer as Markdown (KaTeX for formulas). */
export function renderSolution(res, lang = "fr") {
  if (!res) return "";
  const lines = [`**${w(lang, "verified")}**`, ...res.steps];
  if (res.finalTex || res.noFinal) {
    if (res.finalTex) lines.push(`**${wx(lang, res.labelKey || "result")} :** $${res.finalTex}$`.replace(" :", lang === "fr" ? " :" : ":"));
  } else if (["trig", "convert"].includes(res.kind)) {
    lines.push(`**${w(lang, "result")} :** $${res.inputTex} = ${res.resultTex}$`.replace(" :", lang === "fr" ? " :" : ":"));
  } else if (res.resultTex && res.kind !== "check" && res.kind !== "error" && !res.noFactor) {
    const label = res.kind === "solve" ? (res.solutions?.length > 1 ? w(lang, "solutions") : w(lang, "oneSolution")) : w(lang, "result");
    const final = res.kind === "solve" ? res.resultTex : `${res.inputTex} = ${res.resultTex}`;
    lines.push(`**${label} :** $${final}$`.replace(" :", lang === "fr" ? " :" : ":"));
  }
  return lines.join("\n\n");
}

/** Short plain summary for the AI prompt and the chat history. */
function dedupeChain(c) {
  const parts = String(c).split(" = ");
  return parts.filter((x, i) => i === 0 || nb(x) !== nb(parts[i - 1])).join(" = ");
}
export function factsFor(res) {
  if (!res) return "";
  const parts = [dedupeChain(res.chain || `${res.inputTex} = ${res.resultTex}`)];
  if (res.method) parts.unshift(`method: ${res.method}`);
  if (res.comparedWith) parts.push(`${res.comparedWith.same ? "same as" : "different from"} ${res.comparedWith.inputTex}`);
  return parts.filter(Boolean).join("; ");
}

/**
 * Does the AI's text contradict the verified result? Looks at every "a = b" it wrote:
 *  - a number equality that is false (5 - 3 = 3);
 *  - the student's expression set equal to something different;
 *  - for equations, "x = value" with a value that is not a solution.
 */
export function contradicts(text, res) {
  if (!res || !text) return false;
  const plain = normalizeMath(latexToPlain(text));
  const chains = plain.split(/\n|;|,(?!\d)|\.(?!\d)|\?|!|:/).map((s) => s.trim()).filter((s) => s.includes("="));
  const target = res.value || null;
  for (const raw of chains) {
    const exprs = raw.split("=").map((s) => s.trim());
    if (exprs.length < 2) continue;
    const polys = exprs.map((e) => {
      const f = findExpressions(e).find((x) => !x.tree.right) || (() => { try { const t = parse(e); return t.right ? null : { tree: t }; } catch { return null; } })();
      try { return f ? toPoly(f.tree.left) : null; } catch { return null; }
    });
    for (let i = 0; i + 1 < polys.length; i++) {
      const a = polys[i], b = polys[i + 1];
      if (!a || !b) continue;
      if (a.isConst() && b.isConst() && !a.eq(b)) return true;
      if (target && !target.isConst() && a.eq(target) && !b.eq(target) && b.vars().every((v) => target.vars().includes(v))) return true;
      if (target && target.isConst() && res.kind !== "solve" && a.eq(toPolySafe(res.inputTex)) && !b.eq(target)) return true;
    }
    if (res.kind === "solve" && Array.isArray(res.solutions) && !res.approx) {
      const re = /(^|[^a-zA-Z0-9_])([a-zA-Z])\s*=\s*(-?\s*\d+(?:\.\d+)?(?:\s*\/\s*\d+)?)(?![\d.]|\s*[a-zA-Z+\-*^(])/g;
      for (const m of raw.replace(/_\d/g, "").matchAll(re)) {
        try {
          const v = toPoly(parse(m[3]).left).constValue();
          if (res.solutions.length && !res.solutions.some((s) => s.eq(v))) return true;
        } catch { /* ignore */ }
      }
    }
  }
  return false;
}
function toPolySafe(tex) {
  try { return toPoly(parse(latexToPlain(tex)).left); } catch { return null; }
}
