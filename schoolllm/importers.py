"""Turn lesson files into plain text. Everything happens on this computer."""
from __future__ import annotations

import io
from pathlib import Path

TEXT_EXT = {".txt", ".md", ".markdown", ".tex", ".csv"}
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tif", ".tiff"}
SUPPORTED = TEXT_EXT | {".pdf", ".docx"} | IMAGE_EXT


class ImportErrorForUser(Exception):
    """A problem we can explain to the student in plain words."""


def _decode(data: bytes) -> str:
    if data[:2] in (b"\xff\xfe", b"\xfe\xff"):
        return data.decode("utf-16")
    for enc in ("utf-8-sig", "cp1252"):
        try:
            return data.decode(enc)
        except UnicodeDecodeError:
            continue
    return data.decode("latin-1")


def pdf_pages(data: bytes) -> list[str]:
    from pypdf import PdfReader

    try:
        reader = PdfReader(io.BytesIO(data))
        return [(page.extract_text() or "") for page in reader.pages]
    except Exception as exc:  # pypdf raises many different errors
        raise ImportErrorForUser(f"Could not read this PDF ({exc}).") from exc


def docx_text(data: bytes) -> str:
    import docx

    try:
        document = docx.Document(io.BytesIO(data))
    except Exception as exc:
        raise ImportErrorForUser(f"Could not read this Word file ({exc}).") from exc
    parts: list[str] = []
    for para in document.paragraphs:
        text = para.text.strip()
        if not text:
            parts.append("")
            continue
        style = (para.style.name or "").lower() if para.style is not None else ""
        if style.startswith("heading"):
            level = "".join(ch for ch in style if ch.isdigit()) or "1"
            parts.append("#" * min(int(level), 6) + " " + text)
        else:
            parts.append(text)
    for table in document.tables:
        for row in table.rows:
            parts.append(" | ".join(cell.text.strip() for cell in row.cells))
    return "\n".join(parts)


def image_text(data: bytes) -> str:
    """OCR for photos of notes. Optional: needs Tesseract + pytesseract + Pillow."""
    try:
        import pytesseract
        from PIL import Image
    except ImportError as exc:
        raise ImportErrorForUser(
            "Reading photos needs the optional OCR add-on. See 'Photos of notes' in the README."
        ) from exc
    try:
        image = Image.open(io.BytesIO(data))
        return pytesseract.image_to_string(image, lang="eng+fra+deu")
    except pytesseract.TesseractError:
        image = Image.open(io.BytesIO(data))
        return pytesseract.image_to_string(image)
    except pytesseract.TesseractNotFoundError as exc:
        raise ImportErrorForUser("Tesseract OCR is not installed. See 'Photos of notes' in the README.") from exc


def extract(filename: str, data: bytes) -> list[tuple[int | None, str]]:
    """Return a list of (page number or None, text) for a lesson file."""
    ext = Path(filename).suffix.lower()
    if ext not in SUPPORTED:
        raise ImportErrorForUser(
            f"'{ext or filename}' files are not supported yet. Use PDF, Word (.docx), text or Markdown."
        )
    if ext in TEXT_EXT:
        pages: list[tuple[int | None, str]] = [(None, _decode(data))]
    elif ext == ".pdf":
        pages = [(i + 1, t) for i, t in enumerate(pdf_pages(data))]
    elif ext == ".docx":
        pages = [(None, docx_text(data))]
    else:
        pages = [(None, image_text(data))]
    if not any(t.strip() for _, t in pages):
        hint = " It may be a scanned PDF (just pictures); try exporting it as text or use the OCR add-on." if ext == ".pdf" else ""
        raise ImportErrorForUser("No text found in this file." + hint)
    return pages
