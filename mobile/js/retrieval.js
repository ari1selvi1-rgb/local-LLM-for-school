// Find the lesson passages that best match a question (BM25 keyword search, no AI needed).
// Port of schoolllm/retrieval.py.

export const STOPWORDS = new Set(`
a an and are as at be but by can do does for from how i if in into is it its me my of on or so
that the their them then there these this to was what when where which who why will with you your
au aux avec ce ces comment dans de des du elle en est et il je la le les leur mais me mon ne ou par
pas pour qu que qui quoi sa se ses son sont sur ta te tes ton tu un une vous nous y est-ce
aber als am an auf aus bei bin bist das dass dem den der des die du ein eine einem einen einer er es
fur hat ich ihr im in ist mit nicht oder sie sind und von was wie wir zu zum zur
`.split(/\s+/).filter(Boolean));

export function fold(text) {
  return String(text ?? "").toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "");
}

export function tokenize(text) {
  const out = [];
  for (let tok of fold(text).match(/[\p{L}\p{N}_]+/gu) || []) {
    if (STOPWORDS.has(tok)) continue;
    if (tok.length > 4 && tok.endsWith("s")) tok = tok.slice(0, -1); // equations -> equation
    out.push(tok);
  }
  return out;
}

export class BM25 {
  constructor(docs, k1 = 1.5, b = 0.75) {
    this.k1 = k1; this.b = b;
    this.docs = docs.map((d) => {
      const m = new Map();
      for (const t of tokenize(d)) m.set(t, (m.get(t) || 0) + 1);
      return m;
    });
    this.lengths = this.docs.map((d) => [...d.values()].reduce((a, v) => a + v, 0));
    this.avg = this.lengths.length ? this.lengths.reduce((a, v) => a + v, 0) / this.lengths.length : 0;
    const df = new Map();
    for (const d of this.docs) for (const t of d.keys()) df.set(t, (df.get(t) || 0) + 1);
    const n = this.docs.length;
    this.idf = new Map([...df].map(([t, f]) => [t, Math.log(1 + (n - f + 0.5) / (f + 0.5))]));
  }
  scores(query) {
    const q = tokenize(query);
    return this.docs.map((doc, i) => {
      let s = 0;
      for (const t of q) {
        const tf = doc.get(t);
        if (!tf) continue;
        const denom = tf + this.k1 * (1 - this.b + (this.b * this.lengths[i]) / (this.avg || 1));
        s += ((this.idf.get(t) || 0) * tf * (this.k1 + 1)) / denom;
      }
      return s;
    });
  }
}

/** Return the top-k chunks (copies with a `score`), dropping weak matches. */
export function search(chunks, query, { k = 3, minRelative = 0.4 } = {}) {
  if (!chunks?.length || !String(query ?? "").trim()) return [];
  const raw = new BM25(chunks.map((c) => `${c.text} ${c.heading || ""}`)).scores(query);
  const hi = Math.max(...raw);
  if (!(hi > 0)) return [];
  const norm = raw.map((v) => v / hi);
  const ranked = norm.map((_, i) => i).sort((a, b) => norm[b] - norm[a]);
  const out = [];
  for (const i of ranked.slice(0, k)) {
    if (norm[i] <= 0 || norm[i] < minRelative) break;
    out.push({ ...chunks[i], score: Math.round(norm[i] * 1e4) / 1e4 });
  }
  return out;
}

/** Words of the query that appear in a passage, for highlighting in search-only mode. */
export function matchedTerms(query) {
  return [...new Set(tokenize(query))].filter((t) => t.length > 2);
}
