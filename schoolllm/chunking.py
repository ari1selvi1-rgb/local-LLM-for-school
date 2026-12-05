"""Split lesson text into overlapping passages that fit in a small model's context."""
from __future__ import annotations

import re
from dataclasses import dataclass

_WS = re.compile(r"[ \t]+")


@dataclass
class Chunk:
    text: str
    page: int | None
    heading: str | None


def clean(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\r", "\n").replace("\x00", "")
    lines = [_WS.sub(" ", line).strip() for line in text.split("\n")]
    text = "\n".join(lines)
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def _split_long(paragraph: str, max_chars: int) -> list[str]:
    if len(paragraph) <= max_chars:
        return [paragraph]
    sentences = re.split(r"(?<=[.!?;:])\s+", paragraph)
    out, cur = [], ""
    for s in sentences:
        while len(s) > max_chars:  # one gigantic "sentence"
            if cur:
                out.append(cur)
                cur = ""
            out.append(s[:max_chars])
            s = s[max_chars:]
        if cur and len(cur) + 1 + len(s) > max_chars:
            out.append(cur)
            cur = s
        else:
            cur = f"{cur} {s}".strip()
    if cur:
        out.append(cur)
    return out


def chunk_pages(pages: list[tuple[int | None, str]], max_chars: int = 1200, overlap: int = 200) -> list[Chunk]:
    """Group paragraphs into passages of about max_chars, keeping the heading they belong to."""
    chunks: list[Chunk] = []
    heading: str | None = None
    for page, raw in pages:
        text = clean(raw)
        if not text:
            continue
        buf: list[str] = []
        size = 0
        fresh = 0  # pieces added since the last flush (not counting the overlap tail)

        def flush() -> None:
            nonlocal buf, size, fresh
            fresh = 0
            body = "\n\n".join(buf).strip()
            if body:
                chunks.append(Chunk(body, page, heading))
                tail = body[-overlap:] if overlap else ""
                if tail and " " in tail:
                    tail = tail[tail.index(" ") + 1 :]
                buf = [tail] if tail else []
                size = len(tail)
            else:
                buf, size = [], 0

        for para in text.split("\n\n"):
            para = para.strip()
            if not para:
                continue
            first = para.split("\n", 1)[0]
            if first.startswith("#"):
                if size > overlap:
                    flush()
                buf, size = [], 0
                heading = first.lstrip("#").strip() or heading
            for piece in _split_long(para, max_chars):
                if size and size + len(piece) > max_chars:
                    flush()
                buf.append(piece)
                size += len(piece) + 2
                fresh += 1
        body = "\n\n".join(buf).strip()
        if fresh and body:  # skip a leftover that is only the overlap of the previous chunk
            chunks.append(Chunk(body, page, heading))
    return chunks
