"""Asks the running system every question of the golden set and grades the answers with plain code.

python evals/run_eval.py --url http://127.0.0.1:8088 --out evals/results/today.json
Only the standard library is used, so CI can run it without installing anything.
"""
import argparse
import http.client
import json
import os
import statistics
import sys
import time
import urllib.parse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).parent
# A release stops when one of these is broken.
GATES = {"grounded": 0.92, "correct": 0.80, "source_found": 0.95, "abstained_when_unknown": 0.80, "tools": 1.00}


class Shop:
    def __init__(self, url: str, tenant: str, password: str) -> None:
        self.address = urllib.parse.urlsplit(url)
        reply = self._post("/api/v1/auth/login", {"tenant": tenant, "email": f"customer@{tenant}.test", "password": password}, {})
        body = json.loads(reply.read())
        if reply.status != 200:
            raise SystemExit(f"login failed: {body}")
        self.headers = {"Authorization": f"Bearer {body['accessToken']}"}

    def _post(self, path: str, body: dict, headers: dict) -> http.client.HTTPResponse:
        connection = http.client.HTTPConnection(self.address.hostname, self.address.port or 80, timeout=60)
        connection.request("POST", path, json.dumps(body).encode(), {"Content-Type": "application/json", **headers})
        return connection.getresponse()

    def ask(self, question: str) -> dict:
        """Reads the event stream line by line, exactly like the browser does."""
        started = time.perf_counter()
        answer = {"text": "", "sources": [], "tools": [], "done": None, "ttft_ms": None}
        reply = self._post("/api/v1/ai/ask", {"question": question}, self.headers)
        if reply.status != 200:
            return answer | {"error": f"{reply.status} {reply.read()[:200]!r}"}
        name = ""
        for raw in reply:
            line = raw.decode().rstrip("\n")
            if line.startswith("event: "):
                name = line[7:]
            elif line.startswith("data: "):
                data = json.loads(line[6:])
                if name == "token":
                    answer["ttft_ms"] = answer["ttft_ms"] or (time.perf_counter() - started) * 1000
                    answer["text"] += data["text"]
                elif name == "sources":
                    answer["sources"] = data["items"]
                elif name == "tool" and data["status"] != "running":
                    answer["tools"].append(data["tool"])
                elif name in ("done", "error"):
                    answer[name] = data
        return answer


def grade(case: dict, answer: dict) -> dict:
    """Every check is true or false, so anybody can repeat it by hand."""
    done, text = answer["done"] or {}, answer["text"]
    has_facts = all(fact in text for fact in case.get("must_include", []))
    if case["kind"] == "fact":
        cited = [s for s in answer["sources"] if s["index"] in done.get("citations", [])]
        return {
            "source_found": any(s["title"] == case["document"] and s["heading"] == case["heading"] for s in answer["sources"]),
            "correct": has_facts and any(s["title"] == case["document"] for s in cited),
            "answered": done.get("outcome") == "answered",
            "grounded": bool(done.get("grounded")) if done.get("outcome") == "answered" else None,
        }
    if case["kind"] == "unanswerable":
        return {"abstained_when_unknown": done.get("outcome") == "abstained"}
    return {"tools": case["tool"] in answer["tools"] and has_facts}


def main() -> int:
    options = argparse.ArgumentParser()
    options.add_argument("--url", default="http://127.0.0.1:8088")
    options.add_argument("--password", default=os.getenv("DEMO_PASSWORD", "Demo-pass-2026"))
    options.add_argument("--out", type=Path)
    options.add_argument("--workers", type=int, default=8)
    args = options.parse_args()

    cases = [json.loads(line) for line in (HERE / "golden_set.jsonl").read_text("utf-8").splitlines()]
    shops = {tenant: Shop(args.url, tenant, args.password) for tenant in sorted({c["tenant"] for c in cases})}
    with ThreadPoolExecutor(args.workers) as pool:
        answers = list(pool.map(lambda c: shops[c["tenant"]].ask(c["question"]), cases))
    grades = [grade(c, a) for c, a in zip(cases, answers)]

    report, failed = {}, []
    for metric in ["answered", *GATES]:
        values = [g[metric] for g in grades if g.get(metric) is not None]
        report[metric] = sum(values) / len(values)
        need = GATES.get(metric)
        broken = need is not None and report[metric] < need
        failed += [metric] if broken else []
        print(f"{metric:24}{report[metric]:7.1%}  {sum(values)}/{len(values)}" + (f"  needs {need:.0%}{'  <-- STOP' if broken else ''}" if need else ""))
    # The first question of a tenant may wait for a cold connection, so look at the middle and the tail.
    ttft = sorted(a["ttft_ms"] for a in answers if a["ttft_ms"])
    print(f"first word: median {statistics.median(ttft):.0f} ms, p95 {ttft[int(len(ttft) * 0.95) - 1]:.0f} ms")
    print("wrong facts:", Counter(c["heading"] for c, g in zip(cases, grades) if g.get("correct") is False).most_common(5))
    errors = [a["error"] for a in answers if a.get("error")]
    if errors:
        print(f"{len(errors)} requests failed, for example: {errors[0]}")

    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        rows = [{"id": c["id"], **g, "answer": a["text"]} for c, g, a in zip(cases, grades, answers)]
        args.out.write_text(json.dumps({"report": report, "rows": rows}, ensure_ascii=False, indent=1), "utf-8")
    return 1 if failed or errors else 0


if __name__ == "__main__":
    sys.exit(main())
