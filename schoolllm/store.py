"""Your lesson library, saved as plain JSON files in the data/ folder on this computer."""
from __future__ import annotations

import json
import threading
import time
import uuid
from pathlib import Path

from .chunking import chunk_pages
from .config import data_dir


class Library:
    def __init__(self, folder: Path | None = None):
        self.folder = Path(folder) if folder else data_dir()
        self.folder.mkdir(parents=True, exist_ok=True)
        self.path = self.folder / "library.json"
        self.vec_path = self.folder / "embeddings.json"
        self._lock = threading.Lock()
        self.lessons: list[dict] = []
        self.chunks: list[dict] = []
        self.vectors: dict[str, list[float]] = {}
        self.vector_model: str | None = None
        self._load()

    # ---------- persistence ----------
    def _load(self) -> None:
        if self.path.exists():
            data = json.loads(self.path.read_text(encoding="utf-8"))
            self.lessons = data.get("lessons", [])
            self.chunks = data.get("chunks", [])
        if self.vec_path.exists():
            data = json.loads(self.vec_path.read_text(encoding="utf-8"))
            self.vector_model = data.get("model")
            self.vectors = data.get("vectors", {})

    def _write(self, path: Path, payload: dict) -> None:
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        tmp.replace(path)

    def save(self) -> None:
        with self._lock:
            self._write(self.path, {"lessons": self.lessons, "chunks": self.chunks})
            self._write(self.vec_path, {"model": self.vector_model, "vectors": self.vectors})

    # ---------- lessons ----------
    def add_lesson(self, title: str, filename: str, pages: list[tuple[int | None, str]], subject: str = "") -> dict:
        lesson_id = uuid.uuid4().hex[:12]
        pieces = chunk_pages(pages)
        new_chunks = [
            {
                "id": f"{lesson_id}-{i}",
                "lesson_id": lesson_id,
                "lesson_title": title,
                "text": c.text,
                "page": c.page,
                "heading": c.heading,
            }
            for i, c in enumerate(pieces)
        ]
        lesson = {
            "id": lesson_id,
            "title": title,
            "filename": filename,
            "subject": subject,
            "added": time.strftime("%Y-%m-%d %H:%M"),
            "chunks": len(new_chunks),
            "chars": sum(len(t) for _, t in pages),
        }
        with self._lock:
            self.lessons.append(lesson)
            self.chunks.extend(new_chunks)
        self.save()
        return lesson

    def delete_lesson(self, lesson_id: str) -> bool:
        with self._lock:
            before = len(self.lessons)
            self.lessons = [l for l in self.lessons if l["id"] != lesson_id]
            gone = {c["id"] for c in self.chunks if c["lesson_id"] == lesson_id}
            self.chunks = [c for c in self.chunks if c["lesson_id"] != lesson_id]
            for cid in gone:
                self.vectors.pop(cid, None)
            changed = len(self.lessons) != before
        if changed:
            self.save()
        return changed

    def get_lesson(self, lesson_id: str) -> dict | None:
        return next((l for l in self.lessons if l["id"] == lesson_id), None)

    def lesson_chunks(self, lesson_id: str) -> list[dict]:
        return [c for c in self.chunks if c["lesson_id"] == lesson_id]

    def lesson_text(self, lesson_id: str) -> str:
        return "\n\n".join(c["text"] for c in self.lesson_chunks(lesson_id))

    # ---------- embeddings ----------
    def missing_vectors(self, model: str) -> list[dict]:
        if self.vector_model != model:
            return list(self.chunks)
        return [c for c in self.chunks if c["id"] not in self.vectors]

    def set_vectors(self, model: str, vectors: dict[str, list[float]]) -> None:
        with self._lock:
            if self.vector_model != model:
                self.vectors = {}
                self.vector_model = model
            self.vectors.update(vectors)
        self.save()
