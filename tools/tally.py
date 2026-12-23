"""Keep the two numbers in the hero true: app downloads and GitHub stars.

Counts every public repository the owner has, leaving out forks. Downloads are installers and packages on
GitHub releases; updater manifests, signatures, checksums and updater archives do not count.
Both numbers are rounded down, so "27,000+" is always true, and they never go down on the page.
If any repository cannot be read, nothing is changed. Standard library only.

    python tools/tally.py              # recount and update index.html
    python tools/tally.py --dry-run    # only show the count

Set GITHUB_TOKEN to avoid GitHub's low limit for anonymous requests.
"""
import argparse
import json
import os
import pathlib
import re
import sys
import time
import urllib.error
import urllib.request

OWNER = "Razee4315"
PAGE = pathlib.Path(__file__).resolve().parent.parent / "index.html"
API = "https://api.github.com"
UA = "razee4315-tally/1.0 (+https://github.com/Razee4315/razee4315.github.io)"
APPS = (".exe", ".msi", ".msix", ".apk", ".aab", ".dmg", ".pkg", ".appimage", ".deb", ".rpm", ".zip", ".7z", ".rar", ".whl", ".tar.gz")
NOT_APPS = (".app.tar.gz",)  # what installed Mac apps fetch to update themselves


def get(url):
    headers = {"User-Agent": UA, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"}
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=30) as r:
                return json.load(r)
        except (urllib.error.URLError, TimeoutError) as e:
            # A refusal will not change by asking again; a hiccup might.
            if attempt == 2 or (isinstance(e, urllib.error.HTTPError) and e.code < 500):
                raise
            time.sleep(3 * (attempt + 1))


def pages(path):
    page = 1
    while True:
        batch = get(f"{API}/{path}{'&' if '?' in path else '?'}per_page=100&page={page}")
        yield from batch
        if len(batch) < 100:
            return
        page += 1


def is_app(name):
    name = name.lower()
    return name.endswith(APPS) and not name.endswith(NOT_APPS)


def count():
    repos = [r for r in pages(f"users/{OWNER}/repos?type=owner") if not r["fork"] and not r["private"]]
    stars = sum(r["stargazers_count"] for r in repos)
    downloads = 0
    for r in repos:
        n = sum(a["download_count"] for rel in pages(f"repos/{OWNER}/{r['name']}/releases") if not rel["draft"] for a in rel["assets"] if is_app(a["name"]))
        downloads += n
        if n or r["stargazers_count"] >= 10:
            print(f"  {r['name']:28} {n:>7,} downloads  {r['stargazers_count']:>5,} stars")
    print(f"{len(repos)} repositories: {downloads:,} downloads, {stars:,} stars")
    return downloads, stars


def update(html, downloads, stars):
    """Put the rounded numbers in the page. Raises if the page no longer looks as expected."""
    shown = re.search(r"<b>([\d,]+)\+</b> <small>app downloads</small>.*?<b>([\d,]+)\+</b> <small>GitHub stars</small>", html, re.S)
    if not shown:
        raise SystemExit("The numbers were not found in index.html; nothing was changed.")
    old = [int(g.replace(",", "")) for g in shown.groups()]
    new = [max(old[0], downloads // 1000 * 1000), max(old[1], stars // 100 * 100)]
    d, s = (f"{n:,}" for n in new)
    for pattern, text in (
        (r"<b>[\d,]+\+</b> <small>app downloads</small>", f"<b>{d}+</b> <small>app downloads</small>"),
        (r"<b>[\d,]+\+</b> <small>GitHub stars</small>", f"<b>{s}+</b> <small>GitHub stars</small>"),
        (r"More than [\d,]+ app downloads and [\d,]+ GitHub stars", f"More than {d} app downloads and {s} GitHub stars"),
    ):
        html, n = re.subn(pattern, text, html)
        if n != 1:
            raise SystemExit(f"Expected one match for {pattern!r}, found {n}; nothing was changed.")
    print(f"Hero: {old[0]:,}+ and {old[1]:,}+  ->  {d}+ and {s}+")
    return html


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--dry-run", action="store_true", help="count, but leave index.html alone")
    args = ap.parse_args()
    before = PAGE.read_bytes().decode("utf-8")  # bytes, so line endings stay exactly as they are
    after = update(before, *count())
    if after == before:
        print("Nothing to change.")
    elif args.dry_run:
        print("Dry run: index.html was left alone.")
    else:
        PAGE.write_bytes(after.encode("utf-8"))
        print("index.html updated.")


if __name__ == "__main__":
    sys.exit(main())
