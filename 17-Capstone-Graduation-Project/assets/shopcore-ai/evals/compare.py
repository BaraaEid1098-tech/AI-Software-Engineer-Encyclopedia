"""Did the new version really get worse, or is it luck? Compares two result files question by question (McNemar).

python evals/compare.py evals/results/old.json evals/results/new.json --metric correct
"""
import argparse
import json
import sys
from math import comb
from pathlib import Path


def mcnemar(broke: int, fixed: int) -> float:
    """If nothing changed, "broke" and "fixed" are like coin flips. How rare is a result this one-sided?"""
    flips = broke + fixed
    if flips == 0:
        return 1.0
    tail = sum(comb(flips, k) for k in range(min(broke, fixed) + 1)) / 2**flips
    return min(1.0, 2 * tail)


def load(path: Path, metric: str) -> dict[str, bool]:
    return {r["id"]: r[metric] for r in json.loads(path.read_text("utf-8"))["rows"] if r.get(metric) is not None}


def main() -> int:
    options = argparse.ArgumentParser()
    options.add_argument("old", type=Path)
    options.add_argument("new", type=Path)
    options.add_argument("--metric", default="correct")
    args = options.parse_args()
    old, new = load(args.old, args.metric), load(args.new, args.metric)
    both = sorted(old.keys() & new.keys())
    broke = [i for i in both if old[i] and not new[i]]
    fixed = [i for i in both if new[i] and not old[i]]
    p = mcnemar(len(broke), len(fixed))
    print(f"{args.metric}: {len(both)} questions, broke {len(broke)}, fixed {len(fixed)}, p={p:.3f}")
    for question in broke[:10]:
        print("  broke:", question)
    worse = len(broke) > len(fixed) and p < 0.05
    print("STOP: worse than before" if worse else "OK: no proof that it is worse")
    return 1 if worse else 0


if __name__ == "__main__":
    sys.exit(main())
