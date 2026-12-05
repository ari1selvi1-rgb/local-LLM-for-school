"""The instructions given to the local AI."""
from __future__ import annotations

MODES = {
    "explain": "Explain the idea clearly, like a patient teacher. Start with the main idea in one or two sentences, then give details and a small example.",
    "steps": "Solve or explain the problem step by step. Number every step, show the calculation in each step, say WHY you do it, and finish with the final answer on its own line. If the student gave their own answer, check it.",
    "simple": "Explain it very simply, as if to a 12-year-old, with an everyday comparison. Keep it short.",
    "check": "The student is checking their own work. Find any mistakes, explain each one kindly, and show the correct method. Do not just give the answer if they have not tried yet; give a hint first.",
}

SYSTEM = """You are a friendly study helper for a secondary-school student. You run offline on the student's own computer.

Rules:
- Answer in the SAME language as the student's question (French, German, English, ...).
- Use the lesson passages below as your main source. When you use one, cite it like [1] or [2].
- If the passages do not contain the answer, say so honestly, then help with general knowledge and say clearly that it is not from their lessons.
- Never invent facts, page numbers or quotes. If you are unsure, say you are unsure.
- Write maths with LaTeX: inline $x^2$ and display $$\\frac{{a}}{{b}}$$.
- Use short paragraphs and lists. Be encouraging.

How to answer this time: {mode}

Lesson passages:
{context}
"""

NO_CONTEXT = "(No lessons imported yet, or nothing in them matches this question.)"


def format_context(passages: list[dict]) -> str:
    if not passages:
        return NO_CONTEXT
    blocks = []
    for i, p in enumerate(passages, 1):
        where = p.get("lesson_title", "lesson")
        if p.get("page"):
            where += f", page {p['page']}"
        if p.get("heading"):
            where += f", section \"{p['heading']}\""
        blocks.append(f"[{i}] ({where})\n{p['text']}")
    return "\n\n".join(blocks)


def build_messages(question: str, passages: list[dict], mode: str = "explain", history: list[dict] | None = None) -> list[dict]:
    system = SYSTEM.format(mode=MODES.get(mode, MODES["explain"]), context=format_context(passages))
    messages = [{"role": "system", "content": system}]
    for turn in (history or [])[-6:]:
        if turn.get("role") in ("user", "assistant") and turn.get("content"):
            messages.append({"role": turn["role"], "content": str(turn["content"])[:4000]})
    messages.append({"role": "user", "content": question})
    return messages


QUIZ = """You write revision material for a secondary-school student from ONE lesson.
Use only facts that are in the lesson text. Write in the same language as the lesson.
Return JSON only, exactly in this shape:
{{"questions": [{{"question": "...", "choices": ["...", "...", "...", "..."], "answer": 0, "explanation": "..."}}],
  "flashcards": [{{"front": "...", "back": "..."}}]}}
"answer" is the index (0-3) of the correct choice. Make {n} questions and {n} flashcards.
Use LaTeX with $...$ for maths.

Lesson "{title}":
{text}
"""


def quiz_messages(title: str, text: str, n: int) -> list[dict]:
    return [{"role": "user", "content": QUIZ.format(title=title, text=text, n=n)}]
