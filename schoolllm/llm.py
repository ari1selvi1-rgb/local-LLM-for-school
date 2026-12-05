"""Talk to Ollama, the free program that runs AI models on your own computer.

Nothing here contacts the internet: Ollama listens on 127.0.0.1 (this computer only).
"""
from __future__ import annotations

import json
from typing import Iterator

import httpx

INSTALL_HELP = (
    "The local AI is not running yet, so I can only show the matching passages from your lessons.\n\n"
    "To turn the AI on:\n"
    "1. Install Ollama (free) from https://ollama.com/download\n"
    "2. Open a terminal and run:  ollama pull {chat}\n"
    "3. (Better search, optional)  ollama pull {embed}\n"
    "4. Make sure the Ollama app is open, then press 'Check again' in Settings."
)


class OllamaUnavailable(Exception):
    pass


class Ollama:
    def __init__(self, url: str, chat_model: str, embed_model: str, timeout: float = 300.0):
        self.url = url.rstrip("/")
        self.chat_model = chat_model
        self.embed_model = embed_model
        self.timeout = timeout

    # ---------- status ----------
    def list_models(self) -> list[str]:
        try:
            r = httpx.get(f"{self.url}/api/tags", timeout=3.0)
            r.raise_for_status()
        except (httpx.HTTPError, OSError) as exc:
            raise OllamaUnavailable(str(exc)) from exc
        return [m.get("name", "") for m in r.json().get("models", [])]

    @staticmethod
    def _has(models: list[str], wanted: str) -> bool:
        if wanted in models:
            return True
        if ":" not in wanted:
            return f"{wanted}:latest" in models
        return False

    def status(self) -> dict:
        try:
            models = self.list_models()
        except OllamaUnavailable:
            return {
                "running": False,
                "models": [],
                "chat_ready": False,
                "embed_ready": False,
                "help": self.help_text(),
            }
        chat_ready = self._has(models, self.chat_model)
        embed_ready = self._has(models, self.embed_model)
        help_text = ""
        if not chat_ready:
            help_text = (
                f"Ollama is running, but the model '{self.chat_model}' is not downloaded.\n"
                f"Open a terminal and run:  ollama pull {self.chat_model}"
            )
        return {
            "running": True,
            "models": models,
            "chat_ready": chat_ready,
            "embed_ready": embed_ready,
            "help": help_text,
        }

    def help_text(self) -> str:
        return INSTALL_HELP.format(chat=self.chat_model, embed=self.embed_model)

    # ---------- embeddings ----------
    def embed(self, texts: list[str], kind: str = "document") -> list[list[float]]:
        if "nomic" in self.embed_model:  # this model works best with task prefixes
            prefix = "search_query: " if kind == "query" else "search_document: "
            texts = [prefix + t for t in texts]
        try:
            r = httpx.post(
                f"{self.url}/api/embed",
                json={"model": self.embed_model, "input": texts},
                timeout=self.timeout,
            )
            r.raise_for_status()
        except (httpx.HTTPError, OSError) as exc:
            raise OllamaUnavailable(str(exc)) from exc
        return r.json().get("embeddings", [])

    # ---------- chat ----------
    def chat_stream(self, messages: list[dict], temperature: float = 0.3) -> Iterator[str]:
        payload = {
            "model": self.chat_model,
            "messages": messages,
            "stream": True,
            "options": {"temperature": temperature, "num_ctx": 8192, "num_predict": 1500, "repeat_penalty": 1.15},
        }
        try:
            with httpx.stream("POST", f"{self.url}/api/chat", json=payload, timeout=self.timeout) as r:
                if r.status_code != 200:
                    r.read()
                    raise OllamaUnavailable(r.text[:300])
                for line in r.iter_lines():
                    if not line:
                        continue
                    data = json.loads(line)
                    if data.get("error"):
                        raise OllamaUnavailable(data["error"])
                    piece = data.get("message", {}).get("content", "")
                    if piece:
                        yield piece
                    if data.get("done"):
                        break
        except (httpx.HTTPError, OSError) as exc:
            raise OllamaUnavailable(str(exc)) from exc

    def chat_json(self, messages: list[dict], temperature: float = 0.4) -> dict:
        payload = {
            "model": self.chat_model,
            "messages": messages,
            "stream": False,
            "format": "json",
            "options": {"temperature": temperature, "num_ctx": 8192, "num_predict": 2500},
        }
        try:
            r = httpx.post(f"{self.url}/api/chat", json=payload, timeout=self.timeout)
            r.raise_for_status()
        except (httpx.HTTPError, OSError) as exc:
            raise OllamaUnavailable(str(exc)) from exc
        content = r.json().get("message", {}).get("content", "")
        try:
            return json.loads(content)
        except ValueError:
            start, end = content.find("{"), content.rfind("}")
            if start >= 0 and end > start:
                return json.loads(content[start : end + 1])
            raise
