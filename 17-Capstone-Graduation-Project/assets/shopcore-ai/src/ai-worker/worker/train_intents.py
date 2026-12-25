"""Trains the small intent classifier. Run: python -m worker.train_intents"""
import json
import sys
from pathlib import Path

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, f1_score
from sklearn.pipeline import make_pipeline

from .text import normalize

DATA = Path(__file__).parent.parent / "data"
MODEL_FILE = Path(__file__).parent / "intents.joblib"
MIN_MACRO_F1 = 0.85


def load(name: str) -> tuple[list[str], list[str]]:
    rows = [json.loads(line) for line in (DATA / name).read_text("utf-8").splitlines() if line.strip()]
    return [r["text"] for r in rows], [r["intent"] for r in rows]


def main() -> int:
    train_x, train_y = load("intents_train.jsonl")
    test_x, test_y = load("intents_test.jsonl")
    leaked = {normalize(t) for t in train_x} & {normalize(t) for t in test_x}
    if leaked:
        print(f"{len(leaked)} test sentences are also in the training file", file=sys.stderr)
        return 1

    # Letters, not words: "طلبي" and "طلبك" share most of their pieces.
    model = make_pipeline(
        TfidfVectorizer(preprocessor=normalize, analyzer="char_wb", ngram_range=(2, 5), sublinear_tf=True),
        LogisticRegression(C=20, max_iter=2_000, class_weight="balanced"),
    )
    model.fit(train_x, train_y)
    predicted = model.predict(test_x)
    score = f1_score(test_y, predicted, average="macro")
    print(classification_report(test_y, predicted, digits=3))
    print(f"train={len(train_x)} test={len(test_x)} macro_f1={score:.3f} (needs {MIN_MACRO_F1})")
    if score < MIN_MACRO_F1:
        return 1
    joblib.dump(model, MODEL_FILE)
    return 0


if __name__ == "__main__":
    sys.exit(main())
