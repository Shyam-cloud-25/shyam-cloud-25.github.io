"""Check the website. Uses only the Python standard library.

Usage: python3 check_site.py <folder of the website>
Fails when a link, picture, video or font is missing, a page lacks its basics,
a resource is loaded without HTTPS, or a file does not belong on a public website.
"""
import os
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

MAX_FILE_MB = 50
NOT_PAGES = {"README.md"}
PRIVATE_FILES = re.compile(r"(\.(env|pem|key|pfx|p12|tfstate|tfvars|kubeconfig)$|^id_rsa|^\.env)", re.I)


class Page(HTMLParser):
    """Collects the links, the ids and the basics of one page."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links, self.ids, self.metas, self.no_alt, self.lang, self.title = [], set(), set(), [], None, False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "title":
            self.title = True
        if tag == "meta" and a.get("content"):
            self.metas.add(a.get("name") or a.get("property"))
        if tag == "img" and "alt" not in a:
            self.no_alt.append(a.get("src"))
        if tag in ("link", "a") and a.get("rel") != "canonical" and a.get("href"):
            self.links.append((tag, a["href"]))
        for name in ("src", "poster", "data-src", "data-poster"):
            if a.get(name):
                self.links.append((tag, a[name]))
        for item in (a.get("srcset") or "").split(","):
            if item.strip():
                self.links.append((tag, item.split()[0]))
        for url in re.findall(r"url\(['\"]?([^'\")]+)", a.get("style") or ""):
            self.links.append((tag, url))


def main(root):
    root = Path(root).resolve()
    files = [p for p in root.rglob("*") if p.is_file() and not p.relative_to(root).parts[0].startswith(".git") and p.name not in NOT_PAGES | {".nojekyll"}]
    names = {p.relative_to(root).as_posix() for p in files}
    pages, problems, checked = {}, [], 0
    for p in files:
        name = p.relative_to(root).as_posix()
        if p.stat().st_size > MAX_FILE_MB * 1024 * 1024:
            problems.append(f"{name}: larger than {MAX_FILE_MB} MB")
        if PRIVATE_FILES.search(p.name):
            problems.append(f"{name}: this kind of file must not be public")
        if p.suffix == ".html":
            pages[name] = Page()
            pages[name].feed(p.read_text(encoding="utf-8"))

    def check(source, tag, link):
        nonlocal checked
        checked += 1
        parts = urlsplit(link)
        if parts.scheme in ("mailto", "tel", "data"):
            return
        if parts.scheme or parts.netloc:
            if parts.scheme != "https":
                problems.append(f"{source}: {link} is not HTTPS")
            return
        path, base = unquote(parts.path), Path(source).parent
        target = source if not path else os.path.normpath(path.lstrip("/") if path.startswith("/") else base / path)
        target = Path(target).as_posix()
        if path.endswith("/") or target == ".":
            target = "index.html" if target == "." else f"{target}/index.html"
        if target not in names:
            problems.append(f"{source}: {link} does not exist")
        elif parts.fragment and target in pages and parts.fragment not in pages[target].ids:
            problems.append(f"{source}: {link} points to a missing section")

    for name, page in pages.items():
        for tag, link in page.links:
            check(name, tag, link)
        for need, ok in (("language", page.lang), ("title", page.title), ("description", "description" in page.metas), ("viewport", "viewport" in page.metas)):
            if not ok:
                problems.append(f"{name}: no {need}")
        problems += [f"{name}: picture without a text alternative ({src})" for src in page.no_alt]
    for p in files:
        if p.suffix == ".css":
            for url in re.findall(r"url\(['\"]?([^'\")]+)", p.read_text(encoding="utf-8")):
                if not url.startswith(("data:", "#", "%23")):
                    check(p.relative_to(root).as_posix(), "css", url)

    size = sum(p.stat().st_size for p in files) / 1024 / 1024
    report = f"{len(pages)} pages, {len(files)} files, {size:.0f} MB, {checked} links checked, {len(problems)} problems"
    print(report)
    for line in problems:
        print("::error::" + line if os.getenv("GITHUB_ACTIONS") else "  " + line)
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as out:
            out.write(f"### Website check\n\n{report}\n" + "".join(f"\n- {line}" for line in problems) + "\n")
    return 1 if problems or not pages else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "."))
