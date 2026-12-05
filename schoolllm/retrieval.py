"""Find the lesson passages that best match a question.

Works with no AI at all (BM25 keyword search). If an Ollama embedding model is
available, its scores are blended in so questions phrased differently still match.
"""
from __future__ import annotations

import math
import re
import unicodedata
from collections import Counter

_TOKEN = re.compile(r"\w+", re.UNICODE)

STOPWORDS = set(
    """
    a an and are as at be but by can do does for from how i if in into is it its me my of on or so
    that the their them then there these this to was what when where which who why will with you your
    au aux avec ce ces comment dans de des du elle en est et il je la le les leur mais me mon ne ou par
    pas pour qu que qui quoi sa se ses son sont sur ta te tes ton tu un une vous nous y est-ce
    aber als am an auf aus bei bin bist das dass dem den der des die du ein eine einem einen einer er es
    für hat ich ihr im in ist mit nicht oder sie sind und von was wie wir zu zum zur
    """.split()
)


def fold(text: str) -> str:
    text = unicodedata.normalize("NFKD", text.lower())
    return "".join(ch for ch in text if not unicodedata.combining(ch))


def tokenize(text: str) -> list[str]:
    tokens = []
    for tok in _TOKEN.findall(fold(text)):
        if tok in STOPWORDS:
            continue
        if len(tok) > 4 and tok.endswith("s"):  # tiny plural folding: equations -> equation
            tok = tok[:-1]
        tokens.append(tok)
    return tokens


class BM25:
    def __init__(self, docs: list[str], k1: float = 1.5, b: float = 0.75):
        self.k1, self.b = k1, b
        self.docs = [Counter(tokenize(d)) for d in docs]
        self.lengths = [sum(d.values()) for d in self.docs]
        self.avg = (sum(self.lengths) / len(self.lengths)) if self.lengths else 0.0
        df: Counter = Counter()
        for d in self.docs:
            df.update(d.keys())
        n = len(self.docs)
        self.idf = {t: math.log(1 + (n - f + 0.5) / (f + 0.5)) for t, f in df.items()}

    def scores(self, query: str) -> list[float]:
        q = tokenize(query)
        out = []
        for doc, length in zip(self.docs, self.lengths):
            s = 0.0
            for t in q:
                tf = doc.get(t)
                if not tf:
                    continue
                denom = tf + self.k1 * (1 - self.b + self.b * length / (self.avg or 1))
                s += self.idf.get(t, 0.0) * tf * (self.k1 + 1) / denom
            out.append(s)
        return out


def cosine(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0


def _normalise(values: list[float]) -> list[float]:
    hi = max(values) if values else 0.0
    return [v / hi if hi > 0 else 0.0 for v in values]


def search(
    chunks: list[dict],
    query: str,
    k: int = 5,
    query_vec: list[float] | None = None,
    vectors: dict[str, list[float]] | None = None,
    min_relative: float = 0.4,
) -> list[dict]:
    """Return the top-k chunks (copies, with a 'score' field). Hybrid if vectors are given."""
    if not chunks or not query.strip():
        return []
    kw = _normalise(BM25([c["text"] + " " + (c.get("heading") or "") for c in chunks]).scores(query))
    if query_vec and vectors:
        sem = [cosine(query_vec, vectors[c["id"]]) if c["id"] in vectors else 0.0 for c in chunks]
        sem = [max(0.0, s) for s in sem]
        combined = [0.45 * a + 0.55 * b for a, b in zip(kw, sem)]
        floor = 0.05
    else:
        combined = kw
        floor = 0.0
    ranked = sorted(range(len(chunks)), key=lambda i: combined[i], reverse=True)
    best = combined[ranked[0]]
    out = []
    for i in ranked[:k]:
        # stop at passages that barely match or are much weaker than the best one
        if combined[i] <= floor or combined[i] < min_relative * best:
            break
        item = dict(chunks[i])
        item["score"] = round(combined[i], 4)
        out.append(item)
    return out
