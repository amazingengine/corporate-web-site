"""/ai/ 以下の見た目（ai-theme/）を、公開中のページの文章に当てて、手元で見る。

/ai/ 以下の HTML は別の仕組み（ai_site_plan）が毎日書き出していて、このリポジトリには無い。
公開中のページを取って来て、<style> を ai-theme/ の CSS に差し替え、consult.html を足す。
ほかの URL は app/public/ をそのまま出す。何も書き込まず、公開もしない。

  npm run build
  python3 scripts/ai-preview.py    （http://localhost:8765/ai/ を開く）
"""
import re
import urllib.error
import urllib.request
from functools import lru_cache, partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
THEME = APP.parent / "ai-theme"
SITE = "https://amazingengine.co.jp"
PORT = 8765


def read(*names):
    return "\n".join((THEME / name).read_text(encoding="utf-8") for name in names)


def theme(path):
    if path.startswith("/ai/words/"):
        folder, styles = "words/site/theme/", ["style.css"]
    elif path.startswith("/ai/video/"):
        folder, styles = "pages/theme/", ["style.css", "video.css"]
    else:
        folder, styles = "pages/theme/", ["style.css"]
    return read(*[folder + name for name in styles]), read(folder + "consult.html")


@lru_cache(maxsize=None)
def live(path):
    # Python の標準の名前のままだと、公開中のサイトの手前（Cloudflare）で断られる
    request = urllib.request.Request(SITE + path, headers={"User-Agent": "ai-preview"})
    with urllib.request.urlopen(request) as response:
        return response.headers.get_content_type(), response.read()


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?")[0]
        if not path.startswith("/ai/"):
            return super().do_GET()
        try:
            kind, body = live(path)
        except urllib.error.HTTPError as error:
            return self.send_error(error.code)
        if kind == "text/html":
            html = body.decode("utf-8")
            style, consult = theme(path)
            before, _, after = re.split(r"(<style>.*?</style>)", html, 1, re.S)
            html = f"{before}<style>\n{style}</style>{after}"
            html = html.replace("<footer", f"{consult}<footer", 1)
            # 手元で開いた分が、公開中のサイトのアクセス解析に混ざらないようにする
            html = re.sub(r"<script[^>]* src=[^>]*></script>", "", html)
            body = html.replace(f'href="{SITE}/', 'href="/').encode("utf-8")
            kind = "text/html; charset=utf-8"
        self.send_response(200)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


handler = partial(Handler, directory=str(APP / "public"))
print(f"http://localhost:{PORT}/ai/")
ThreadingHTTPServer(("127.0.0.1", PORT), handler).serve_forever()
