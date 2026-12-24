"""見出しの書体（Dela Gothic One）を、サイトで使っている字だけの軽い版（core）と、
すべての字を小分けにした版に分けて、読み込み用の CSS と一緒に static/fonts へ書き出す。

トップページも、/ai/ 以下のページ（ai-theme/）も、この /fonts/heading-font.css を使う。
core に無い字を見出しに使っても、その字が入った小分けのファイル（1つ数十KB）が
足りない分だけ読み込まれる。流し直すと core に入り、余分な読み込みが無くなる。

  pip install fonttools brotli
  python scripts/heading-font.py DelaGothicOne-Regular.ttf

元の書体は https://fonts.google.com/specimen/Dela+Gothic+One （SIL OFL 1.1）
"""
import hashlib
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from itertools import repeat
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

APP = Path(__file__).resolve().parent.parent
FONTS = APP / "static" / "fonts"
# 英数字・記号・かな・全角英数字は、いつでも使えるように入れておく
ALWAYS = [(0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x203F), (0x3000, 0x30FF), (0xFF00, 0xFFEF)]
KANJI = range(0x4E00, 0xA000)
STEP = 0x200
FACE = """@font-face {{
  font-family: "Dela Gothic One";
  src: url("{url}") format("woff2");
  font-weight: 100 900;
  font-display: swap;
  unicode-range: {range};
}}
"""


def save(source, name, codepoints):
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    options.notdef_outline = True
    # 日時を書き換えず、同じ字なら毎回同じファイルになるようにする
    font = TTFont(source, recalcTimestamp=False)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codepoints)
    subsetter.subset(font)
    font.flavor = "woff2"
    path = FONTS / f"dela-gothic-one-{name}.woff2"
    font.save(path)
    print(path.name, len(codepoints), "字", path.stat().st_size, "bytes")
    # 中身が変わった時だけ URL も変わり、古い版が使われ続けるのを防ぐ
    version = hashlib.sha256(path.read_bytes()).hexdigest()[:8]
    return f"/fonts/{path.name}?v={version}"


def unicode_range(codepoints):
    ranges = []
    for code in sorted(codepoints):
        if ranges and code == ranges[-1][1] + 1:
            ranges[-1][1] = code
        else:
            ranges.append([code, code])
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in ranges)


def main(source):
    available = set(TTFont(source).getBestCmap())
    used = {
        ord(char)
        for folder in (APP / "src", APP.parent / "ai-theme")
        for path in [*folder.rglob("*.js*"), *folder.rglob("*.html")]
        for char in path.read_text(encoding="utf-8")
    }
    always = {code for a, b in ALWAYS for code in range(a, b + 1)}
    core = (used | always) & available

    # （ファイル名、入れる字、読み込むきっかけの字）。同じ字が重なる時は後ろが優先されるので、core を最後に置く
    files = [
        (f"{start:x}", available & set(block), block)
        for start in range(KANJI.start, KANJI.stop, STEP)
        for block in [range(start, start + STEP)]
    ]
    others = available - set(KANJI) - core
    files += [("others", others, others), ("core", core, core)]
    files = [file for file in files if file[1]]

    FONTS.mkdir(parents=True, exist_ok=True)
    names, parts, triggers = zip(*files)
    with ProcessPoolExecutor() as pool:
        urls = list(pool.map(save, repeat(source), names, parts))
    faces = [
        FACE.format(url=url, range=unicode_range(codes))
        for url, codes in zip(urls, triggers)
    ]
    (FONTS / "heading-font.css").write_text(
        "/* scripts/heading-font.py が書き出すファイル。手では直さない */\n" + "".join(faces),
        encoding="utf-8",
    )
    (APP / "src" / "data" / "heading-font.json").write_text(
        json.dumps({"core": urls[-1]}, indent=2) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main(sys.argv[1])
