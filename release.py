#!/usr/bin/env python3
"""このリポジトリのデザインを、本番のサイトに反映する。

ai_site_plan と、公開用のフォルダが有る所で動かす。

  python3 release.py <ai_site_plan> <公開用のフォルダ>
      置く → 作る → 確かめる → 公開する → 本番を確かめる

  --no-deploy  公開の手前で止まる
  --undo       1つ前の状態に戻して、公開する（--no-deploy も付けられる）

替えるのは、/ai/ 以下の見た目（theme）と、トップページのファイルだけ。
記事、文言、値段には触らない。今有るファイルは消さない。
替える前のファイルは、ai_site_plan の隣の ae-design-backup/ に控える。
作った物がおかしければ、元に戻して止まる（公開しない）。
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from html import unescape
from pathlib import Path

HERE = Path(__file__).resolve().parent
THEME = HERE / "ai-theme"
DIST = HERE / "dist"

STYLES = [
    "pages/theme/style.css",
    "pages/theme/video.css",
    "words/site/theme/style.css",
]
# 「相談する」の入口を、どの layout.html の <footer の前に入れるか
CONSULTS = {
    "pages/theme/layout.html": "pages/theme/consult.html",
    "words/site/theme/layout.html": "words/site/theme/consult.html",
}
CONSULT = re.compile(r'[ \t]*<aside class="consult">.*?</aside>(?:\r?\n)?', re.S)
# publish.py が書き出す物。ここからは置かない
NOT_OURS = re.compile(r"(ai/.*|sitemap\.xml|robots\.txt)$")
# 新しい theme が当たっているページに、必ず有る言葉
MARK = "Dela Gothic One"


class Stop(Exception):
    """先に進めない"""


class Site:
    def __init__(self, plan, tree):
        self.roots = {"plan": plan, "tree": tree}
        self.plan, self.tree = plan, tree
        self.backups = plan.parent / "ae-design-backup"
        needed = [plan / "publish.py", tree / "index.html", tree / "ai/index.html"]
        lost = [str(path) for path in needed + [plan / name for name in STYLES] if not path.is_file()]
        if lost:
            raise Stop("有るはずのファイルが無い（まだ何も変えていない）\n  " + "\n  ".join(lost))

    def publish(self, *options):
        print("\n$ publish.py", *options, flush=True)
        return subprocess.run([sys.executable, str(self.plan / "publish.py"), *options]).returncode

    # ---- 置く

    def wanted(self):
        """置く物を [(場所, 名前, 中身)] で返す。まだ何も書かない"""
        files = [("plan", name, (THEME / name).read_bytes()) for name in STYLES]
        for name, consult in CONSULTS.items():
            path = self.plan / name
            text = CONSULT.sub("", path.read_bytes().decode("utf-8")) if path.is_file() else ""
            if text.count("<footer") != 1:
                print(f"注意: {name} に <footer が1つだけ有る形ではないので、「相談する」は入れない")
                continue
            block = (THEME / consult).read_text(encoding="utf-8")
            head, tail = text.split("<footer")
            gap = "" if not head.strip(" \t") or head.rstrip(" \t").endswith("\n") else "\n"
            files.append(("plan", name, f"{head}{gap}{block}<footer{tail}".encode("utf-8")))
        for path in sorted(path for path in DIST.rglob("*") if path.is_file()):
            name = path.relative_to(DIST).as_posix()
            if NOT_OURS.match(name):
                raise Stop(f"dist/{name} は publish.py が書き出す物なので、置けない")
            files.append(("tree", name, path.read_bytes()))
        return files

    def place(self, files):
        """替わる物だけを、控えてから書く。控えた場所を返す（替わる物が無ければ None）"""
        changed = []
        for where, name, body in files:
            target = self.roots[where] / name
            if not (target.is_file() and target.read_bytes() == body):
                changed.append((where, name, body, target))
        if not changed:
            return None
        folder = self.backups / datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        record = {"replaced": [], "added": []}
        folder.mkdir(parents=True)
        for where, name, _, target in changed:
            if target.exists():
                copy = folder / where / name
                copy.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(target, copy)
                record["replaced"].append([where, name])
            else:
                record["added"].append([where, name])
        (folder / "record.json").write_text(json.dumps(record, indent=1), encoding="utf-8")
        try:
            for _, _, body, target in changed:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(body)
        except OSError as error:
            self.restore(folder)
            raise Stop(f"書けなかったので、元に戻した: {error}")
        return folder

    def restore(self, folder):
        record = json.loads((folder / "record.json").read_text(encoding="utf-8"))
        for where, name in record["replaced"]:
            shutil.copy2(folder / where / name, self.roots[where] / name)
        for where, name in record["added"]:
            target = self.roots[where] / name
            if target.is_file():
                target.unlink()
            for parent in target.parents:
                # 空になったフォルダだけを消す（中身が有れば rmdir は失敗する）
                if parent == self.roots[where] or not parent.is_dir() or any(parent.iterdir()):
                    break
                parent.rmdir()
        folder.rename(folder.with_name(folder.name + "-undone"))

    def last_backup(self):
        folders = sorted(path.parent for path in self.backups.glob("*/record.json"))
        folders = [folder for folder in folders if not folder.name.endswith("-undone")]
        if not folders:
            raise Stop("戻す控えが無い")
        return folders[-1]

    # ---- 確かめる

    def pages(self):
        """/ai/ 以下のページ。{名前: HTML}"""
        found = {}
        for path in sorted((self.tree / "ai").rglob("*.html")):
            found[path.relative_to(self.tree).as_posix()] = path.read_text(encoding="utf-8", errors="replace")
        return found

    def check(self, before):
        """作った物を、公開する前に見る。困る事が有れば Stop"""
        after, bad = self.pages(), []
        for name, html in before.items():
            if len(words(after.get(name, ""))) < len(words(html)) * 0.8:
                bad.append(f"文章が減った: {name}")
        bad += [f"新しい見た目が当たっていない: {name}" for name, html in after.items() if MARK not in html]
        for path in (path for path in DIST.rglob("*") if path.is_file()):
            name = path.relative_to(DIST)
            if not (self.tree / name).is_file() or (self.tree / name).read_bytes() != path.read_bytes():
                bad.append(f"置いた物が残っていない: {name}")
        if bad:
            more = [f"ほか {len(bad) - 8}件"] if len(bad) > 8 else []
            raise Stop("\n  ".join(["作った物がおかしい"] + bad[:8] + more))
        late = [name for name, html in after.items() if not re.search(r"<style[^>]*>\s*(/\*.*?\*/\s*)*@import", html, re.S)]
        if late:
            print(f"注意: 見出しの書体の読み込みが <style> の先頭に無い（{len(late)}ページ）。端末の書体で表示される")
        without = [name for name, html in after.items() if html.count('<aside class="consult">') != 1]
        if without:
            print(f"注意: 「相談する」が1つだけ有る形ではないページ: {len(without)}ページ（{without[0]} など）")
        changed = [name for name, html in before.items() if words(after[name]) != words(html)]
        print(f"ok  /ai/ 以下 {len(after)}ページ（文章が変わったページ: {len(changed)}）")


def words(html):
    """見た目と「相談する」を除いた、ページの文章"""
    html = re.sub(r"<(style|script)\b.*?</\1>|<!--.*?-->", " ", CONSULT.sub("", html), flags=re.S | re.I)
    return " ".join(unescape(re.sub(r"<[^>]*>", " ", html)).split())


def fetch(url):
    # Python の標準の名前のままだと、サイトの手前（Cloudflare）で断られる
    request = urllib.request.Request(url, headers={"User-Agent": "ae-release", "Cache-Control": "no-cache"})
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            return response.status, response.read()
    except urllib.error.HTTPError as error:
        return error.code, b""
    except (OSError, urllib.error.URLError) as error:
        return str(error), b""


def look(site, url):
    """公開中のサイトを見る。[(良いか, 説明)]"""
    app = re.search(rb"app-[0-9a-f]{20}\.js", (DIST / "index.html").read_bytes()).group()
    article = [name for name in site.pages() if re.match(r"ai/words/[^/]+/index\.html$", name)][:1]
    results = []

    def see(path, good, note):
        status, body = fetch(url + path)
        results.append((good(status, body), f"{path}  {note}（{status}）"))

    see("/", lambda status, body: status == 200 and app in body, "新しいトップページ")
    for path in ["/ai/", "/ai/video/", "/ai/words/"] + ["/" + name[: -len("index.html")] for name in article]:
        see(path, lambda status, body: status == 200 and MARK.encode() in body, "新しい見た目")
    for path in ["/fonts/heading-font.css", "/media/hero/videos.webp"]:
        same = (DIST / path[1:]).read_bytes()
        see(path, lambda status, body: status == 200 and body == same, "書体と絵")
    for path in ["/enjoy/", "/sitemap.xml", "/robots.txt"]:
        if (site.tree / path[1:]).exists():
            see(path, lambda status, body: status == 200 and body, "前から有るページ")
    see("/ae-release-test-not-found/", lambda status, body: status == 404, "無いページは 404")
    return results


def look_until_ok(site, url, seconds=120):
    limit = time.time() + seconds
    print(f"\n本番を確かめる: {url}", flush=True)
    while True:
        results = look(site, url)
        if all(good for good, _ in results) or time.time() > limit:
            break
        time.sleep(5)
    for good, note in results:
        print("ok " if good else "NG ", note)
    return all(good for good, _ in results)


def version():
    try:
        run = subprocess.run(["git", "-C", str(HERE), "rev-parse", "--short", "HEAD"], capture_output=True, text=True)
        return run.stdout.strip() or "不明"
    except OSError:
        return "不明"


def release(site, deploy, url):
    before = site.pages()
    folder = site.place(site.wanted())
    print(f"置いた。控え: {folder}" if folder else "置く物は、もう全部同じ")
    try:
        code = site.publish("--no-deploy")
        if code:
            raise Stop(f"publish.py --no-deploy が失敗した（{code}）")
        site.check(before)
    except Stop as stop:
        if folder:
            site.restore(folder)
            site.publish("--no-deploy")
            raise Stop(f"{stop}\n元に戻した。公開はしていない")
        raise Stop(f"{stop}\n公開はしていない")
    if not deploy:
        print(f"\n公開の手前で止めた。見る: python3 -m http.server 8000 --directory '{site.tree}'")
        return True
    code = site.publish()
    good = look_until_ok(site, url)
    print(f"\n== 結果: {'反映できた' if good and not code else '確認が要る'} ==")
    print(f"版 {version()} / publish.py の終了コード {code} / 控え {folder or '無し（変更無し）'}")
    if not good or code:
        print("戻す時は、同じ指定に --undo を付けて動かす")
    return good and not code


def undo(site, deploy):
    folder = site.last_backup()
    site.restore(folder)
    code = site.publish(*([] if deploy else ["--no-deploy"]))
    print(f"\n== 戻した: {folder.name} の前の状態 / publish.py の終了コード {code} ==")
    return not code


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("plan", type=Path, help="ai_site_plan のフォルダ")
    parser.add_argument("tree", type=Path, help="公開用のフォルダ")
    parser.add_argument("--no-deploy", action="store_true", help="公開の手前で止まる")
    parser.add_argument("--undo", action="store_true", help="1つ前の状態に戻す")
    parser.add_argument("--site", default="https://amazingengine.co.jp", help="公開した後に確かめるサイト")
    args = parser.parse_args()
    try:
        site = Site(args.plan.expanduser().resolve(), args.tree.expanduser().resolve())
        good = undo(site, not args.no_deploy) if args.undo else release(site, not args.no_deploy, args.site)
    except Stop as stop:
        print(f"\n== 止めた: {stop} ==")
        good = False
    sys.exit(0 if good else 1)


if __name__ == "__main__":
    main()
