"""Serve the Bahala Na asset kit locally and save renders.

Run:  python3 render_server.py   then open http://localhost:8795/
Every still the page renders (PNG) or video it exports (MP4) is written to ./renders/.
"""
import os
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "renders")
PORT = 8795


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        url = urlparse(self.path)
        if url.path != "/upload":
            self.send_error(404)
            return
        name = parse_qs(url.query).get("name", ["render.png"])[0]
        name = re.sub(r"[^A-Za-z0-9._-]", "_", os.path.basename(name)) or "render.png"
        if not name.endswith((".png", ".mp4")):
            name += ".png"
        length = int(self.headers.get("Content-Length", 0))
        os.makedirs(OUT, exist_ok=True)
        path = os.path.join(OUT, name)
        with open(path, "wb") as f:
            remaining = length
            while remaining > 0:
                chunk = self.rfile.read(min(remaining, 1 << 20))
                if not chunk:
                    break
                f.write(chunk)
                remaining -= len(chunk)
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.end_headers()
        self.wfile.write(f"saved renders/{name}".encode())

    def log_message(self, fmt, *args):
        if self.command == "POST":
            super().log_message(fmt, *args)


if __name__ == "__main__":
    print(f"Bahala Na asset server on http://localhost:{PORT}/  (renders go to {OUT})")
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
