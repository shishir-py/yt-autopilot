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


def text_card(text, path, seed, w=2208, h=1242, sub=None):
    """Big statement card on a gradient (rendered 15% oversize so the renderer can pan)."""
    top, bottom, accent = palette(seed)
    img = _gradient(w, h, top, bottom)
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    for _ in range(14):  # soft background shapes, different per video
        r = rnd.randint(80, 380); x = rnd.randint(0, w); y = rnd.randint(0, h)
        d.ellipse([x - r, y - r, x + r, y + r], outline=tuple(min(255, c + 25) for c in bottom), width=3)
    f, body = _fit(d, text, FONT_DISPLAY, w * 0.7, h * 0.5)
    bb = d.multiline_textbbox((0, 0), body, font=f, spacing=f.size // 4, align="center")
    x = (w - (bb[2] - bb[0])) / 2; y = (h - (bb[3] - bb[1])) / 2 - (40 if sub else 0)
    d.multiline_text((x, y), body, font=f, fill=(255, 255, 255), spacing=f.size // 4, align="center")
    d.rectangle([w / 2 - 120, y - 50, w / 2 + 120, y - 38], fill=accent)
    if sub:
        sf = ImageFont.truetype(FONT_BOLD, 44)
        sw = d.textlength(sub, font=sf)
        d.text(((w - sw) / 2, y + (bb[3] - bb[1]) + 50), sub, font=sf, fill=accent)
    img.save(path)
    return path


def chart(spec, path, seed, w=2208, h=1242):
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
            ax.text(b.get_x() + b.get_width() / 2, b.get_height(), spec.get("fmt", "{}").format(v), ha="center", va="bottom", color="white", fontsize=30)
    ax.set_title(spec.get("title", ""), color="white", fontsize=44, pad=40)
    for s in ax.spines.values():
        s.set_visible(False)
    ax.tick_params(colors="white", labelsize=24); ax.set_yticks([])
    plt.subplots_adjust(left=0.12, right=0.88, top=0.78, bottom=0.27)
    if spec.get("source"):
        fig.text(0.88, 0.2, "Source: " + spec["source"], color=(0.7, 0.7, 0.75), ha="right", fontsize=18)
    fig.savefig(path, facecolor=fig.get_facecolor()); plt.close(fig)
    return path


def label_overlay(text, path, w=1920, h=1080, accent=(255, 196, 0)):
    """Transparent PNG with a top-left label box, laid over stock footage."""
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT_DISPLAY, 72)
    tw = d.textlength(text, font=f)
    d.rectangle([60, 60, 60 + tw + 60, 60 + 110], fill=(0, 0, 0, 170))
    d.rectangle([60, 60, 72, 170], fill=accent + (255,))
    d.text((100, 72), text, font=f, fill=(255, 255, 255, 255))
    img.save(path)
    return path


def thumbnail(text, path, bg_image=None, seed="x"):
    W, H = 1280, 720
    top, bottom, accent = palette(seed)
    if bg_image:
        bg = Image.open(bg_image).convert("RGB")
        r = max(W / bg.width, H / bg.height)
        bg = bg.resize((int(bg.width * r) + 1, int(bg.height * r) + 1))
        bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H))
        bg = Image.blend(bg, Image.new("RGB", (W, H), (0, 0, 0)), 0.45).filter(ImageFilter.GaussianBlur(1))
    else:
        bg = _gradient(W, H, top, bottom)
    d = ImageDraw.Draw(bg)
    f, body = _fit(d, text.upper(), FONT_DISPLAY, W * 0.62, H * 0.75, start=170)
    lines = body.split("\n")
    lh = int(f.size * 1.08)
    y = (H - lh * len(lines)) / 2
    for i, line in enumerate(lines):
        fill = accent if i == len(lines) - 1 and len(lines) > 1 else (255, 255, 255)
        d.text((60, y + i * lh), line, font=f, fill=fill, stroke_width=6, stroke_fill=(0, 0, 0))
    d.rectangle([0, H - 16, W, H], fill=accent)
    bg.save(path, quality=92)
    return path
