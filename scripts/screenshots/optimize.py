"""screenshots/ の PNG から、配信用の WebP を static/screenshots/ に作る (Pillow が必要)。

python scripts/screenshots/optimize.py
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]

# スマホ用に切り抜く範囲の左上。大きさはどれも 760x570
CROPS = {
    "hero": (436, 105),
    "completion": (480, 560),
    "quickfix": (461, 117),
    "assembly": (760, 360),
    "debugger": (436, 570),
    "agents-diff": (436, 105),
    "agents": (68, 105),
    "multi-language": (1062, 105),
    "history": (436, 570),
    "templates": (461, 117),
}


def optimize():
    for lang in ("en", "ja"):
        out = ROOT / "static" / "screenshots" / lang
        out.mkdir(parents=True, exist_ok=True)
        for name, (x, y) in CROPS.items():
            source = ROOT / "screenshots" / lang / f"{name}.png"
            if not source.exists():
                continue
            image = Image.open(source).convert("RGB")
            small = image.resize((1100, round(image.height * 1100 / image.width)), Image.LANCZOS)
            for suffix, variant in [("", image), ("-1100", small), ("-crop", image.crop((x, y, x + 760, y + 570)))]:
                variant.save(out / f"{name}{suffix}.webp", quality=88, method=6)
            if name == "hero":  # SNS で共有したときの画像。WebP を読めない相手があるので JPEG
                card = image.resize((1200, round(image.height * 1200 / image.width)), Image.LANCZOS)
                card.crop((0, 0, 1200, 630)).save(ROOT / "static" / f"og-{lang}.jpg", quality=90)


if __name__ == "__main__":
    optimize()
