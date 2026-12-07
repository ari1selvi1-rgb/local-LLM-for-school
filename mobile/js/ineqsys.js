// v0.5.3: systems of linear inequalities in one unknown, solved by the app with every step ("checked by the app").
// "résous 2x-1>3 et x+4<=9", "{2x-1>3; x+4≤9}", "solve x+1<0 and 3x>=6", "1 < 2x+3 <= 7".
// Exact fractions; no eval (the page's security policy forbids it anyway).

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
class Q {
  constructor(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); this.n = n / g; this.d = d / g; }
  static of(x) { if (Number.isInteger(x)) return new Q(x); const s = String(x); const k = (s.split(".")[1] || "").length; return new Q(Math.round(x * 10 ** k), 10 ** k); }
  add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return this.add(o.neg()); }
  mul(o) { return new Q(this.n * o.n, this.d * o.d); }
  div(o) { if (!o.n) throw new Error("div0"); return new Q(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  cmp(o) { return Math.sign(this.n * o.d - o.n * this.d); }
  isZero() { return this.n === 0; }
  tex() { return this.d === 1 ? String(this.n) : `${this.n < 0 ? "-" : ""}\\frac{${Math.abs(this.n)}}{${this.d}}`; }
}
// linear form a·x + b
const L = (a, b) => ({ a, b });
const lin = {
  add: (p, q) => L(p.a.add(q.a), p.b.add(q.b)),
  sub: (p, q) => L(p.a.sub(q.a), p.b.sub(q.b)),
  mul: (p, q) => { if (!p.a.isZero() && !q.a.isZero()) throw new Error("nonlinear"); return L(p.a.mul(q.b).add(q.a.mul(p.b)), p.b.mul(q.b)); },
  div: (p, q) => { if (!q.a.isZero()) throw new Error("nonlinear"); return L(p.a.div(q.b), p.b.div(q.b)); },
};
function parseSide(src, v) {
  const s = src.replace(/\s+/g, "").replace(/[−–]/g, "-").replace(/×|·/g, "*").replace(/÷|:/g, "/").replace(/,/g, ".");
  let i = 0;
  const peek = () => s[i];
  function atom() {
    const c = peek();
    if (c === "(") { i++; const e = expr(); if (s[i] !== ")") throw new Error("paren"); i++; return e; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/);
    if (m) { i += m[0].length; let q = L(new Q(0), Q.of(Number(m[0]))); if (s[i] === v || s[i] === "(") q = lin.mul(q, atom()); return q; }
    if (c === v) { i++; return L(new Q(1), new Q(0)); }
    throw new Error("token");
  }
  function unary() { if (peek() === "-") { i++; return lin.sub(L(new Q(0), new Q(0)), unary()); } if (peek() === "+") { i++; return unary(); } return atom(); }
  function term() { let p = unary(); for (;;) { if (peek() === "*") { i++; p = lin.mul(p, unary()); } else if (peek() === "/") { i++; p = lin.div(p, unary()); } else if (peek() === "(" || peek() === v) p = lin.mul(p, unary()); else return p; } }
  function expr() { let p = term(); for (;;) { if (peek() === "+") { i++; p = lin.add(p, term()); } else if (peek() === "-") { i++; p = lin.sub(p, term()); } else return p; } }
  const r = expr();
  if (i !== s.length || !s.length) throw new Error("trailing");
  return r;
}
const OPS = { "<": "<", ">": ">", "<=": "\\leq", ">=": "\\geq", "≤": "\\leq", "≥": "\\geq", "=<": "\\leq", "=>": "\\geq" };
const norm = (op) => ({ "≤": "<=", "≥": ">=", "=<": "<=", "=>": ">=" }[op] || op);
const flip = (op) => ({ "<": ">", ">": "<", "<=": ">=", ">=": "<=" }[op]);
const linTex = (p, v) => {
  const a = p.a, b = p.b;
  let t = a.isZero() ? "" : a.cmp(new Q(1)) === 0 ? v : a.cmp(new Q(-1)) === 0 ? `-${v}` : `${a.tex()}${v}`;
  if (!b.isZero() || !t) t += t ? (b.cmp(new Q(0)) < 0 ? ` - ${b.neg().tex()}` : ` + ${b.tex()}`) : b.tex();
  return t;
};

const T = {
  fr: { title: "Système d'inéquations : on résout chaque inéquation, puis on garde la partie commune (intersection).", ineq: (k) => `**Inéquation ${k}**`,
    move: "On met les termes en $V$ à gauche et les nombres à droite :", divide: (c) => `On divise par $${c}$ :`, divideNeg: (c) => `On divise par $${c}$, un nombre **négatif** : **le sens change** :`,
    always: "Toujours vraie : tous les réels conviennent.", never: "Jamais vraie : aucune solution.", inter: "**Intersection** (les $V$ qui vérifient toutes les inéquations) :",
    empty: "Les intervalles n'ont **rien en commun** : le système n'a **aucune solution**.", check: (x) => `Vérification avec $V = ${x}$ (dans la solution) :`, ok: "vrai ✓", result: "Solution du système" },
  de: { title: "Ungleichungssystem: jede Ungleichung einzeln lösen, dann den gemeinsamen Teil (Schnittmenge) behalten.", ineq: (k) => `**Ungleichung ${k}**`,
    move: "Terme mit $V$ nach links, Zahlen nach rechts:", divide: (c) => `Durch $${c}$ teilen:`, divideNeg: (c) => `Durch $${c}$ teilen, eine **negative** Zahl: **das Zeichen dreht sich um**:`,
    always: "Immer wahr: alle reellen Zahlen.", never: "Nie wahr: keine Lösung.", inter: "**Schnittmenge** (die $V$, die alle Ungleichungen erfüllen):",
    empty: "Die Intervalle haben **nichts gemeinsam**: das System hat **keine Lösung**.", check: (x) => `Probe mit $V = ${x}$ (in der Lösung):`, ok: "wahr ✓", result: "Lösung des Systems" },
  en: { title: "System of inequalities: solve each inequality, then keep the common part (intersection).", ineq: (k) => `**Inequality ${k}**`,
    move: "Unknown terms to the left, numbers to the right:", divide: (c) => `Divide by $${c}$:`, divideNeg: (c) => `Divide by $${c}$, a **negative** number: **the sign flips**:`,
    always: "Always true: every real number works.", never: "Never true: no solution.", inter: "**Intersection** (the values of $V$ that satisfy every inequality):",
    empty: "The intervals have **nothing in common**: the system has **no solution**.", check: (x) => `Check with $V = ${x}$ (inside the solution):`, ok: "true ✓", result: "Solution of the system" },
};
const disp = (t) => `$$${t}$$`;

/** Find ≥ 2 inequalities in one unknown in the question. Returns [{left, op, right, src}] or null. */
export function findInequalities(question) {
  const q = String(question || "").replace(/[−–]/g, "-").replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/\\leq?/g, "<=").replace(/\\geq?/g, ">=");
  const parts = q.split(/\s*(?:;|\n|\bet\b|\band\b|\bund\b|\bsowie\b|\{|\}|\\begin\{cases\}|\\end\{cases\}|\\\\|,(?=\s*[-+(\d]*\s*[a-z]?\s*[-+*/\d( ]*[<>]))\s*/i);
  const out = [];
  const piece = /([-+*/().,\d a-z²]*[a-z\d)])\s*(<=|>=|=<|=>|<|>)\s*([-+*/().,\d a-z]*[a-z\d)])(?:\s*(<=|>=|=<|=>|<|>)\s*([-+*/().,\d a-z]*[a-z\d)]))?/i;
  const clean = (x) => x.replace(/^(?:\s*[a-z]{2,}\b\s*)+/i, "").replace(/(?:\s+[a-z]{2,}\b)+\s*$/i, "").trim();
  for (const raw of parts) {
    if (/[\^²³]|sqrt|√|\|/.test(raw) && /[<>]/.test(raw)) return null; // not linear: not for this solver
    const m = raw.match(piece);
    if (!m) continue;
    const [a, b] = [clean(m[1]), clean(m[3])];
    if (!a || !b) continue;
    out.push({ left: a, op: norm(m[2]), right: b });
    if (m[4] && clean(m[5])) out.push({ left: b, op: norm(m[4]), right: clean(m[5]) });
  }
  if (out.length < 2) return null;
  const vars = new Set(out.flatMap((e) => `${e.left} ${e.right}`.match(/[a-z]/gi) || []));
  if (vars.size !== 1) return null;
  if (out.some((e) => !/[a-z]/i.test(`${e.left}${e.right}`))) return null;
  return out;
}

/** Solve; returns a mathengine-style result or null when this is not a system we handle. */
export function solveInequalitySystem(question, lang = "fr") {
  const found = findInequalities(question);
  if (!found) return null;
  const v = [...new Set(found.flatMap((e) => `${e.left} ${e.right}`.match(/[a-z]/gi) || []))][0];
  const t = T[lang] || T.fr;
  const V = (s) => s.replace(/\$V\$/g, `$${v}$`).replace(/\$V = /g, `$${v} = `);
  const steps = [t.title];
  const sets = [];
  let parsed;
  try { parsed = found.map((e) => ({ ...e, L: parseSide(e.left, v), R: parseSide(e.right, v) })); } catch { return null; }
  if (parsed.every((e) => e.L.a.isZero() && e.R.a.isZero())) return null;
  parsed.forEach((e, k) => {
    steps.push(t.ineq(k + 1), disp(`${linTex(e.L, v)} ${OPS[e.op]} ${linTex(e.R, v)}`));
    const a = e.L.a.sub(e.R.a), c = e.R.b.sub(e.L.b);
    let op = e.op;
    if (a.isZero()) {
      const holds = { "<": 0 < c.cmp(new Q(0)), ">": 0 > c.cmp(new Q(0)), "<=": 0 <= c.cmp(new Q(0)), ">=": 0 >= c.cmp(new Q(0)) }[op];
      // 0·x op c  ⇔  0 op c
      const ok = op === "<" ? new Q(0).cmp(c) < 0 : op === ">" ? new Q(0).cmp(c) > 0 : op === "<=" ? new Q(0).cmp(c) <= 0 : new Q(0).cmp(c) >= 0;
      void holds;
      steps.push(ok ? t.always : t.never);
      sets.push(ok ? { lo: null, hi: null } : { empty: true });
      return;
    }
    if (!(e.R.a.isZero() && e.L.b.isZero())) steps.push(V(t.move), disp(`${linTex(L(a, new Q(0)), v)} ${OPS[op]} ${c.tex()}`));
    let k2 = c;
    if (a.cmp(new Q(1)) !== 0) {
      k2 = c.div(a);
      if (a.cmp(new Q(0)) < 0) { op = flip(op); steps.push(t.divideNeg(a.tex())); } else steps.push(t.divide(a.tex()));
      steps.push(disp(`${v} ${OPS[op]} ${k2.tex()}`));
    }
    const strict = op === "<" || op === ">";
    sets.push(op === ">" || op === ">=" ? { lo: k2, loStrict: strict, hi: null } : { lo: null, hi: k2, hiStrict: strict });
    steps.push(`$${v} \\in ${intervalTex(sets.at(-1), lang)}$`);
  });
  // intersection
  let S = { lo: null, hi: null };
  for (const s of sets) {
    if (s.empty) { S = { empty: true }; break; }
    if (s.lo && (!S.lo || s.lo.cmp(S.lo) > 0 || (s.lo.cmp(S.lo) === 0 && s.loStrict))) { S.lo = s.lo; S.loStrict = s.loStrict; }
    if (s.hi && (!S.hi || s.hi.cmp(S.hi) < 0 || (s.hi.cmp(S.hi) === 0 && s.hiStrict))) { S.hi = s.hi; S.hiStrict = s.hiStrict; }
  }
  if (!S.empty && S.lo && S.hi && (S.lo.cmp(S.hi) > 0 || (S.lo.cmp(S.hi) === 0 && (S.loStrict || S.hiStrict)))) S = { empty: true };
  steps.push(V(t.inter));
  if (S.empty) steps.push(t.empty);
  else {
    steps.push(disp(`${sets.map((s) => intervalTex(s, lang)).join(" \\cap ")} = ${intervalTex(S, lang)}`));
    // check with a value inside
    const x = S.lo && S.hi ? S.lo.add(S.hi).div(new Q(2)) : S.lo ? S.lo.add(new Q(1)) : S.hi ? S.hi.sub(new Q(1)) : new Q(0);
    steps.push(V(t.check(x.tex())));
    for (const e of parsed) {
      const l = e.L.a.mul(x).add(e.L.b), r = e.R.a.mul(x).add(e.R.b);
      steps.push(`$${l.tex()} ${OPS[e.op]} ${r.tex()}$ — ${t.ok}`);
    }
  }
  const finalTex = `S = ${S.empty ? "\\varnothing" : intervalTex(S, lang)}`;
  return { kind: "ineqsys", inputTex: parsed.map((e) => `${linTex(e.L, v)} ${OPS[e.op]} ${linTex(e.R, v)}`).join(",\\ "), resultTex: finalTex, finalTex, labelKey: "result",
    steps, chain: `${parsed.map((e) => `${e.left} ${e.op} ${e.right}`).join(" ; ")} ⇒ ${finalTex}`, empty: !!S.empty, interval: S };
}

export function intervalTex(s, lang = "fr") {
  if (s.empty) return "\\varnothing";
  const en = lang === "en";
  const lo = s.lo ? s.lo.tex() : "-\\infty", hi = s.hi ? s.hi.tex() : "+\\infty";
  const lb = !s.lo || s.loStrict ? (en ? "(" : "]") : "[";
  const rb = !s.hi || s.hiStrict ? (en ? ")" : "[") : "]";
  if (!s.lo && !s.hi) return "\\mathbb{R}";
  return `${lb}${lo}${en ? ", " : " ; "}${hi}${rb}`;
}
