#!/usr/bin/env python3
"""Build the folder that is uploaded to Cloudflare Pages.

    pip install pillow
    python scripts/rebuild_artifacts.py --write
    python scripts/build_cloudflare.py [--out FOLDER]

The source encyclopedia is only read. The result (default:
../Encyclopedia-Cloudflare/site) holds:

* every page, with large PNG/JPEG pictures saved as WebP and the links updated;
* assets/download/: the ZIP edition and the one-file HTML edition, both cut
  into parts of 20 MB or less. assets/js/extras.js joins them in the browser;
* 404.html and _headers for Cloudflare Pages.

No file in the result is larger than 25 MiB (the Cloudflare Pages limit).
Pages opened from the ZIP or the one-file edition work without a server.
"""
from __future__ import annotations

import argparse
import base64
import gzip
import hashlib
import html
import io
import json
import mimetypes
import posixpath
import re
import shutil
import sys
import zipfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from urllib.parse import quote, unquote

ROOT = Path(__file__).resolve().parents[1]
NAME = "AI-Software-Engineer-Encyclopedia"
SKIP_TOP = {"Claude outputs", "scripts", "FILE_MANIFEST.json", "README.md", "docs", ".git", ".github", ".gitignore", ".gitattributes", ".wrangler", "node_modules"}
LIMIT = 25 * 1024 * 1024
PART = 4 * 1024 * 1024  # small, so an upload over a slow line does not time out
MAX_SIDE = 1800
MARK = ".encyclopedia-build"
MIME = {".webp": "image/webp", ".woff": "font/woff", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".js": "text/javascript", ".zip": "application/zip"}


def mime(path: str) -> str:
    ext = posixpath.splitext(path)[1].lower()
    return MIME.get(ext) or (mimetypes.guess_type(path)[0] if ext in {".png", ".jpg", ".jpeg", ".gif", ".ico"} else None) or "text/plain;charset=utf-8"


def to_webp(job: tuple[str, str]) -> tuple[str, bool]:
    from PIL import Image

    source, target = job
    with Image.open(source) as im:
        if getattr(im, "is_animated", False):
            return source, False
        im.load()
        im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "PA") or "transparency" in im.info else "RGB")
        if max(im.size) > MAX_SIDE:
            k = MAX_SIDE / max(im.size)
            im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=84, method=4)
    if buf.tell() > 0.9 * Path(source).stat().st_size:
        return source, False
    Path(target).write_bytes(buf.getvalue())
    return source, True


def page_job(job: tuple[str, str, dict[str, str]]) -> tuple[str, str]:
    """Update picture links, write the page and its packed copy; return (key, base64 gzip)."""
    out, rel, moved = job
    text = (ROOT / rel).read_bytes().decode("utf-8")
    folder = posixpath.dirname(rel)

    def fix(m: re.Match[str]) -> str:
        url = html.unescape(m[3])
        if re.match(r"[a-z][a-z0-9+.-]*:|[/#]", url, re.I):
            return m[0]
        path, mark, rest = re.match(r"([^?#]*)([?#]?)(.*)", url, re.S).groups()
        new = moved.get(posixpath.normpath(posixpath.join(folder, unquote(path))))
        if not new:
            return m[0]
        return f"{m[1]}{m[2]}{html.escape(quote(posixpath.relpath(new, folder or '.')) + mark + rest)}{m[2]}"

    def tag(m: re.Match[str]) -> str:
        return re.sub(r"(\s(?:src|href|data-src|poster)\s*=\s*)([\"'])(.*?)\2", fix, m[0], flags=re.S)

    raw = re.sub(r"<(?:img|a|source|video|image|link)\b[^>]*>", tag, text).encode("utf-8")
    (Path(out) / rel).write_bytes(raw)
    packed = base64.b64encode(gzip.compress(raw, 9, mtime=0)).decode("ascii")
    name = rel.replace("/", "__") + ".js"
    (Path(out) / "assets/js/pages" / name).write_text(
        f'window.ENC_PAGES=window.ENC_PAGES||{{}};window.ENC_PAGES["{rel}"]="{packed}";\n', encoding="utf-8", newline="\n")
    return rel, packed


def split(path_base: Path, data: bytes) -> list[dict[str, object]]:
    parts = []
    for i in range(0, len(data), PART):
        # .wasm, not .bin: download managers such as IDM catch .bin and .zip requests and answer 204 to the page
        name = f"{path_base.name}.part{i // PART + 1:02d}.wasm"
        chunk = data[i:i + PART]
        (path_base.parent / name).write_bytes(chunk)
        parts.append({"f": name, "size": len(chunk)})
    return parts


def inline_css(site: Path, rel: str) -> str:
    folder = posixpath.dirname(rel)

    def data(m: re.Match[str]) -> str:
        url = m[1].strip("\"'")
        if re.match(r"data:|#|%23|https?:", url):
            return m[0]
        path = posixpath.normpath(posixpath.join(folder, url.split("?")[0].split("#")[0]))
        return f"url(data:{mime(path)};base64,{base64.b64encode((site / path).read_bytes()).decode()})"

    return re.sub(r"url\((\"(?:[^\"\\]|\\.)*\"|'(?:[^'\\]|\\.)*'|[^)\"']*)\)", data, (site / rel).read_text(encoding="utf-8"))


PRELUDE = r"""(function(){'use strict';
/* one-file edition: every page, script and picture is a <script type="text/plain"> tag of this document */
var W=window,D=document,base=new URL('./',location.href).href,own=location.href.split('#')[0],urls={};W.ENC_SINGLE=1;
function rel(u){if(u.indexOf(base)!==0)return null;try{return decodeURIComponent(u.slice(base.length).split(/[?#]/)[0]);}catch(e){return null;}}
function blob(r){if(urls[r])return urls[r];var t=D.getElementById('f:'+r);if(!t)return null;var b=atob(t.textContent),n=b.length,u=new Uint8Array(n),i;for(i=0;i<n;i++)u[i]=b.charCodeAt(i);return urls[r]=URL.createObjectURL(new Blob([u],{type:t.getAttribute('data-t')}));}
function page(u){var r=rel(u);if(!r||!D.getElementById('p:'+r))return null;var h=u.indexOf('#');return own+'#!/'+encodeURI(r)+(h>0&&h<u.length-1?'::'+u.slice(h+1):'');}
W.ENC_PAGES=new Proxy({},{get:function(t,k){var e=typeof k==='string'&&D.getElementById('p:'+k);return e?e.textContent:undefined;}});
W.ENC_ASSET=function(u,a){if(a){var p=page(u);if(p)return p;}var r=rel(u),b=r&&blob(r);if(b&&a)a.setAttribute('download',r.split('/').pop());return b;};
var P=HTMLScriptElement.prototype,d=Object.getOwnPropertyDescriptor(P,'src');
Object.defineProperty(P,'src',{configurable:true,get:function(){var v=this.getAttribute('data-src');return v?new URL(v,base).href:d.get.call(this);},set:function(v){var r=rel(new URL(v,base).href),b=r&&blob(r);if(b)Element.prototype.setAttribute.call(this,'data-src',r);d.set.call(this,b||v);}});
P.setAttribute=function(n,v){if(n==='src')this.src=v;else Element.prototype.setAttribute.call(this,n,v);};
function link(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.getAttribute('href').charAt(0)==='#')return;var p=page(a.href);if(p)a.href=p;}
['pointerdown','click','auxclick','keydown'].forEach(function(n){D.addEventListener(n,link,true);});
})();"""


def single_file(site: Path, packed: dict[str, str]) -> bytes:
    index = (site / "index.html").read_text(encoding="utf-8")
    scripts = re.findall(r'<script defer="" src="([^"]+)"></script>\s*', index)
    index = re.sub(r'<script defer="" src="[^"]+"></script>\s*', "", index)
    for css in re.findall(r'<link href="([^"]+)" rel="stylesheet"/>', index):
        index = index.replace(f'<link href="{css}" rel="stylesheet"/>', "<style>" + inline_css(site, css) + "</style>")
    index = index.replace("<title>", f"<script>{PRELUDE}</script>\n<title>", 1)
    wait = ('<div id="encOpening" role="status" style="position:fixed;z-index:999;left:50%;bottom:24px;transform:translateX(-50%);padding:12px 22px;border-radius:99px;'
            'background:#13191F;color:#F3E9DC;border:1px solid #D9A066;font:600 15px/1.6 Tahoma,Arial,sans-serif">جارٍ فتح الموسوعة كاملة… لحظات</div>')
    head, tail = index.rsplit("</body>", 1)
    out = [head, wait]
    out += [f'<script type="text/plain" id="p:{html.escape(k)}">{v}</script>\n' for k, v in sorted(packed.items())]
    inline = set(scripts)
    for path in sorted(p for p in site.rglob("*") if p.is_file()):
        rel = path.relative_to(site).as_posix()
        if rel in inline or rel == "_headers" or rel in packed or rel == "assets/css/style.css" or rel.startswith(
                ("assets/js/pages/", "assets/download/", "assets/fonts/", "assets/katex/", "assets/themes/")):
            continue
        out.append(f'<script type="text/plain" id="f:{html.escape(rel)}" data-t="{mime(rel)}">{base64.b64encode(path.read_bytes()).decode()}</script>\n')
    for src in scripts:
        code = (site / src).read_text(encoding="utf-8")
        code = re.sub(r"</(script)", r"<\\/\1", code, flags=re.I).replace("<!--", "<\\!--")
        out.append(f'<script data-src="{src}">{code}</script>\n')
    out.append("<script>if(window.ENC_ABSOLUTIZE)ENC_ABSOLUTIZE(document.querySelector('.page'),new URL('./',location.href).href);document.getElementById('encOpening').remove();</script>")
    out += ["</body>", tail]
    return "".join(out).encode("utf-8")


NOT_FOUND = """<!DOCTYPE html>
<html data-palette="amber" data-theme="dark" dir="rtl" lang="ar"><head><meta charset="utf-8"/><meta content="width=device-width,initial-scale=1" name="viewport"/>
<title>الصفحة غير موجودة — AI Software Engineer Encyclopedia</title><meta name="robots" content="noindex"/><link href="/assets/css/style.css" rel="stylesheet"/>
<style>.nf{min-height:100vh;display:grid;place-items:center;padding:24px;text-align:center}.nf b{display:block;font-size:72px;color:var(--accent);line-height:1.2}.nf .btn{margin:6px}</style></head>
<body><main class="nf"><div><b>404</b><h1>هذه الصفحة غير موجودة</h1><p>قد يكون الرابط قديمًا أو ناقصًا. ابدأ من الصفحة الرئيسية، أو افتح خريطة الطريق.</p>
<p><a class="btn primary" href="/">الصفحة الرئيسية</a><a class="btn" href="/ROADMAP.html">خريطة الطريق</a></p></div></main></body></html>
"""

README = """AI Software Engineer Encyclopedia

1. فُكّ ضغط الملف كاملًا في مجلد على جهازك. لا تفتح الصفحات من داخل الملف المضغوط.
2. افتح index.html بأي متصفح حديث. لا تحتاج إلى إنترنت ولا إلى تثبيت أي شيء.
"""


def add_picture_packs(site: Path) -> int:
    """The folder is also opened from the disk, where a page may not read its own pictures: "copy for AI" needs these."""
    target = site / "assets/js/pics"
    target.mkdir(parents=True, exist_ok=True)
    packs = sorted((ROOT / "assets/js/pics").glob("*.js"))
    for path in packs:
        shutil.copyfile(path, target / path.name)
    return len(packs)


def stamp(site: Path) -> str:
    """Give scripts and styles an address that changes with their content (?v=...), so that a browser keeps
    them for good and asks the server for nothing but the page itself."""
    names = [p for pattern in ("assets/js/*.js", "assets/css/*.css", "assets/katex/**/*.js", "assets/katex/*.css", "assets/vendor/*.js")
             for p in sorted(site.glob(pattern))]
    digest = hashlib.sha256()
    for path in names:
        digest.update(path.relative_to(site).as_posix().encode() + path.read_bytes())
    v = "?v=" + digest.hexdigest()[:10]

    def edit(rel: str, pairs: list[tuple[str, str]]) -> None:
        text = (site / rel).read_bytes().decode("utf-8")
        for old, new in pairs:
            if text.count(old) != 1:
                raise SystemExit(f"{rel}: expected once, found {text.count(old)}: {old}")
            text = text.replace(old, new)
        (site / rel).write_bytes(text.encode("utf-8"))

    edit("assets/js/app.js", [(f"new URL('{n}.js',c.src)", f"new URL('{n}.js{v}',c.src)") for n in ("fx", "extras", "ai-copy")]
         + [("var CLEAN=false;", "var CLEAN=true;"), ("var packed=ROOT+'assets/js/search-index.pack.js';", f"var packed=ROOT+'assets/js/search-index.pack.js{v}';"),
            ("l.href=ROOT+'assets/js/search-index.pack.js';", f"l.href=ROOT+'assets/js/search-index.pack.js{v}';"),
            ("+'assets/js/night-audio.js'", f"+'assets/js/night-audio.js{v}'")])
    edit("assets/js/fx.js", [("s.src=VEN+n+'.min.js';", f"s.src=VEN+n+'.min.js{v}';"), ("new URL('why-data.js',SRC)", f"new URL('why-data.js{v}',SRC)")])
    link = re.compile(r'((?:src|href)="(?:\.\./|/)*assets/(?:js|css|katex|vendor)/[^"?]+\.(?:js|css))"')
    first = re.compile(r'<script defer="" src="((?:\.\./)*)assets/js/nav-data\.js')
    for page in site.rglob("*.html"):
        if "/assets/" in "/" + page.relative_to(site).as_posix():
            continue
        text = page.read_bytes().decode("utf-8")
        new = link.sub(lambda m: f'{m[1]}{v}"', text)
        # app.js asks for fx.js as soon as it runs: let the browser fetch both together
        new = first.sub(lambda m: f'<link rel="preload" as="script" href="{m[1]}assets/js/fx.js{v}"/>' + m[0], new, count=1)
        if new != text:
            page.write_bytes(new.encode("utf-8"))
    return v


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", type=Path, default=ROOT.parent / "Encyclopedia-Cloudflare" / "site")
    site = ap.parse_args().out.resolve()
    if site == ROOT or ROOT in site.parents or site in ROOT.parents:
        raise SystemExit("Choose an output folder outside the encyclopedia.")
    if site.exists():
        if any(site.iterdir()) and not (site.parent / MARK).exists():
            raise SystemExit(f"{site} exists and was not made by this script. Choose another folder.")
        shutil.rmtree(site)
    site.mkdir(parents=True)
    (site.parent / MARK).write_text("made by scripts/build_cloudflare.py\n", encoding="utf-8")

    files = [p for p in ROOT.rglob("*") if p.is_file() and p.relative_to(ROOT).parts[0] not in SKIP_TOP
             and "__pycache__" not in p.parts and p.relative_to(ROOT).parts[:3] not in {("assets", "js", "pages"), ("assets", "js", "pics")}]
    for folder in {p.relative_to(ROOT).parent for p in files}:
        (site / folder).mkdir(parents=True, exist_ok=True)
    (site / "assets/js/pages").mkdir(parents=True)
    rels = {p.relative_to(ROOT).as_posix() for p in files}
    pages = {r for r in rels if r.endswith(".html") and "/assets/" not in r}  # assets/ holds project source files
    pictures, moved = {}, {}
    for rel in sorted(rels):
        stem, ext = posixpath.splitext(rel)
        if ext.lower() in {".png", ".jpg", ".jpeg"}:
            new = stem + ".webp"
            if new in rels or new in moved.values():
                new = f"{stem}-{ext[1:].lower()}.webp"
            pictures[rel] = moved[rel] = new
    with ProcessPoolExecutor(6) as pool:
        for source, ok in pool.map(to_webp, [(str(ROOT / a), str(site / b)) for a, b in pictures.items()], chunksize=8):
            if not ok:
                moved.pop(Path(source).relative_to(ROOT).as_posix())
        for rel in rels:
            if rel not in moved and rel not in pages:
                shutil.copyfile(ROOT / rel, site / rel)
        packed = dict(pool.map(page_job, [(str(site), r, moved) for r in sorted(pages)], chunksize=20))
    print(f"pages {len(pages)}, pictures as webp {len(moved)}/{len(pictures)}", flush=True)

    buf, raw_zip = io.BytesIO(), 0
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        z.writestr(f"{NAME}/START-HERE.txt", "\ufeff" + README)
        for path in sorted(p for p in site.rglob("*") if p.is_file()):
            stored = path.suffix.lower() in {".webp", ".png", ".jpg", ".jpeg", ".gif", ".woff", ".woff2", ".zip"}
            z.write(path, f"{NAME}/{path.relative_to(site).as_posix()}", zipfile.ZIP_STORED if stored else zipfile.ZIP_DEFLATED)
            raw_zip += path.stat().st_size
        # a copy opened from a folder cannot read its own pictures for "copy for AI"; see build_pictures.py
        for path in sorted((ROOT / "assets/js/pics").glob("*.js")):
            z.write(path, f"{NAME}/assets/js/pics/{path.name}")
            raw_zip += path.stat().st_size
    one = single_file(site, packed)
    gz = gzip.compress(one, 6, mtime=0)
    down = site / "assets/download"
    down.mkdir()
    info = {
        "zip": {"name": f"{NAME}.zip", "size": buf.tell(), "raw": raw_zip, "gzip": False, "parts": split(down / "zip", buf.getvalue())},
        "html": {"name": f"{NAME}.html", "size": len(gz), "raw": len(one), "gzip": True, "parts": split(down / "html", gz)},
    }
    (down / "info.json").write_text(json.dumps(info, indent=1), encoding="utf-8")
    # the uploaded copy knows its own download sizes, so the download window also opens from the disk;
    # the two downloaded editions were packed above and do not offer to download themselves again
    js = site / "assets/js/extras.js"
    text = js.read_bytes().decode("utf-8")
    if text.count("var SITE=null;") != 1:
        raise SystemExit("extras.js: the SITE line is missing")
    js.write_bytes(text.replace("var SITE=null;", "var SITE=" + json.dumps(info, separators=(",", ":")) + ";").encode("utf-8"))
    print(f"picture packs for a copy opened from the disk: {add_picture_packs(site)}")
    (site / "404.html").write_text(NOT_FOUND, encoding="utf-8", newline="\n")
    print(f"scripts and styles are kept by the browser under {stamp(site)}")
    week = "\n  Cache-Control: public, max-age=604800\n"
    good = "\n  Cache-Control: public, max-age=31536000, immutable\n"
    domains = sorted({r.split("/")[0] for r in rels if re.match(r"\d\d-", r)})
    (site / "_headers").write_text(
        "/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n\n"
        + "\n".join(f"/{d}{good}" for d in ["assets/js/*", "assets/css/*", "assets/katex/*", "assets/vendor/*", "assets/fonts/*"])
        + "\n" + "\n".join(f"/{d}{week}" for d in ["assets/themes/*"] + [f"{x}/assets/*" for x in domains]),
        encoding="utf-8", newline="\n")

    all_files = [p for p in site.rglob("*") if p.is_file()]
    big = max(all_files, key=lambda p: p.stat().st_size)
    total = sum(p.stat().st_size for p in all_files)
    print(f"zip {buf.tell() / 1e6:.0f} MB, one file {len(one) / 1e6:.0f} MB (download {len(gz) / 1e6:.0f} MB)")
    print(f"{site}: {len(all_files)} files, {total / 1e6:.0f} MB, largest {big.name} {big.stat().st_size / 1048576:.1f} MiB")
    if big.stat().st_size > LIMIT or len(all_files) > 20000:
        print("Over the Cloudflare Pages limits.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
