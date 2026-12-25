#!/usr/bin/env python3
"""Rebuild the offline page bundles, search index, and file manifest.

Run from any directory:
    python scripts/rebuild_artifacts.py --check
    python scripts/rebuild_artifacts.py --write

Only raw HTML files are treated as page-content sources. The script regenerates
the individual gzip/base64 files in assets/js/pages/, the gzip/base64 search
index in assets/js/search-index.pack.js, and FILE_MANIFEST.json.

--check is read-only. It compares packed page contents after decompression,
compares search documents by their current {f,t,a,d,s,k} schema, and checks
manifest hashes, sizes, scope, and file counts. It exits 0 when synchronized,
1 when generated artifacts differ, and 2 for invalid input or I/O errors.

--write rebuilds the generated outputs and manifest. Individual compressed
pages that already decompress to the source HTML are left untouched. Run --write after the source HTML and navigation edits are complete.
"""

from __future__ import annotations

import argparse
import base64
import gzip
import hashlib
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
PAGES_DIR = ROOT / "assets" / "js" / "pages"
SEARCH_PACK = ROOT / "assets" / "js" / "search-index.pack.js"
NAV_DATA = ROOT / "assets" / "js" / "nav-data.js"
MANIFEST = ROOT / "FILE_MANIFEST.json"

# belongs to the repository, not to the encyclopedia
REPO_ONLY = {".git", ".github", ".gitignore", ".gitattributes", "README.md", "docs", "Claude outputs", ".wrangler", "node_modules"}

SKIP_TAGS = {"script", "style", "svg", "noscript"}
HEADING_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6"}
CHUNK_SUFFIX = re.compile(r"--t\d+(?=\.html$)")
SEARCH_SNIPPET_LIMIT = 140
SEARCH_KEYWORD_LIMIT = 1600


def compact(text: str) -> str:
    return " ".join(text.split())


class PageExtractor(HTMLParser):
    """Collect the visible title and section summaries used by search."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self._skip_depth = 0
        self._in_title = False
        self._in_main = False
        self._capture: dict[str, Any] | None = None
        self._section_stack: list[dict[str, Any] | None] = []
        self.document_title: list[str] = []
        self.description = ""
        self.headings: list[tuple[int, str]] = []
        self.paragraphs: list[tuple[str, str]] = []
        self.sections: list[dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)

        if self._skip_depth:
            if tag in SKIP_TAGS:
                self._skip_depth += 1
            return
        if tag in SKIP_TAGS:
            self._skip_depth = 1
            return

        if self._capture is not None and tag != self._capture["tag"]:
            # The former search builder converted markup boundaries into
            # spaces. Keep adjacent inline nodes from collapsing together
            # (for example, code followed by punctuation).
            self._capture["parts"].append(" ")

        if tag == "title":
            self._in_title = True
        if tag == "meta" and values.get("name", "").lower() == "description":
            self.description = values.get("content") or ""
        if tag == "main" and values.get("id") == "main":
            self._in_main = True

        if not self._in_main:
            return

        if tag == "section":
            classes = set((values.get("class") or "").split())
            record = None
            if "section" in classes and values.get("id"):
                record = {
                    "id": values["id"] or "",
                    "title": "",
                    "snippet": "",
                }
                self.sections.append(record)
            self._section_stack.append(record)

        if tag in HEADING_TAGS and self._capture is None:
            self._capture = {
                "tag": tag,
                "kind": "heading",
                "parts": [],
                "section": self._current_section(),
            }
        elif tag == "p" and self._capture is None:
            self._capture = {
                "tag": tag,
                "kind": "paragraph",
                "parts": [],
                "section": self._current_section(),
                "class": values.get("class") or "",
            }

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_endtag(self, tag: str) -> None:
        if self._skip_depth:
            if tag in SKIP_TAGS:
                self._skip_depth -= 1
            return

        if self._in_title and tag == "title":
            self._in_title = False

        if self._capture is not None and tag == self._capture["tag"]:
            capture = self._capture
            self._capture = None
            value = compact("".join(capture["parts"]))
            if value:
                if capture["kind"] == "heading":
                    level = int(capture["tag"][1])
                    self.headings.append((level, value))
                    section = capture["section"]
                    if level in (2, 3) and section is not None and not section["title"]:
                        section["title"] = value
                else:
                    self.paragraphs.append((capture["class"], value))
                    section = capture["section"]
                    if section is not None and not section["snippet"]:
                        section["snippet"] = value[:SEARCH_SNIPPET_LIMIT]
        elif self._capture is not None:
            self._capture["parts"].append(" ")

        if tag == "section" and self._in_main and self._section_stack:
            self._section_stack.pop()
        if tag == "main" and self._in_main:
            self._in_main = False

    def handle_data(self, data: str) -> None:
        if self._skip_depth:
            return
        if self._in_title:
            self.document_title.append(data)
        if self._capture is not None:
            self._capture["parts"].append(data)

    def _current_section(self) -> dict[str, str] | None:
        for item in reversed(self._section_stack):
            if item is not None:
                return item
        return None


def parse_nav_data() -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]], dict[str, dict[str, Any]]]:
    source = NAV_DATA.read_text(encoding="utf-8")
    match = re.search(r"window\.ENC_NAV\s*=\s*(\[.*\])\s*;?\s*$", source, re.DOTALL)
    if not match:
        raise ValueError(f"Could not parse navigation data in {NAV_DATA.relative_to(ROOT)}")
    domains = json.loads(match.group(1))
    lessons: dict[str, dict[str, Any]] = {}
    domain_by_folder: dict[str, dict[str, Any]] = {}
    for domain in domains:
        folder = domain["folder"]
        domain_by_folder[folder] = domain
        for lesson in domain.get("lessons", []):
            lessons[lesson["f"]] = {
                **lesson,
                "n": domain["n"],
                "folder": folder,
            }
    return domains, lessons, domain_by_folder


def html_paths() -> list[Path]:
    paths = [
        path
        for path in ROOT.rglob("*.html")
        if "assets" not in path.relative_to(ROOT).parts
    ]
    # Keep domain pages first, matching the current search index layout, then
    # place the three root-level pages at the end.
    return sorted(
        paths,
        key=lambda path: (
            1 if path.parent == ROOT else 0,
            path.relative_to(ROOT).as_posix(),
        ),
    )


def page_key(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def individual_asset_path(key: str) -> Path:
    return PAGES_DIR / (key.replace("/", "__") + ".js")


def decode_gzip_base64(value: str) -> bytes:
    return gzip.decompress(base64.b64decode(value, validate=True))


def compress_gzip_base64(data: bytes) -> str:
    compressed = gzip.compress(data, compresslevel=9, mtime=0)
    return base64.b64encode(compressed).decode("ascii")


def parse_individual_asset(path: Path) -> tuple[str, bytes] | None:
    try:
        source = path.read_text(encoding="utf-8")
        match = re.fullmatch(
            r'window\.ENC_PAGES=window\.ENC_PAGES\|\|\{\};'
            r'window\.ENC_PAGES\["([^"]+)"\]="([A-Za-z0-9+/=]+)";\s*',
            source,
        )
        if not match:
            return None
        return match.group(1), decode_gzip_base64(match.group(2))
    except (OSError, UnicodeError, ValueError, EOFError, gzip.BadGzipFile):
        return None


def parse_search_pack() -> list[dict[str, Any]] | None:
    try:
        source = SEARCH_PACK.read_text(encoding="utf-8")
        match = re.fullmatch(
            r'window\.ENC_SEARCH_PACK="([A-Za-z0-9+/=]+)";\s*',
            source,
        )
        if not match:
            return None
        value = json.loads(decode_gzip_base64(match.group(1)))
        if not isinstance(value, list):
            return None
        return value
    except (OSError, UnicodeError, ValueError, EOFError, gzip.BadGzipFile):
        return None


def first_heading(extractor: PageExtractor, level: int) -> str:
    return next((text for current, text in extractor.headings if current == level), "")


def clean_root_title(title: str) -> str:
    suffix = " — AI Software Engineer Encyclopedia"
    if title.endswith(suffix):
        return title[:-len(suffix)].strip()
    return title.strip()


def make_search_document(
    path: Path,
    extractor: PageExtractor,
    domains: list[dict[str, Any]],
    lessons: dict[str, dict[str, Any]],
    domain_by_folder: dict[str, dict[str, Any]],
) -> dict[str, Any]:
    key = page_key(path)
    folder = path.parent.name if path.parent != ROOT else ""
    domain = domain_by_folder.get(folder)
    domain_number = int(domain["n"]) if domain else 0
    is_chunk = CHUNK_SUFFIX.search(path.name) is not None
    lesson = lessons.get(key)

    if path.parent == ROOT:
        title = clean_root_title(compact("".join(extractor.document_title)))
        arabic_title = first_heading(extractor, 1) or title
        domain_number = 0
    elif path.name == "index.html" and domain is not None:
        title = clean_root_title(compact("".join(extractor.document_title)))
        arabic_title = domain["ar"]
    elif is_chunk:
        parent_name = CHUNK_SUFFIX.sub("", path.name)
        parent_key = f"{folder}/{parent_name}"
        parent_lesson = lessons.get(parent_key)
        document_title = compact("".join(extractor.document_title))
        title = document_title.split(" · ", 1)[0].strip()
        if not title:
            title = first_heading(extractor, 1) or clean_root_title(document_title)
        arabic_title = (
            parent_lesson.get("a", "")
            if parent_lesson
            else (first_heading(extractor, 1) or title)
        )
        if parent_lesson:
            domain_number = int(parent_lesson["n"])
    elif lesson is not None:
        title = lesson["t"]
        arabic_title = lesson["a"]
        domain_number = int(lesson["n"])
    else:
        # A standalone lesson page that has not yet been added to nav-data.js.
        # Keep it searchable and make the missing navigation entry visible in
        # the --check report instead of silently dropping it.
        subtitle = next(
            (text for css, text in extractor.paragraphs if "sub" in css.split()),
            "",
        )
        title = subtitle or first_heading(extractor, 1) or clean_root_title(
            compact("".join(extractor.document_title))
        )
        arabic_title = first_heading(extractor, 1) or title

    sections = [
        [
            section["id"],
            section["title"],
            section["snippet"][:SEARCH_SNIPPET_LIMIT],
        ]
        for section in (extractor.sections if is_chunk else [])
        if section["id"] and section["title"]
    ]

    keyword_parts: list[str] = []
    if extractor.description:
        keyword_parts.append(compact(extractor.description))
    keyword_parts.extend(
        heading
        for level, heading in extractor.headings
        if level >= 2 and heading
    )
    keywords = " · ".join(keyword_parts)[:SEARCH_KEYWORD_LIMIT]
    if not keywords:
        keywords = " · ".join(part for part in (title, arabic_title) if part)

    return {
        "f": key,
        "t": title,
        "a": arabic_title,
        "d": domain_number,
        "s": sections,
        "k": keywords,
    }


def build_search_documents(
    paths: list[Path],
    domains: list[dict[str, Any]],
    lessons: dict[str, dict[str, Any]],
    domain_by_folder: dict[str, dict[str, Any]],
) -> list[dict[str, Any]]:
    documents: list[dict[str, Any]] = []
    for path in paths:
        extractor = PageExtractor()
        extractor.feed(path.read_text(encoding="utf-8", errors="replace"))
        documents.append(
            make_search_document(path, extractor, domains, lessons, domain_by_folder)
        )
    return documents


def asset_text(key: str, raw: bytes) -> str:
    payload = compress_gzip_base64(raw)
    return (
        "window.ENC_PAGES=window.ENC_PAGES||{};"
        f'window.ENC_PAGES["{key}"]="{payload}";\n'
    )


def search_pack_text(documents: list[dict[str, Any]]) -> str:
    data = json.dumps(documents, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    return f'window.ENC_SEARCH_PACK="{compress_gzip_base64(data)}";\n'


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def manifest_scope(domain_count: int, lesson_count: int, html_count: int) -> str:
    return (
        f"final tree, {domain_count} domains, {lesson_count} nav lessons, "
        f"{html_count} HTML files, ROADMAP.html + PROJECTS.html, "
        "compact search index + one packed file per page"
    )


def build_manifest(
    domains: list[dict[str, Any]],
    lessons: dict[str, dict[str, Any]],
    paths: list[Path],
) -> dict[str, Any]:
    all_files = [
        path
        for path in ROOT.rglob("*")
        if path.is_file() and path.resolve() != MANIFEST.resolve() and path.relative_to(ROOT).parts[0] not in REPO_ONLY and "__pycache__" not in path.parts
    ]
    all_files.sort(
        key=lambda path: (
            0 if path.parent == ROOT else 1,
            path.relative_to(ROOT).as_posix(),
        )
    )
    entries = []
    for path in all_files:
        entries.append(
            {
                "path": path.relative_to(ROOT).as_posix(),
                "sha256": sha256_file(path),
                "size": path.stat().st_size,
            }
        )
    return {
        "format": "sha256-file-manifest-v1",
        "scope": manifest_scope(len(domains), len(lessons), len(paths)),
        "files": entries,
    }


def manifest_text(value: dict[str, Any]) -> str:
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"


def check_individual_pages(paths: list[Path]) -> tuple[int, int, int]:
    expected = {page_key(path): path for path in paths}
    existing = {
        path.name[:-3].replace("__", "/"): path
        for path in PAGES_DIR.glob("*.js")
    }
    missing = len(set(expected) - set(existing))
    extra = len(set(existing) - set(expected))
    stale = 0
    for key, source_path in expected.items():
        asset_path = existing.get(key)
        if asset_path is None:
            continue
        parsed = parse_individual_asset(asset_path)
        if parsed is None or parsed[0] != key or parsed[1] != source_path.read_bytes():
            stale += 1
    return missing, extra, stale


def compare_search(
    current: list[dict[str, Any]] | None,
    expected: list[dict[str, Any]],
) -> tuple[int, int, int, int | None]:
    if current is None:
        return len(expected), 0, len(expected), None
    current_by_path = {
        item.get("f"): item for item in current if isinstance(item, dict)
    }
    expected_by_path = {item["f"]: item for item in expected}
    missing = len(set(expected_by_path) - set(current_by_path))
    extra = len(set(current_by_path) - set(expected_by_path))
    changed_docs = 0
    changed_fields = 0
    for key in set(expected_by_path) & set(current_by_path):
        old = current_by_path[key]
        new = expected_by_path[key]
        fields = [field for field in ("f", "t", "a", "d", "s", "k") if old.get(field) != new.get(field)]
        if fields:
            changed_docs += 1
            changed_fields += len(fields)
    return missing, extra, changed_docs, changed_fields


def compare_manifest(expected: dict[str, Any]) -> tuple[bool, int, int, int, bool]:
    try:
        current = json.loads(MANIFEST.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError):
        return False, len(expected["files"]), 0, 0, True
    current_entries = {
        item.get("path"): item
        for item in current.get("files", [])
        if isinstance(item, dict)
    }
    expected_entries = {item["path"]: item for item in expected["files"]}
    missing = len(set(expected_entries) - set(current_entries))
    extra = len(set(current_entries) - set(expected_entries))
    changed = sum(
        current_entries[key] != expected_entries[key]
        for key in set(current_entries) & set(expected_entries)
    )
    scope_changed = (
        current.get("format") != expected["format"]
        or current.get("scope") != expected["scope"]
    )
    return not (missing or extra or changed or scope_changed), missing, extra, changed, scope_changed


def write_if_different(path: Path, text: str) -> bool:
    if path.exists():
        try:
            if path.read_text(encoding="utf-8") == text:
                return False
        except (OSError, UnicodeError):
            pass
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8", newline="\n")
    return True


def write_individual_pages(paths: list[Path]) -> tuple[int, int]:
    changed = 0
    for source_path in paths:
        key = page_key(source_path)
        target = individual_asset_path(key)
        current = parse_individual_asset(target) if target.exists() else None
        raw = source_path.read_bytes()
        if current is not None and current[0] == key and current[1] == raw:
            continue
        write_if_different(target, asset_text(key, raw))
        changed += 1
    expected_names = {individual_asset_path(page_key(path)).name for path in paths}
    extra_paths = [path for path in PAGES_DIR.glob("*.js") if path.name not in expected_names]
    return changed, len(extra_paths)


def write_search_pack(documents: list[dict[str, Any]]) -> bool:
    current = parse_search_pack()
    if current == documents:
        return False
    return write_if_different(SEARCH_PACK, search_pack_text(documents))


def run_check(
    paths: list[Path],
    domains: list[dict[str, Any]],
    lessons: dict[str, dict[str, Any]],
    domain_by_folder: dict[str, dict[str, Any]],
) -> int:
    documents = build_search_documents(paths, domains, lessons, domain_by_folder)
    individual = check_individual_pages(paths)
    search = compare_search(parse_search_pack(), documents)
    expected_manifest = build_manifest(domains, lessons, paths)
    manifest = compare_manifest(expected_manifest)

    print(f"Raw HTML pages: {len(paths)}")
    print(
        "Individual page packs: "
        f"missing={individual[0]}, extra={individual[1]}, stale={individual[2]}"
    )
    if search[3] is None:
        print(f"Search index: unreadable; expected documents={len(documents)}")
    else:
        print(
            "Search index: "
            f"missing={search[0]}, extra={search[1]}, changed-documents={search[2]}, "
            f"changed-fields={search[3]}"
        )
    if manifest[0]:
        print(f"FILE_MANIFEST.json: matches ({len(expected_manifest['files'])} files)")
    else:
        print(
            "FILE_MANIFEST.json: "
            f"missing={manifest[1]}, extra={manifest[2]}, changed={manifest[3]}, "
            f"scope-changed={manifest[4]}"
        )
    drift = any(individual) or any(
        value for value in search[:3]
    ) or bool(search[3]) or not manifest[0]
    if drift:
        print("Result: artifacts differ from the current HTML and generated search schema.")
        return 1
    print("Result: generated artifacts are synchronized.")
    return 0


def run_write(
    paths: list[Path],
    domains: list[dict[str, Any]],
    lessons: dict[str, dict[str, Any]],
    domain_by_folder: dict[str, dict[str, Any]],
) -> int:
    individual_changed, extras = write_individual_pages(paths)
    documents = build_search_documents(paths, domains, lessons, domain_by_folder)
    search_changed = write_search_pack(documents)
    expected_manifest = build_manifest(domains, lessons, paths)
    manifest_changed = write_if_different(MANIFEST, manifest_text(expected_manifest))

    print(f"Raw HTML pages: {len(paths)}")
    print(f"Individual page packs updated: {individual_changed}; extra packs: {extras}")
    print(f"Search index documents: {len(documents)}; updated: {'yes' if search_changed else 'no'}")
    print(f"Manifest files: {len(expected_manifest['files'])}; updated: {'yes' if manifest_changed else 'no'}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group(required=True)
    modes.add_argument("--check", action="store_true", help="Compare generated artifacts without writing.")
    modes.add_argument("--write", action="store_true", help="Rebuild generated artifacts from raw HTML.")
    args = parser.parse_args()

    try:
        domains, lessons, domain_by_folder = parse_nav_data()
        paths = html_paths()
        if len({page_key(path) for path in paths}) != len(paths):
            raise ValueError("Duplicate relative HTML page paths were found.")
        packed_names = [individual_asset_path(page_key(path)).name for path in paths]
        if len(set(packed_names)) != len(packed_names):
            raise ValueError("Two HTML paths map to the same individual packed-page filename.")
        if args.check:
            return run_check(paths, domains, lessons, domain_by_folder)
        return run_write(paths, domains, lessons, domain_by_folder)
    except (OSError, UnicodeError, ValueError, json.JSONDecodeError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
