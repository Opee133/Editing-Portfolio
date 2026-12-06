"""Local preview server for the site, with caching switched off.

Python's built-in server sends no cache headers, so browsers keep stale copies of
scripts between edits. This one tells the browser to always fetch fresh files.

Usage:  python serve.py            (serves ./site on http://127.0.0.1:4501/)
"""
import functools
import http.server
import pathlib

PORT = 4501
ROOT = pathlib.Path(__file__).resolve().parent / "site"


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCacheHandler, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as httpd:
        print(f"Serving {ROOT} at http://127.0.0.1:{PORT}/ (no caching)")
        httpd.serve_forever()
