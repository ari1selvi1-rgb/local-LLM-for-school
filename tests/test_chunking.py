from schoolllm.chunking import chunk_pages, clean


def test_clean_collapses_whitespace():
    assert clean("a   b\r\n\r\n\r\n\r\nc\x00") == "a b\n\nc"


def test_short_text_is_one_chunk():
    chunks = chunk_pages([(3, "Just one short paragraph.")])
    assert len(chunks) == 1
    assert chunks[0].page == 3


def test_long_text_is_split_with_size_limit():
    para = " ".join(f"Sentence number {i} talks about cells." for i in range(300))
    chunks = chunk_pages([(None, para)], max_chars=500, overlap=100)
    assert len(chunks) > 5
    assert all(len(c.text) <= 500 + 110 for c in chunks)
    assert all(c.text.strip() for c in chunks)
    # overlap: the end of one chunk appears at the start of the next
    assert chunks[0].text[-40:].split()[-1] in chunks[1].text


def test_headings_are_remembered():
    text = "# Fractions\n\nAdd with a common denominator.\n\n# Equations\n\nDo the same to both sides."
    chunks = chunk_pages([(None, text)], max_chars=60, overlap=0)
    by_heading = {c.heading for c in chunks}
    assert {"Fractions", "Equations"} <= by_heading
    eq = [c for c in chunks if "both sides" in c.text][0]
    assert eq.heading == "Equations"


def test_huge_word_does_not_break():
    chunks = chunk_pages([(None, "x" * 5000)], max_chars=1000, overlap=0)
    assert sum(len(c.text) for c in chunks) == 5000
