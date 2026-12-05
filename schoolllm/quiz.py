"""Quizzes and flashcards from a lesson."""
from __future__ import annotations

import random
import re

from .retrieval import STOPWORDS, fold


def clean_quiz(data: dict, n: int) -> dict:
    """Keep only well-formed questions/cards from what the model returned."""
    questions = []
    for q in data.get("questions", []) if isinstance(data, dict) else []:
        try:
            choices = [str(c) for c in q["choices"]][:6]
            answer = int(q.get("answer", 0))
            if len(choices) >= 2 and 0 <= answer < len(choices) and str(q["question"]).strip():
                questions.append(
                    {
                        "question": str(q["question"]),
                        "choices": choices,
                        "answer": answer,
                        "explanation": str(q.get("explanation", "")),
                    }
                )
        except (KeyError, TypeError, ValueError):
            continue
    cards = []
    for c in data.get("flashcards", []) if isinstance(data, dict) else []:
        try:
            if str(c["front"]).strip() and str(c["back"]).strip():
                cards.append({"front": str(c["front"]), "back": str(c["back"])})
        except (KeyError, TypeError):
            continue
    return {"questions": questions[:n], "flashcards": cards[:n]}


def offline_cards(text: str, n: int = 8, seed: int | None = None) -> list[dict]:
    """Fill-in-the-blank cards made without any AI: hide an important word in a sentence."""
    rng = random.Random(seed)
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", text) if 40 <= len(s.strip()) <= 260]
    words = re.findall(r"\w+", text)
    freq: dict[str, int] = {}
    for w in words:
        key = fold(w)
        if len(key) > 3 and key not in STOPWORDS and not key.isdigit():
            freq[key] = freq.get(key, 0) + 1
    cards = []
    rng.shuffle(sentences)
    for s in sentences:
        candidates = [w for w in re.findall(r"\w+", s) if fold(w) in freq and len(w) > 4]
        if not candidates:
            continue
        target = max(candidates, key=lambda w: (freq[fold(w)], len(w)))
        front = re.sub(rf"\b{re.escape(target)}\b", "_____", s, count=1)
        cards.append({"front": front, "back": target})
        if len(cards) >= n:
            break
    return cards
