#!/usr/bin/env python3
"""Audit links in the rendered public pages using PHP CLI and curl."""

from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import unquote, urljoin, urlsplit
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parent.parent
SITE = "https://sk.polascin.net"
PAGES = ("index.php", "privacy.php", "terms.php", "404.php", "refbook.sk.php")
ROUTES = {
    "/": "index.php",
    "/privacy": "privacy.php",
    "/terms": "terms.php",
    "/favicon/site.webmanifest": "favicon/site.webmanifest.php",
}


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = Counter()
        self.urls = set()
        self.links = set()
        self.canonicals = set()
        self.errors = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids[attrs["id"]] += 1
        for attribute in ("href", "src", "cite", "data-privacy"):
            if attrs.get(attribute):
                self.urls.add(attrs[attribute])
        if tag == "a" and attrs.get("href"):
            self.links.add(attrs["href"])
        if tag == "link" and "canonical" in (attrs.get("rel") or "").lower().split() and attrs.get("href"):
            self.canonicals.add(attrs["href"])
        if tag == "meta" and (
            attrs.get("property") in {"og:image", "og:url"}
            or attrs.get("name") == "twitter:image"
        ) and attrs.get("content"):
            self.urls.add(attrs["content"])
        if tag == "img" and "alt" not in attrs:
            self.errors.append("obrázok bez alt")
        if tag == "a" and attrs.get("target") == "_blank":
            if not {"noopener", "noreferrer"} <= set(attrs.get("rel", "").split()):
                self.errors.append("target=_blank bez noopener noreferrer")


def parse(html):
    page = Page()
    page.feed(html)
    page.close()
    return page


def request(url, body=False, http1=False):
    args = [
        "curl", "-s", "--location", "--max-redirs", "8", "--connect-timeout", "6",
        "--proto", "=http,https", "--proto-redir", "=http,https",
        "--max-time", "15", "--user-agent",
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36",
    ]
    if http1:
        args.append("--http1.1")
    if body:
        args += ["--write-out", "\n%{http_code}"]
    else:
        args += ["--output", "/dev/null", "--write-out", "%{http_code}"]
    return subprocess.run([*args, "--", url], capture_output=True, encoding="utf-8", errors="replace")


def check_http(url):
    result = request(url)
    if result.returncode:
        result = request(url, http1=True)
    if result.returncode == 0:
        return url, result.stdout
    return url, f"curl/{result.returncode}"


def fetch_page(url):
    result = request(url, body=True)
    if result.returncode:
        result = request(url, body=True, http1=True)
    html, _, status = result.stdout.rpartition("\n")
    return parse(html) if result.returncode == 0 and status == "200" else None


def quote_urls(page):
    if page is None:
        return set()
    return {
        urljoin(SITE, target) for target in page.links
        if re.fullmatch(r"/refbook\.sk\.php\?data=[1-9][0-9]*",
                        urljoin(SITE, target).removeprefix(SITE))
    }


def main():
    pages = {}
    for path in PAGES:
        html = subprocess.check_output(
            ["php", str(ROOT / path)], cwd=ROOT / "tools",
            text=True, stderr=subprocess.PIPE,
        )
        pages[f"{SITE}/{path}"] = parse(html)

    # Check the quote actually linked from the live home page, even without a local DB.
    live_quotes = quote_urls(fetch_page(SITE + "/"))
    errors = [] if live_quotes else ["produkčný rozcestník neobsahuje odkaz na citát"]
    for quote_url in sorted(live_quotes):
        quote = fetch_page(quote_url)
        if quote is not None and quote.canonicals == {quote_url}:
            pages[quote_url] = quote
        else:
            errors.append("produkčný odkaz na citát nevrátil stránku záznamu")
    # The manifest is rendered by PHP and references icons absent from the HTML.
    manifest_path = "/favicon/site.webmanifest.php"
    manifest = json.loads(subprocess.check_output(
        ["php", str(ROOT / manifest_path.lstrip("/"))], cwd=ROOT / "tools",
        encoding="utf-8", stderr=subprocess.PIPE,
    ))
    manifest_links = Page()
    manifest_links.urls = {manifest["start_url"], *(icon["src"] for icon in manifest["icons"])}
    pages[SITE + manifest_path] = manifest_links

    remote = set()
    local = set()
    production = set()
    mail = set()
    sitemap = ET.parse(ROOT / "sitemap.xml")
    sitemap_urls = {
        elem.text.strip() for elem in sitemap.findall(".//{*}loc") if elem.text
    } | {elem.attrib["href"] for elem in sitemap.findall(".//{*}link")}
    for origin, page in pages.items():
        path = urlsplit(origin).path
        errors.extend(f"{path}: {error}" for error in page.errors)
        errors.extend(f"{path}: duplicitné id {value}" for value, count in page.ids.items() if count > 1)
        for target in page.urls:
            resolved = urljoin(origin, target)
            parts = urlsplit(resolved)
            if parts.scheme == "mailto":
                mail.add(target)
                if target.startswith("mailto://") or "@" not in parts.path:
                    errors.append(f"{path}: neplatný mailto")
            elif parts.scheme not in ("http", "https"):
                errors.append(f"{path}: nepodporovaná schéma {parts.scheme}")
            elif parts.netloc != urlsplit(SITE).netloc:
                remote.add(parts._replace(fragment="").geturl())
            else:
                linked_path = unquote(parts.path or "/")
                local.add(linked_path)
                # A fragment-only link stays on the current document, including 404 pages.
                if not target.startswith("#"):
                    production.add(parts._replace(fragment="").geturl())
                filename = ROUTES.get(linked_path, linked_path.lstrip("/"))
                if not (ROOT / filename).is_file():
                    errors.append(f"{path}: chýba {linked_path}")
                if (linked_path == "/refbook.sk.php" and not target.startswith("#")
                        and not re.fullmatch(r"data=[1-9][0-9]*", parts.query)):
                    errors.append(f"{path}: odkaz na citát bez platného čísla")
                if parts.fragment:
                    linked_page = pages.get(parts._replace(fragment="").geturl())
                    if linked_page is None and not parts.query:
                        linked_page = pages.get(f"{SITE}/{filename}")
                    if linked_page is not None and unquote(parts.fragment) not in linked_page.ids:
                        errors.append(f"{path}: chýba kotva {target}")

    required = production | sitemap_urls
    print(f"Externé HTTP ciele: {len(remote)}, miestne cesty: {len(local)}, mailto: {len(mail)}", flush=True)
    print(f"Vlastné HTTP ciele vrátane sitemap: {len(required)}", flush=True)
    with ThreadPoolExecutor(max_workers=12) as pool:
        statuses = list(pool.map(check_http, sorted(remote | required)))
    print("Odpovede:", dict(sorted(Counter(status for _, status in statuses).items())))
    for url, status in statuses:
        if not status.startswith("2"):
            parts = urlsplit(url)
            # Keep identifiers (including affiliate and personal profile URLs) out of logs.
            target = (parts.path or "/") if url in required else parts.netloc
            print(f"Na posúdenie: {status} {target}")
    for error in sorted(set(errors)):
        print(error)
    return int(bool(errors or any(
        status in ("404", "410") or (url in required and not status.startswith("2"))
        for url, status in statuses
    )))


if __name__ == "__main__":
    raise SystemExit(main())
