"""Settings. Everything can be changed with environment variables or the Settings panel."""
from __future__ import annotations

import json
import os
from dataclasses import asdict, dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def data_dir() -> Path:
    path = Path(os.environ.get("SCHOOL_LLM_DATA", ROOT / "data"))
    path.mkdir(parents=True, exist_ok=True)
    return path


@dataclass
class Settings:
    ollama_url: str = "http://127.0.0.1:11434"
    chat_model: str = "llama3.2:3b"
    embed_model: str = "nomic-embed-text"
    use_embeddings: bool = True
    top_k: int = 5
    temperature: float = 0.3

    @classmethod
    def load(cls) -> "Settings":
        s = cls()
        path = data_dir() / "settings.json"
        if path.exists():
            try:
                saved = json.loads(path.read_text(encoding="utf-8"))
                for key, value in saved.items():
                    if hasattr(s, key):
                        setattr(s, key, value)
            except (OSError, ValueError):
                pass
        env = {
            "OLLAMA_URL": "ollama_url",
            "SCHOOL_LLM_CHAT_MODEL": "chat_model",
            "SCHOOL_LLM_EMBED_MODEL": "embed_model",
        }
        for var, attr in env.items():
            if os.environ.get(var):
                setattr(s, attr, os.environ[var])
        return s

    def save(self) -> None:
        (data_dir() / "settings.json").write_text(json.dumps(asdict(self), indent=2), encoding="utf-8")

    def to_dict(self) -> dict:
        return asdict(self)
