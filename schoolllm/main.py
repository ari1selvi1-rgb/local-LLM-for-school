"""The local web app. Start it with start.sh / start.bat, then open http://127.0.0.1:8765"""
from __future__ import annotations

import json
import os
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from . import __version__
from .config import ROOT, Settings
from .importers import SUPPORTED, ImportErrorForUser, extract
from .llm import Ollama, OllamaUnavailable
from .prompts import build_messages, quiz_messages
from .quiz import clean_quiz, offline_cards
from .retrieval import search
from .store import Library

STATIC = ROOT / "static"
MAX_UPLOAD = 50 * 1024 * 1024
ALLOWED_HOSTS = {"127.0.0.1", "localhost", "testserver", "[::1]"}

DISCLAIMER = (
    "This is a small AI running on your computer. It can be wrong. "
    "Check important answers in your lessons or with your teacher."
)


class SettingsIn(BaseModel):
    chat_model: str | None = None
    embed_model: str | None = None
    ollama_url: str | None = None
    use_embeddings: bool | None = None
    top_k: int | None = None
    temperature: float | None = None

class PasteIn(BaseModel):
    title: str
    text: str
    subject: str = ""

class SearchIn(BaseModel):
    query: str
    lesson_ids: list[str] | None = None

class ChatIn(BaseModel):
    question: str
    mode: str = "explain"
    lesson_ids: list[str] | None = None
    history: list[dict] | None = None

class QuizIn(BaseModel):
    lesson_id: str
    count: int = 5


def _hostname(header: str) -> str:
    if header.startswith("["):
        return header.split("]")[0] + "]"
    return header.rsplit(":", 1)[0]


class State:
    def __init__(self, data_folder: Path | None = None):
        self.settings = Settings.load()
        self.library = Library(data_folder)

    def ollama(self) -> Ollama:
        s = self.settings
        return Ollama(s.ollama_url, s.chat_model, s.embed_model)


def create_app(data_folder: Path | None = None) -> FastAPI:
    app = FastAPI(title="Local LLM for school", version=__version__, docs_url=None, redoc_url=None)
    state = State(data_folder)
    app.state.study = state

    @app.middleware("http")
    async def local_only(request: Request, call_next):
        # Blocks other websites from talking to this app through tricks like DNS rebinding.
        host = _hostname(request.headers.get("host", ""))
        if host not in ALLOWED_HOSTS:
            return JSONResponse({"detail": "This app only works from this computer."}, status_code=403)
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; "
            "font-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'"
        )
        return response

    # ---------------- helpers ----------------
    def embed_new_chunks() -> int:
        s = state.settings
        if not s.use_embeddings:
            return 0
        lib = state.library
        missing = lib.missing_vectors(s.embed_model)
        if not missing:
            return 0
        client = state.ollama()
        done: dict[str, list[float]] = {}
        try:
            for i in range(0, len(missing), 16):
                batch = missing[i : i + 16]
                vecs = client.embed([c["text"] for c in batch])
                if len(vecs) != len(batch):
                    break
                done.update({c["id"]: v for c, v in zip(batch, vecs)})
        except OllamaUnavailable:
            pass
        if done:
            lib.set_vectors(s.embed_model, done)
        return len(done)

    def find_passages(query: str, lesson_ids: list[str] | None, k: int | None = None) -> list[dict]:
        lib, s = state.library, state.settings
        chunks = lib.chunks
        if lesson_ids:
            wanted = set(lesson_ids)
            chunks = [c for c in chunks if c["lesson_id"] in wanted]
        qvec = None
        if s.use_embeddings and lib.vectors and lib.vector_model == s.embed_model:
            try:
                got = state.ollama().embed([query], kind="query")
                qvec = got[0] if got else None
            except OllamaUnavailable:
                qvec = None
        return search(chunks, query, k or s.top_k, qvec, lib.vectors if qvec else None)

    # ---------------- pages ----------------
    @app.get("/")
    def index():
        return FileResponse(STATIC / "index.html")

    app.mount("/static", StaticFiles(directory=STATIC), name="static")

    # ---------------- status & settings ----------------
    @app.get("/api/status")
    def status():
        lib = state.library
        return {
            "version": __version__,
            "disclaimer": DISCLAIMER,
            "settings": state.settings.to_dict(),
            "ollama": state.ollama().status(),
            "lessons": len(lib.lessons),
            "chunks": len(lib.chunks),
            "embedded": len(lib.vectors) if lib.vector_model == state.settings.embed_model else 0,
            "supported": sorted(SUPPORTED),
        }


    @app.post("/api/settings")
    def update_settings(body: SettingsIn):
        s = state.settings
        for key, value in body.model_dump(exclude_none=True).items():
            if isinstance(value, str):
                value = value.strip()
                if not value:
                    continue
            setattr(s, key, value)
        if body.ollama_url:
            from urllib.parse import urlparse

            host = urlparse(s.ollama_url).hostname
            if host not in ("127.0.0.1", "localhost", "::1"):
                raise HTTPException(400, "For privacy, Ollama must run on this computer (127.0.0.1).")
        s.top_k = max(1, min(int(s.top_k), 12))
        s.temperature = max(0.0, min(float(s.temperature), 1.5))
        s.save()
        return status()

    @app.post("/api/reindex")
    def reindex():
        return {"embedded_now": embed_new_chunks(), **status()}

    # ---------------- lessons ----------------
    @app.get("/api/lessons")
    def lessons():
        return {"lessons": state.library.lessons}

    @app.get("/api/lessons/{lesson_id}")
    def lesson(lesson_id: str):
        item = state.library.get_lesson(lesson_id)
        if not item:
            raise HTTPException(404, "Lesson not found")
        return {**item, "text": state.library.lesson_text(lesson_id)[:20000]}

    @app.post("/api/lessons")
    async def upload(files: list[UploadFile] = File(...), subject: str = Form("")):
        added, errors = [], []
        for f in files:
            data = await f.read(MAX_UPLOAD + 1)
            name = Path(f.filename or "lesson.txt").name
            if len(data) > MAX_UPLOAD:
                errors.append({"file": name, "error": "File is bigger than 50 MB."})
                continue
            try:
                pages = extract(name, data)
            except ImportErrorForUser as exc:
                errors.append({"file": name, "error": str(exc)})
                continue
            added.append(state.library.add_lesson(Path(name).stem, name, pages, subject.strip()))
        embedded = embed_new_chunks() if added else 0
        return {"added": added, "errors": errors, "embedded": embedded}


    @app.post("/api/lessons/paste")
    def paste(body: PasteIn):
        if not body.text.strip():
            raise HTTPException(400, "The text is empty.")
        title = body.title.strip() or "Pasted notes"
        item = state.library.add_lesson(title, f"{title}.txt", [(None, body.text)], body.subject.strip())
        embed_new_chunks()
        return item

    @app.delete("/api/lessons/{lesson_id}")
    def delete(lesson_id: str):
        if not state.library.delete_lesson(lesson_id):
            raise HTTPException(404, "Lesson not found")
        return {"ok": True}

    # ---------------- search & chat ----------------

    @app.post("/api/search")
    def do_search(body: SearchIn):
        return {"passages": find_passages(body.query, body.lesson_ids)}


    @app.post("/api/chat")
    def chat(body: ChatIn):
        question = body.question.strip()
        if not question:
            raise HTTPException(400, "Please type a question.")
        passages = find_passages(question, body.lesson_ids)
        client = state.ollama()
        sources = [
            {k: p.get(k) for k in ("lesson_title", "lesson_id", "page", "heading", "text", "score")}
            for p in passages
        ]

        def events():
            yield json.dumps({"type": "sources", "sources": sources}) + "\n"
            st = client.status()
            if not st["chat_ready"]:
                yield json.dumps({"type": "help", "text": st["help"]}) + "\n"
                yield json.dumps({"type": "done"}) + "\n"
                return
            try:
                messages = build_messages(question, passages, body.mode, body.history)
                for piece in client.chat_stream(messages, state.settings.temperature):
                    yield json.dumps({"type": "token", "text": piece}) + "\n"
            except OllamaUnavailable as exc:
                yield json.dumps({"type": "error", "text": f"The local AI stopped: {exc}"}) + "\n"
            yield json.dumps({"type": "done"}) + "\n"

        return StreamingResponse(events(), media_type="application/x-ndjson")

    # ---------------- quiz ----------------

    @app.post("/api/quiz")
    def quiz(body: QuizIn):
        item = state.library.get_lesson(body.lesson_id)
        if not item:
            raise HTTPException(404, "Lesson not found")
        n = max(1, min(body.count, 15))
        text = state.library.lesson_text(body.lesson_id)
        client = state.ollama()
        st = client.status()
        if st["chat_ready"]:
            try:
                data = client.chat_json(quiz_messages(item["title"], text[:12000], n))
                result = clean_quiz(data, n)
                if result["questions"] or result["flashcards"]:
                    return {"source": "ai", **result}
            except (OllamaUnavailable, ValueError):
                pass
        return {
            "source": "offline",
            "questions": [],
            "flashcards": offline_cards(text, n),
            "help": st["help"] or "The AI could not make a quiz this time, so here are simple fill-in-the-blank cards.",
        }

    return app


app = create_app(Path(os.environ["SCHOOL_LLM_DATA"]) if os.environ.get("SCHOOL_LLM_DATA") else None)
