"""Generated visuals: text cards, charts, title cards, on-screen labels and the thumbnail."""
import textwrap, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from .common import FONT_BOLD, FONT_DISPLAY

PALETTES = [  # (bg_top, bg_bottom, accent)
    ((14, 20, 38), (32, 52, 92), (255, 196, 0)),
    ((20, 14, 30), (70, 30, 80), (0, 220, 180)),
    ((8, 30, 28), (20, 80, 70), (255, 120, 80)),
    ((30, 18, 10), (90, 50, 20), (120, 200, 255)),
]


def palette(seed):
    return PALETTES[hash(seed) % len(PALETTES)]


def _gradient(w, h, top, bottom):
    img = Image.new("RGB", (w, h), top)
    d = ImageDraw.Draw(img)
    for y in range(h):
        a = y / h
        d.line([(0, y), (w, y)], fill=tuple(int(top[i] * (1 - a) + bottom[i] * a) for i in range(3)))
    return img


def _fit(draw, text, font_path, max_w, max_h, start=150):
    size = start
    while size > 24:
        f = ImageFont.truetype(font_path, size)
        width_chars = max(8, int(max_w / (size * 0.55)))
        lines = textwrap.wrap(text, width_chars)
        bbox = draw.multiline_textbbox((0, 0), "\n".join(lines), font=f, spacing=size // 4)
        if bbox[2] - bbox[0] <= max_w and bbox[3] - bbox[1] <= max_h:
            return f, "\n".join(lines)
        size -= 6
    return ImageFont.truetype(font_path, 24), text


def text_card(text, path, seed, w, h, sub=None):
    """Big statement card on a gradient (rendered 15% oversize so the renderer can pan)."""
    top, bottom, accent = palette(seed)
    img = _gradient(w, h, top, bottom)
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    for _ in range(14):  # soft background shapes, different per video
        r = rnd.randint(80, 380); x = rnd.randint(0, w); y = rnd.randint(0, h)
        d.ellipse([x - r, y - r, x + r, y + r], outline=tuple(min(255, c + 25) for c in bottom), width=3)
    vertical = h > w
    f, body = _fit(d, text, FONT_DISPLAY, w * (0.78 if vertical else 0.7), h * (0.32 if vertical else 0.5), start=190 if vertical else 150)
    bb = d.multiline_textbbox((0, 0), body, font=f, spacing=f.size // 4, align="center")
    cy = h * 0.40 if vertical else h / 2
    x = (w - (bb[2] - bb[0])) / 2; y = cy - (bb[3] - bb[1]) / 2 - (40 if sub else 0)
    d.multiline_text((x, y), body, font=f, fill=(255, 255, 255), spacing=f.size // 4, align="center")
    d.rectangle([w / 2 - 120, y - 50, w / 2 + 120, y - 38], fill=accent)
    if sub:
        sf = ImageFont.truetype(FONT_BOLD, 56 if vertical else 44)
        sw = d.textlength(sub, font=sf)
        d.text(((w - sw) / 2, y + (bb[3] - bb[1]) + 50), sub, font=sf, fill=accent)
    img.save(path)
    return path


def chart(spec, path, seed, w, h):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib import font_manager
    font_manager.fontManager.addfont(FONT_BOLD)
    top, bottom, accent = palette(seed)
    acc = tuple(c / 255 for c in accent)
    plt.rcParams.update({"font.family": "Archivo Black", "font.size": 22})
    fig, ax = plt.subplots(figsize=(w / 100, h / 100), dpi=100)
    fig.patch.set_facecolor(tuple(c / 255 for c in top)); ax.set_facecolor(tuple(c / 255 for c in top))
    labels, values = spec["labels"], spec["values"]
    kind = spec.get("kind", "bar")
    if kind == "line":
        ax.plot(labels, values, color=acc, linewidth=7, marker="o", markersize=14)
        for x, v in zip(labels, values):
            ax.annotate(spec.get("fmt", "{}").format(v), (x, v), textcoords="offset points", xytext=(0, 18), ha="center", color="white", fontsize=22)
    else:
        bars = ax.bar(labels, values, color=[acc if (l == spec["highlight"] if spec.get("highlight") else i == len(values) - 1) else (0.55, 0.62, 0.75) for i, l in enumerate(labels)], width=0.6)
        for b, v in zip(bars, values):
            ax.text(b.get_x() + b.get_width() / 2, b.get_height(), spec.get("fmt", "{}").format(v), ha="center", va="bottom", color="white", fontsize=46 if h > w else 30)
    ax.set_title(spec.get("title", ""), color="white", fontsize=44, pad=40)
    for s in ax.spines.values():
        s.set_visible(False)
    ax.tick_params(colors="white", labelsize=24); ax.set_yticks([])
    vertical = h > w
    if vertical:
        import textwrap as _tw
        ax.set_title("\n".join(_tw.wrap(spec.get("title", ""), 22)), color="white", fontsize=58, pad=50)
        ax.tick_params(labelsize=34)
        ax.set_xticks(range(len(labels)), ["\n".join(_tw.wrap(str(l), 12)) for l in labels])
    plt.subplots_adjust(left=0.1, right=0.9, top=0.72 if vertical else 0.78, bottom=0.42 if vertical else 0.27)
    if spec.get("source"):
        fig.text(0.9 if vertical else 0.88, 0.36 if vertical else 0.2, "Source: " + spec["source"], color=(0.7, 0.7, 0.75), ha="right", fontsize=18)
    fig.savefig(path, facecolor=fig.get_facecolor()); plt.close(fig)
    return path


def label_overlay(text, path, w, h, accent=(255, 196, 0)):
    """Transparent PNG with a label box near the top, laid over stock footage."""
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    vertical = h > w
    f = ImageFont.truetype(FONT_DISPLAY, 92 if vertical else 72)
    lines = textwrap.wrap(text, 18 if vertical else 40)
    lh = int(f.size * 1.15)
    tw = max(d.textlength(l, font=f) for l in lines)
    x0 = (w - tw) / 2 - 40 if vertical else 60
    y0 = 260 if vertical else 60
    d.rounded_rectangle([x0, y0, x0 + tw + 80, y0 + lh * len(lines) + 40], radius=24, fill=(0, 0, 0, 175))
    d.rectangle([x0, y0 + lh * len(lines) + 30, x0 + tw + 80, y0 + lh * len(lines) + 40], fill=accent + (255,))
    for i, l in enumerate(lines):
        lw = d.textlength(l, font=f)
        d.text((x0 + 40 + (tw - lw) / 2, y0 + 18 + i * lh), l, font=f, fill=(255, 255, 255, 255))
    img.save(path)
    return path


def footer_overlay(text, path, w, h):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT_BOLD, 30)
    tw = d.textlength(text, font=f)
    d.text(((w - tw) / 2, h * 0.78), text, font=f, fill=(255, 255, 255, 200), stroke_width=2, stroke_fill=(0, 0, 0, 200))
    img.save(path)
    return path


def _cover(img, W, H):
    r = max(W / img.width, H / img.height)
    img = img.resize((int(img.width * r) + 1, int(img.height * r) + 1))
    return img.crop(((img.width - W) // 2, (img.height - H) // 2, (img.width - W) // 2 + W, (img.height - H) // 2 + H))


def thumbnail(text, path, bg_image=None, seed="x", emoji=None, size=(1280, 720)):
    """Bold thumbnail: photo (darkened) or gradient background, big 2-4 word text, optional emoji.
    size=(1280, 720) for YouTube's custom thumbnail, (1080, 1920) for a Shorts/Reels cover."""
    W, H = size
    vertical = H > W
    top, bottom, accent = palette(seed)
    if bg_image:
        bg = _cover(Image.open(bg_image).convert("RGB"), W, H)
        bg = Image.blend(bg, Image.new("RGB", (W, H), (0, 0, 0)), 0.5).filter(ImageFilter.GaussianBlur(2))
    else:
        bg = _gradient(W, H, top, bottom)
        d0 = ImageDraw.Draw(bg)
        rnd = random.Random(seed)
        for _ in range(10):
            r = rnd.randint(60, 300); x = rnd.randint(0, W); y = rnd.randint(0, H)
            d0.ellipse([x - r, y - r, x + r, y + r], outline=tuple(min(255, c + 30) for c in bottom), width=4)
    bg = bg.convert("RGBA")
    if emoji:
        from .anim import emoji_image
        es = int(W * 0.55) if vertical else int(H * 0.72)
        em = emoji_image(emoji, es).rotate(-8, expand=True, resample=Image.BICUBIC)
        pos = ((W - em.width) // 2, int(H * 0.12)) if vertical else (W - em.width - 30, (H - em.height) // 2)
        bg.alpha_composite(em, pos)
    d = ImageDraw.Draw(bg)
    max_w = W * 0.86 if vertical else (W * 0.58 if emoji else W * 0.86)
    f, body = _fit(d, text.upper(), FONT_DISPLAY, max_w, H * (0.36 if vertical else 0.8), start=260 if vertical else 190)
    lines = body.split("\n")
    lh = int(f.size * 1.06)
    y = (H * 0.62 - lh * len(lines) / 2) if vertical else (H - lh * len(lines)) / 2
    for i, line in enumerate(lines):
        fill = accent if i == len(lines) - 1 and len(lines) > 1 else (255, 255, 255)
        lw = d.textlength(line, font=f)
        x = (W - lw) / 2 if vertical else 50
        d.text((x, y + i * lh), line, font=f, fill=fill, stroke_width=max(6, f.size // 18), stroke_fill=(0, 0, 0))
    d.rectangle([0, H - 18, W, H], fill=accent)
    bg.convert("RGB").save(path, quality=92)
    return path


def make_thumbnails(script, out_dir, photo=None):
    """thumbnail.jpg (1280x720) and cover.jpg (1080x1920) for a script."""
    text = script.get("thumbnail_text") or " ".join(script["title"].split()[:4])
    emoji = script.get("thumbnail_emoji") or next((s["visual"].get("emoji") or s["visual"].get("fallback_emoji")
                                                   for s in script["scenes"] if s["visual"].get("emoji") or s["visual"].get("fallback_emoji")), None)
    thumbnail(text, out_dir / "thumbnail.jpg", photo, script["id"], emoji, (1280, 720))
    thumbnail(text, out_dir / "cover.jpg", photo, script["id"], emoji, (1080, 1920))
