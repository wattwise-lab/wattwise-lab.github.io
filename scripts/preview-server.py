"""Local/CI preview with the extensionless HTML paths used by Pages hosting."""
import os
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit


OFFLINE_FLAG = os.environ.get("OFFLINE_FLAG", "")


class Handler(SimpleHTTPRequestHandler):
    def network_blocked(self):
        return bool(OFFLINE_FLAG) and Path(OFFLINE_FLAG).is_file()

    def route_html(self):
        parts = urlsplit(self.path)
        path = Path(self.translate_path(parts.path))
        if not path.exists() and path.with_suffix(path.suffix + ".html").is_file():
            self.path = urlunsplit(("", "", parts.path + ".html", parts.query, ""))

    def do_GET(self):
        if self.network_blocked():
            self.close_connection = True
            self.connection.close()
            return
        self.route_html()
        super().do_GET()

    def do_HEAD(self):
        if self.network_blocked():
            self.close_connection = True
            self.connection.close()
            return
        self.route_html()
        super().do_HEAD()

    def end_headers(self):
        # A script under /assets/dist/ may control / only when the response says so.
        # Pages sends the same header from _headers for this exact path.
        if re.fullmatch(
            r"/assets/dist/cm-offline-worker\.[0-9a-f]{12}\.js", urlsplit(self.path).path
        ):
            self.send_header("Service-Worker-Allowed", "/")
        super().end_headers()


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("PORT", "4173"))), Handler).serve_forever()
