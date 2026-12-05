import json

from schoolllm.llm import Ollama


def events(resp):
    return [json.loads(line) for line in resp.text.splitlines() if line.strip()]


def test_starts_without_ollama_and_explains_how_to_install(no_ollama):
    st = no_ollama.get("/api/status").json()
    assert st["ollama"]["running"] is False
    assert st["ollama"]["chat_ready"] is False
    assert "ollama.com/download" in st["ollama"]["help"]
    assert "can be wrong" in st["disclaimer"]
    page = no_ollama.get("/")
    assert page.status_code == 200
    assert "Do not trust the answers 100%" in page.text
    assert no_ollama.get("/static/vendor/katex/katex.min.js").status_code == 200


def test_import_search_chat_quiz_delete_without_model(no_ollama, pdf_bytes, docx_bytes):
    r = no_ollama.post(
        "/api/lessons",
        files=[
            ("files", ("bio.pdf", pdf_bytes, "application/pdf")),
            ("files", ("maths.docx", docx_bytes, "application/octet-stream")),
            ("files", ("song.mp3", b"xx", "audio/mpeg")),
        ],
        data={"subject": "Science"},
    )
    body = r.json()
    assert r.status_code == 200
    assert [l["title"] for l in body["added"]] == ["bio", "maths"]
    assert body["errors"][0]["file"] == "song.mp3"
    assert body["embedded"] == 0

    hits = no_ollama.post("/api/search", json={"query": "mitochondria energy"}).json()["passages"]
    assert hits and hits[0]["lesson_title"] == "bio" and hits[0]["page"] == 2

    ev = events(no_ollama.post("/api/chat", json={"question": "How do I solve 2x + 3 = 11?", "mode": "steps"}))
    assert ev[0]["type"] == "sources"
    assert ev[0]["sources"][0]["lesson_title"] == "maths"
    assert ev[1]["type"] == "help" and "ollama pull" in ev[1]["text"]
    assert ev[-1]["type"] == "done"

    maths_id = body["added"][1]["id"]
    q = no_ollama.post("/api/quiz", json={"lesson_id": maths_id, "count": 3}).json()
    assert q["source"] == "offline"
    assert q["flashcards"] and "_____" in q["flashcards"][0]["front"]

    assert no_ollama.delete(f"/api/lessons/{maths_id}").json() == {"ok": True}
    assert len(no_ollama.get("/api/lessons").json()["lessons"]) == 1
    assert no_ollama.delete(f"/api/lessons/{maths_id}").status_code == 404


def test_library_persists_on_disk(no_ollama, tmp_path):
    no_ollama.post("/api/lessons/paste", json={"title": "Vocab", "text": "der Hund = the dog"})
    from schoolllm.store import Library

    again = Library(tmp_path / "data")
    assert [l["title"] for l in again.lessons] == ["Vocab"]


def test_chat_with_a_fake_model(no_ollama, monkeypatch):
    no_ollama.post("/api/lessons/paste", json={"title": "Fractions", "text": "To add fractions use a common denominator."})
    seen = {}

    monkeypatch.setattr(Ollama, "status", lambda self: {"running": True, "models": ["llama3.2:3b"], "chat_ready": True, "embed_ready": False, "help": ""})

    def fake_stream(self, messages, temperature=0.3):
        seen["system"] = messages[0]["content"]
        yield "Use a common "
        yield "denominator [1]. $\\frac{1}{2}$"

    monkeypatch.setattr(Ollama, "chat_stream", fake_stream)
    ev = events(no_ollama.post("/api/chat", json={"question": "How do I add fractions?"}))
    text = "".join(e["text"] for e in ev if e["type"] == "token")
    assert text.startswith("Use a common denominator")
    assert "common denominator" in seen["system"]  # the lesson was given to the model
    assert "SAME language" in seen["system"]


def test_ai_quiz_is_cleaned(no_ollama, monkeypatch):
    lesson = no_ollama.post("/api/lessons/paste", json={"title": "Bio", "text": "Cells have a nucleus."}).json()
    monkeypatch.setattr(Ollama, "status", lambda self: {"running": True, "models": [], "chat_ready": True, "embed_ready": False, "help": ""})
    monkeypatch.setattr(Ollama, "chat_json", lambda self, m, temperature=0.4: {
        "questions": [
            {"question": "What do cells have?", "choices": ["A nucleus", "Wheels"], "answer": 0, "explanation": "See lesson."},
            {"question": "broken", "choices": ["only one"], "answer": 5},
        ],
        "flashcards": [{"front": "Cell centre?", "back": "Nucleus"}, {"front": ""}],
    })
    q = no_ollama.post("/api/quiz", json={"lesson_id": lesson["id"], "count": 5}).json()
    assert q["source"] == "ai"
    assert len(q["questions"]) == 1 and len(q["flashcards"]) == 1


def test_only_local_access(no_ollama):
    assert no_ollama.get("/api/status", headers={"host": "evil.example.com"}).status_code == 403
    assert no_ollama.get("/api/status", headers={"host": "127.0.0.1:8765"}).status_code == 200
    r = no_ollama.post("/api/settings", json={"ollama_url": "http://my-server.example.com:11434"})
    assert r.status_code == 400


def test_settings_change_model(no_ollama):
    st = no_ollama.post("/api/settings", json={"chat_model": "qwen2.5:3b", "top_k": 99}).json()
    assert st["settings"]["chat_model"] == "qwen2.5:3b"
    assert st["settings"]["top_k"] == 12
    assert "qwen2.5:3b" in st["ollama"]["help"]
