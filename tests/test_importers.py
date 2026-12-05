import pytest

from schoolllm.importers import ImportErrorForUser, extract


def test_txt_and_markdown():
    assert extract("notes.txt", "Bonjour à tous".encode("utf-8")) == [(None, "Bonjour à tous")]
    assert extract("notes.md", b"# Title\nbody")[0][1].startswith("# Title")


def test_other_encodings():
    assert extract("a.txt", "Größe".encode("cp1252"))[0][1] == "Größe"
    assert extract("b.txt", "Élève".encode("utf-16"))[0][1] == "Élève"


def test_pdf_keeps_page_numbers(pdf_bytes):
    pages = extract("bio.pdf", pdf_bytes)
    assert [p for p, _ in pages] == [1, 2]
    assert "chloroplast" in pages[0][1]
    assert "mitochondria" in pages[1][1]


def test_docx_headings_become_markdown(docx_bytes):
    (page, text), = extract("maths.docx", docx_bytes)
    assert page is None
    assert "# Fractions" in text
    assert "common denominator" in text


def test_unsupported_and_empty():
    with pytest.raises(ImportErrorForUser):
        extract("song.mp3", b"123")
    with pytest.raises(ImportErrorForUser):
        extract("empty.txt", b"   \n ")
    with pytest.raises(ImportErrorForUser):
        extract("broken.pdf", b"not a pdf")
