import numpy as np
from fastapi.testclient import TestClient

from worker.chunking import MAX_CHARS, split_document
from worker.embedding import DIMENSIONS, embed_local
from worker.main import app
from worker.rerank import rerank
from worker.text import normalize, terms


def test_normalize_gives_one_spelling():
    assert normalize("الإِرجَاعُ") == normalize("الارجاع")


def test_different_forms_become_one_term():
    assert terms("بالإرجاع") == terms("الإرجاع") == terms("ترجيع")


def test_headings_become_chunk_borders():
    chunks = split_document("سياسة", "## المدة\nثلاثون يومًا.\n\n## الشرط\nمع الفاتورة.")
    assert [(c.heading, c.content) for c in chunks] == [("المدة", "ثلاثون يومًا."), ("الشرط", "مع الفاتورة.")]


def test_long_section_is_cut_between_sentences_with_overlap():
    body = " ".join(f"هذه الجملة رقم {i} في النص الطويل." for i in range(80))
    chunks = split_document("طويل", body)
    assert len(chunks) > 1
    assert all(len(c.content) <= MAX_CHARS + 60 and c.content.endswith(".") for c in chunks)
    assert chunks[0].content.split(". ")[-1].rstrip(".") in chunks[1].content


def test_embedding_is_stable_and_has_length_one():
    first, second = embed_local(["مدة الإرجاع"]), embed_local(["مدة الإرجاع"])
    assert first.shape == (1, DIMENSIONS) and np.array_equal(first, second)
    assert abs(np.linalg.norm(first[0]) - 1) < 1e-5
    assert abs(np.linalg.norm(embed_local(["؟؟؟"])[0]) - 1) < 1e-5  # empty text is still a valid vector


def test_close_questions_are_closer_than_far_ones():
    question, near, far = embed_local(["كم مدة إرجاع المنتج؟", "مدة الإرجاع ثلاثون يومًا", "نسبة الضريبة على الفاتورة"])
    assert question @ near > question @ far + 0.2


def test_reranker_prefers_the_right_passage_and_scores_nonsense_low():
    passages = ["الشحن\nمدة التوصيل\nيصل الطلب خلال يومين", "الإرجاع\nمدة الإرجاع\nيمكن إرجاع المنتج خلال 30 يومًا"]
    scores = rerank("كم مدة إرجاع المنتج؟", passages)
    assert scores[1] > scores[0] and scores[1] > 0.8
    assert max(rerank("ما عاصمة فرنسا؟", passages)) < 0.25


def test_http_api_checks_its_input():
    with TestClient(app) as client:
        assert client.get("/health").json() == {"status": "ok"}
        assert len(client.post("/embed", json={"texts": ["مرحبا"]}).json()["vectors"][0]) == DIMENSIONS
        assert client.post("/classify", json={"text": "أين طلبي رقم 1001؟"}).json()["intent"] == "order_status"
        assert client.post("/embed", json={"texts": []}).status_code == 422
        assert client.post("/rerank", json={"query": "", "passages": []}).status_code == 422
