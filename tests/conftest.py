import io
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))


def make_pdf(pages: list[str]) -> bytes:
    """Build a tiny real PDF with one line of text per page (no extra libraries)."""
    objs: list[bytes] = []
    n = len(pages)
    kids = " ".join(f"{3 + 2 * i} 0 R" for i in range(n))
    objs.append(b"<< /Type /Catalog /Pages 2 0 R >>")
    objs.append(f"<< /Type /Pages /Kids [{kids}] /Count {n} >>".encode())
    font_id = 3 + 2 * n
    for i, text in enumerate(pages):
        content = f"BT /F1 12 Tf 72 720 Td ({text}) Tj ET".encode()
        objs.append(
            f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents {4 + 2 * i} 0 R "
            f"/Resources << /Font << /F1 {font_id} 0 R >> >> >>".encode()
        )
        objs.append(b"<< /Length %d >>\nstream\n" % len(content) + content + b"\nendstream")
    objs.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
    out = io.BytesIO()
    out.write(b"%PDF-1.4\n")
    offsets = []
    for i, body in enumerate(objs, 1):
        offsets.append(out.tell())
        out.write(f"{i} 0 obj\n".encode() + body + b"\nendobj\n")
    xref = out.tell()
    out.write(f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode())
    for off in offsets:
        out.write(f"{off:010d} 00000 n \n".encode())
    out.write(f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode())
    return out.getvalue()


def make_docx(paragraphs: list[tuple[str, str | None]]) -> bytes:
    import docx

    d = docx.Document()
    for text, style in paragraphs:
        if style and style.startswith("Heading"):
            d.add_heading(text, level=int(style[-1]))
        else:
            d.add_paragraph(text)
    buf = io.BytesIO()
    d.save(buf)
    return buf.getvalue()


@pytest.fixture
def pdf_bytes():
    return make_pdf(["Photosynthesis happens in the chloroplast.", "Respiration releases energy in mitochondria."])


@pytest.fixture
def docx_bytes():
    return make_docx([
        ("Fractions", "Heading1"),
        ("To add fractions, find a common denominator first.", None),
        ("Equations", "Heading1"),
        ("To solve 2x + 3 = 11, subtract 3 then divide by 2.", None),
    ])


@pytest.fixture
def no_ollama(tmp_path, monkeypatch):
    """App with an empty data folder and Ollama pointing at a closed port (= not installed)."""
    monkeypatch.setenv("SCHOOL_LLM_DATA", str(tmp_path / "data"))
    monkeypatch.setenv("OLLAMA_URL", "http://127.0.0.1:9")
    from fastapi.testclient import TestClient

    from schoolllm.main import create_app

    app = create_app(tmp_path / "data")
    return TestClient(app)
