from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
HOST = "127.0.0.1"
PORT = 8090


class AdminHandler(SimpleHTTPRequestHandler):
    def list_directory(self, path):
        self.send_error(403, "Directory listing disabled")
        return None

    def send_error(self, code, message=None, explain=None):
        # GitHub Pages gibi davran: bulunamayan yollar icin kok 404.html'i 404 durumuyla sun.
        if code == 404:
            try:
                body = (ROOT / "404.html").read_bytes()
            except OSError:
                body = None
            if body is not None:
                self.send_response(404)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(body)
                return
        super().send_error(code, message, explain)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        super().end_headers()


if __name__ == "__main__":
    handler = partial(AdminHandler, directory=str(ROOT))
    server = ThreadingHTTPServer((HOST, PORT), handler)
    # Firebase Auth varsayılan olarak "localhost" alan adına izin verir; 127.0.0.1
    # Authorized domains listesinde yoksa giriş "unauthorized-domain" hatası verir.
    print(f"Admin sunucusu: http://localhost:{PORT}/pages/html/admin/index.html")
    print(f"Kok klasor: {ROOT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
