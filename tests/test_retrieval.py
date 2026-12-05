from schoolllm.retrieval import cosine, search, tokenize

CHUNKS = [
    {"id": "1", "text": "Photosynthesis turns light energy into glucose in the chloroplast.", "heading": "Biology"},
    {"id": "2", "text": "Pour résoudre une équation, on isole l'inconnue x.", "heading": "Maths"},
    {"id": "3", "text": "Der Dativ antwortet auf die Frage wem?", "heading": "Deutsch"},
    {"id": "4", "text": "The French Revolution started in 1789.", "heading": "History"},
]


def test_tokenize_folds_accents_and_stopwords():
    assert tokenize("Les équations du Élève") == ["equation", "eleve"]


def test_keyword_search_finds_the_right_lesson():
    assert search(CHUNKS, "what happens in the chloroplast?")[0]["id"] == "1"
    assert search(CHUNKS, "comment résoudre une equation")[0]["id"] == "2"
    assert search(CHUNKS, "Was ist der Dativ")[0]["id"] == "3"


def test_nothing_matches_returns_empty():
    assert search(CHUNKS, "quantum chromodynamics") == []
    assert search([], "anything") == []
    assert search(CHUNKS, "   ") == []


def test_top_k_and_scores():
    res = search(CHUNKS, "equation chloroplast revolution", k=2)
    assert len(res) == 2
    assert res[0]["score"] >= res[1]["score"]


def test_hybrid_uses_vectors():
    vectors = {"1": [1, 0], "2": [0, 1], "3": [0.1, 0.1], "4": [0, 0.2]}
    # no keyword overlap, but the vector points at chunk 2
    res = search(CHUNKS, "solve for the unknown", query_vec=[0, 1], vectors=vectors)
    assert res[0]["id"] == "2"


def test_cosine():
    assert cosine([1, 0], [1, 0]) == 1
    assert cosine([0, 0], [1, 0]) == 0
