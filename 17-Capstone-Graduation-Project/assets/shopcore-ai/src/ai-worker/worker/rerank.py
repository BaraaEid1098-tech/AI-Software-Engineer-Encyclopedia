"""Reads the question next to each passage and gives a score from 0 to 1."""
import math

from .text import terms


def _similar(a: str, b: str) -> float:
    if a == b:
        return 1.0
    if a.isdigit() or b.isdigit() or min(len(a), len(b)) < 3:
        return 0.0  # 14 and 140 look alike, but they are different facts
    left = {a[i : i + 2] for i in range(len(a) - 1)}
    right = {b[i : i + 2] for i in range(len(b) - 1)}
    dice = 2 * len(left & right) / (len(left) + len(right))
    return dice if dice >= 0.6 else 0.0


def rerank(query: str, passages: list[str]) -> list[float]:
    """How much of the question does this passage cover? Rare words count more than common ones."""
    wanted = list(dict.fromkeys(terms(query)))
    if not wanted:
        return [0.0] * len(passages)
    documents = [set(terms(p)) for p in passages]
    match = [[max((_similar(q, t) for t in doc), default=0.0) for q in wanted] for doc in documents]

    count = len(passages)
    weights = []
    for i in range(len(wanted)):
        # A word that no passage contains is as rare as a word that one passage contains, not rarer.
        seen_in = max(1, sum(1 for row in match if row[i] > 0))
        weights.append(math.log(1 + (count + 1) / (seen_in + 0.5)))
    total = sum(weights)

    scores = []
    for passage, row in zip(passages, match):
        coverage = sum(w * m for w, m in zip(weights, row)) / total
        # The first two lines are the title and the heading: a match there says what the passage is about.
        header = set(terms(" ".join(passage.split("\n")[:2])))
        in_header = sum(w for w, q in zip(weights, wanted) if any(_similar(q, t) for t in header)) / total
        scores.append(round(0.75 * coverage + 0.25 * in_header, 4))
    return scores
