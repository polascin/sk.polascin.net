#!/usr/bin/env python3
"""Verify quote page statuses with a synthetic database and PHP's HTTP server."""

from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from urllib.error import HTTPError
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parent.parent
ROUTER = """<?php
function sk_db() {
    if ($_GET['data'] === '1') {
        return null;
    }

    return new class {
        public function prepare($sql) {
            return $this;
        }

        public function bind_param($type, $id) {}

        public function execute() {
            if ($_GET['data'] === '2') {
                throw new RuntimeException('Synthetic query failure');
            }
        }

        public function get_result() {
            return $_GET['data'] === '3' ? false : $this;
        }

        public function fetch_assoc() {
            $quote = [
                'quote' => 'Ukážkový citát', 'author' => 'Autor', 'source' => 'Zdroj', 'title' => null,
                'authors' => null, 'lang' => 'sk', 'bookpage' => '42', 'translation' => null,
                'copyright' => null, 'edition' => null, 'notation' => null, 'isbn' => null,
            ];
            return match ($_GET['data']) {
                '5' => $quote,
                '6' => array_replace($quote, ['title' => '   ']),
                '7' => array_replace($quote, ['title' => ' Kniha ', 'authors' => '  ']),
                '8' => array_replace($quote, ['title' => ' Kniha ', 'authors' => 'Spisovateľ']),
                '9' => false,
                default => null,
            };
        }

        public function close() {}
    };
}
require getcwd() . '/refbook.sk.php';
"""

CASES = (
    ("", 404, "Citát sa nenašiel"),
    ("?data=abc", 404, "Citát sa nenašiel"),
    ("?data=0", 404, "Citát sa nenašiel"),
    ("?data[]=1", 404, "Citát sa nenašiel"),
    ("?data=999999999999999999999", 404, "Citát sa nenašiel"),
    ("?data=1", 503, "Citát je dočasne nedostupný"),
    ("?data=2", 503, "Citát je dočasne nedostupný"),
    ("?data=3", 503, "Citát je dočasne nedostupný"),
    ("?data=4", 404, "Citát sa nenašiel"),
    ("?data=5", 200, "Citát"),
    ("?data=6", 200, "Citát"),
    ("?data=7", 200, "<cite>Kniha</cite>"),
    ("?data=8", 200, "<cite>Kniha</cite>"),
    ("?data=9", 503, "Citát je dočasne nedostupný"),
)


def main():
    with TemporaryDirectory(prefix="refbook-test-", dir=ROOT / "tools") as temp:
        router = Path(temp) / "router.php"
        router.write_text(ROUTER, encoding="utf-8")
        with subprocess.Popen(
            ["php", "-d", "display_errors=1", "-S", "127.0.0.1:0", str(router)], cwd=ROOT,
            stderr=subprocess.PIPE, text=True,
        ) as server:
            try:
                address = re.search(r"http://127\.0\.0\.1:[0-9]+", server.stderr.readline())
                if address is None:
                    raise RuntimeError("The PHP test server did not start.")
                for query, status, heading in CASES:
                    try:
                        response = urlopen(address[0] + "/refbook.sk.php" + query, timeout=5)
                    except HTTPError as error:
                        response = error
                    with response:
                        html = response.read().decode("utf-8")
                        label = query or "(no query)"
                        assert response.status == status, (label, response.status)
                        assert f"<h1>{heading}</h1>" in html, label
                        assert html.count("<h1>") == 1, label
                        if status != 200:
                            assert f"<title>{heading} (sk.polascin.net)</title>" in html, label
                        if query in ("?data=5", "?data=6", "?data=7", "?data=8"):
                            assert ('"@type":"Book"' in html) == (query in ("?data=7", "?data=8")), label
                            assert ("<h2>Spisovateľ</h2>" in html) == (query == "?data=8"), label
                            assert "<h2></h2>" not in html, label
                        assert "Warning:" not in html, label
                        assert response.headers.get("Retry-After") == ("60" if status == 503 else None), label
                        assert ("clarity-consent.js" in html) == (status == 200), label
            finally:
                server.terminate()
    print(f"PASS: {len(CASES)} quote page responses.")


if __name__ == "__main__":
    main()
