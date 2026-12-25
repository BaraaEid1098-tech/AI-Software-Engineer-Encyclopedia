#!/usr/bin/env python3
"""Make assets/js/pics: one light script per lesson picture, for copies opened from a folder.

Browsers do not let a page opened with file:// read its own picture files, so the
"copy pictures for the AI" button (assets/js/ai-copy.js) loads these scripts there.
A copy served over http(s) reads the real pictures and does not need this folder.

Run after adding or changing pictures (needs Pillow):  python scripts/build_pictures.py
Only new or changed pictures are converted; scripts of removed pictures are deleted.
SVG pictures are stored as they are.
"""
from __future__ import annotations

import base64
import html
import io
import json
import re
import urllib.parse
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "js" / "pics"
SIDE, QUALITY = 1200, 74


def key_of(rel: str) -> str:
    return rel.rsplit(".", 1)[0].replace("/", "__")


def convert(rel: str) -> int:
    src, out = ROOT / rel, OUT / f"{key_of(rel)}.js"
    if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
        return 0
    if src.suffix.lower() == ".svg":
        kind, data = "svg+xml", src.read_bytes()
    else:
        with Image.open(src) as im:
            im = im.convert("RGBA" if "A" in im.mode or im.mode == "P" else "RGB")
            im.thumbnail((SIDE, SIDE), Image.LANCZOS)
            buf = io.BytesIO()
            im.save(buf, "WEBP", quality=QUALITY, method=4)
        kind, data = "webp", buf.getvalue()
    text = f"window.ENC_PICS=window.ENC_PICS||{{}};window.ENC_PICS[{json.dumps(key_of(rel), ensure_ascii=False)}]=\"data:image/{kind};base64,{base64.b64encode(data).decode('ascii')}\";\n"
    out.write_text(text, encoding="utf-8", newline="\n")
    return 1


def pictures() -> list[str]:
    found = set()
    for page in ROOT.glob("[0-9][0-9]-*/*.html"):
        for src in re.findall(r'<img\b[^>]*?\ssrc="([^"]+)"', page.read_text(encoding="utf-8")):
            src = urllib.parse.unquote(html.unescape(src).split("?")[0])
            if re.match(r"[a-z]+:", src):
                continue
            path = (page.parent / src).resolve()
            if path.is_file():
                found.add(path.relative_to(ROOT).as_posix())
    return sorted(found)


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    rels = pictures()
    if len({key_of(r) for r in rels}) != len(rels):
        raise SystemExit("two pictures share one name without extension")
    with ProcessPoolExecutor(max_workers=6) as pool:
        made = sum(pool.map(convert, rels, chunksize=16))
    wanted, gone = {f"{key_of(r)}.js" for r in rels}, 0
    for old in OUT.glob("*.js"):
        if old.name not in wanted:
            old.unlink()
            gone += 1
    size = sum(p.stat().st_size for p in OUT.glob("*.js"))
    print(f"pictures {len(rels)}, converted {made}, removed {gone}, folder {size / 1e6:.0f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
