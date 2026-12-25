"""Cuts a document where its author cut it: at the headings."""
from dataclasses import dataclass

MAX_CHARS = 900
OVERLAP_SENTENCES = 1


@dataclass(frozen=True)
class Chunk:
    heading: str
    content: str


def split_document(title: str, body: str) -> list[Chunk]:
    chunks: list[Chunk] = []
    heading, lines = title, []

    def close() -> None:
        text = " ".join(" ".join(lines).split())
        if text:
            chunks.extend(Chunk(heading, part) for part in _split_long(text))

    for line in body.splitlines():
        if line.startswith("#"):
            close()
            heading, lines = line.lstrip("# ").strip() or title, []
        else:
            lines.append(line)
    close()
    return chunks


def _split_long(text: str) -> list[str]:
    """Long sections are cut between sentences, and each part repeats the last sentence of the one before."""
    if len(text) <= MAX_CHARS:
        return [text]
    sentences = [s.strip() + "." for s in text.replace("؟", "؟.").split(".") if s.strip()]
    parts, current = [], []
    for sentence in sentences:
        if current and sum(map(len, current)) + len(sentence) > MAX_CHARS:
            parts.append(" ".join(current))
            current = current[-OVERLAP_SENTENCES:]
        current.append(sentence)
    parts.append(" ".join(current))
    return [p.replace("؟.", "؟") for p in parts]
