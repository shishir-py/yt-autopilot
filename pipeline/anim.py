"""Frame-by-frame motion graphics (no stock footage needed): pop-in text, emoji icons,
counting numbers and growing charts over a drifting gradient background."""
import math, random, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from .common import FONT_BOLD, FONT_DISPLAY, CACHE
from .graphics import palette, _gradient

TWEMOJI = "https://raw.githubusercontent.com/jdecked/twemoji/main/assets/svg/{}.svg"


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def ease_back(x):
    x = min(max(x, 0.0), 1.0)
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def emoji_image(ch, size):
    """Twemoji (CC-BY 4.0) rendered from SVG; falls back to the system Noto Color Emoji font."""
    code = "-".join(f"{ord(c):x}" for c in ch if ord(c) != 0xFE0F)
    CACHE.mkdir(exist_ok=True)
    svg = CACHE / f"tw-{code}.svg"
    try:
        if not svg.exists():
            import requests
            r = requests.get(TWEMOJI.format(code), timeout=20)
            r.raise_for_status()
            svg.write_bytes(r.content)
        import cairosvg, io
        png = cairosvg.svg2png(url=str(svg), output_width=size, output_height=size)
        return Image.open(io.BytesIO(png)).convert("RGBA")
    except Exception:
        f = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
        im = Image.new("RGBA", (136, 128), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((0, 0), ch, font=f, embedded_color=True)
        return im.resize((size, int(size * 128 / 136)), Image.LANCZOS)


def _text_layer(text, font_path, max_w, max_h, color=(255, 255, 255), start=200, accent_words=None, accent=None):
    d = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    size = start
    while size > 30:
        f = ImageFont.truetype(font_path, size)
        lines = textwrap.wrap(text, max(6, int(max_w / (size * 0.5))))
        lh = int(size * 1.1)
        w = max(d.textlength(l, font=f) for l in lines) if lines else 0
        if w <= max_w and lh * len(lines) <= max_h:
            break
        size -= 8
    img = Image.new("RGBA", (int(w) + 40, lh * len(lines) + 40), (0, 0, 0, 0))
    dd = ImageDraw.Draw(img)
    stroke = max(3, size // 30)
    y0 = 20
    if lines:  # tall fonts: move the block up if descenders (g, p, y) would be cut off at the bottom
        bottom = dd.textbbox((0, y0 + (len(lines) - 1) * lh), lines[-1], font=f, stroke_width=stroke)[3]
        y0 -= max(0, bottom + 2 - img.height)
    for i, l in enumerate(lines):
        lw = dd.textlength(l, font=f)
        dd.text(((img.width - lw) / 2, y0 + i * lh), l, font=f, fill=color, stroke_width=stroke, stroke_fill=(0, 0, 0))
    return img


class Background:
    def __init__(self, W, H, seed):
        self.W, self.H = W, H
        top, bottom, self.accent = palette(seed)
        self.base = _gradient(W, H, top, bottom)
        self.ring = tuple(min(255, c + 30) for c in bottom)
        rnd = random.Random(seed)
        self.circles = [(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(60, 360), rnd.uniform(-25, 25), rnd.uniform(-40, 40)) for _ in range(12)]

    def frame(self, t):
        im = self.base.copy()
        d = ImageDraw.Draw(im)
        for x, y, r, vx, vy in self.circles:
            cx, cy = x + vx * t, y + vy * t
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=self.ring, width=3)
        return im


def _paste_scaled(frame, layer, cx, cy, scale, alpha=1.0):
    if scale <= 0.02 or alpha <= 0.01:
        return
    w, h = max(1, int(layer.width * scale)), max(1, int(layer.height * scale))
    l = layer.resize((w, h), Image.BILINEAR)
    if alpha < 1:
        a = l.getchannel("A").point(lambda v: int(v * alpha))
        l.putalpha(a)
    frame.paste(l, (int(cx - w / 2), int(cy - h / 2)), l)


def _fmt_num(v, decimals):
    return f"{v:,.{decimals}f}"


def frames(vis, dur, W, H, fps, seed):
    """Yield RGB frames (PIL images) for a generated scene."""
    bg = Background(W, H, seed)
    acc = bg.accent
    kind = vis.get("type", "text")
    n = int(round(dur * fps))
    cy_main = H * 0.36  # keep clear of captions (~0.70 H) and Shorts UI
    layers = {}
    if kind == "text":
        layers["main"] = _text_layer(vis.get("text", ""), FONT_DISPLAY, W * 0.84, H * 0.30)
        if vis.get("sub"):
            layers["sub"] = _text_layer(vis["sub"], FONT_BOLD, W * 0.84, H * 0.1, color=acc, start=64)
        if vis.get("emoji"):
            layers["icon"] = emoji_image(vis["emoji"], 300)
    elif kind == "icon":
        layers["icon"] = emoji_image(vis["emoji"], 480)
        if vis.get("text"):
            layers["main"] = _text_layer(vis["text"], FONT_DISPLAY, W * 0.84, H * 0.16, start=140)
    elif kind == "number":
        dec = int(vis.get("decimals", 0 if float(vis["value"]).is_integer() else 1))
        full = f"{vis.get('prefix', '')}{_fmt_num(float(vis['value']), dec)}{vis.get('suffix', '')}"
        probe = _text_layer(full, FONT_DISPLAY, W * 0.88, H * 0.16, color=acc, start=260)
        num_font = ImageFont.truetype(FONT_DISPLAY, int((probe.height - 40) / 1.1))
        if vis.get("label"):
            layers["main"] = _text_layer(vis["label"], FONT_BOLD, W * 0.84, H * 0.14, start=72)
        if vis.get("emoji"):
            layers["icon"] = emoji_image(vis["emoji"], 260)
    elif kind == "chart":
        title = _text_layer(vis.get("title", ""), FONT_BOLD, W * 0.86, H * 0.12, start=70)
        lab_font = ImageFont.truetype(FONT_BOLD, 40)
        val_font = ImageFont.truetype(FONT_DISPLAY, 78)
        src_font = ImageFont.truetype(FONT_BOLD, 26)
    for i in range(n):
        t = i / fps
        fr = bg.frame(t)
        if kind == "text":
            if "icon" in layers:
                _paste_scaled(fr, layers["icon"], W / 2, H * 0.17, ease_back(t / 0.45) + 0.03 * math.sin(t * 3))
            _paste_scaled(fr, layers["main"], W / 2, cy_main + (60 if "icon" in layers else 0), 0.85 + 0.15 * ease_back(t / 0.4), ease_out(t / 0.25))
            if "sub" in layers:
                y = cy_main + layers["main"].height / 2 + 80 + (60 if "icon" in layers else 0) + 60 * (1 - ease_out((t - 0.35) / 0.4))
                _paste_scaled(fr, layers["sub"], W / 2, y, 1, ease_out((t - 0.35) / 0.3))
        elif kind == "icon":
            _paste_scaled(fr, layers["icon"], W / 2, H * 0.27 + 12 * math.sin(t * 2.5), ease_back(t / 0.5))
            if "main" in layers:
                _paste_scaled(fr, layers["main"], W / 2, H * 0.50, 0.85 + 0.15 * ease_back((t - 0.25) / 0.4), ease_out((t - 0.25) / 0.25))
        elif kind == "number":
            v = float(vis["value"]) * ease_out(t / 1.2)
            txt = f"{vis.get('prefix', '')}{_fmt_num(v, dec)}{vis.get('suffix', '')}"
            d = ImageDraw.Draw(fr)
            tw = d.textlength(txt, font=num_font)
            y0 = H * 0.30
            d.text(((W - tw) / 2, y0), txt, font=num_font, fill=acc, stroke_width=6, stroke_fill=(0, 0, 0))
            if "icon" in layers:
                _paste_scaled(fr, layers["icon"], W / 2, H * 0.17, ease_back(t / 0.45))
            if "main" in layers:
                _paste_scaled(fr, layers["main"], W / 2, y0 + num_font.size * 1.2 + layers["main"].height / 2, 1, ease_out((t - 0.4) / 0.3))
        elif kind == "chart":
            _paste_scaled(fr, title, W / 2, H * 0.13, 1, ease_out(t / 0.3))
            d = ImageDraw.Draw(fr)
            labels, values = vis["labels"], [float(v) for v in vis["values"]]
            top, base = H * 0.24, H * 0.58
            m = max(abs(v) for v in values) or 1
            k = len(values)
            slot = W * 0.84 / k
            bw = slot * 0.62
            g = ease_out((t - 0.2) / 0.9)
            hl = vis.get("highlight")
            for j, (lab, v) in enumerate(zip(labels, values)):
                x0 = W * 0.08 + j * slot + (slot - bw) / 2
                hgt = (base - top - 90) * abs(v) / m * g
                col = acc if (lab == hl if hl else j == k - 1) else (150, 162, 190)
                d.rounded_rectangle([x0, base - hgt, x0 + bw, base], radius=14, fill=col)
                vs = vis.get("fmt", "{}").format(round(v * g, 2) if g < 1 else (int(v) if v.is_integer() else v))
                vw = d.textlength(vs, font=val_font)
                d.text((x0 + bw / 2 - vw / 2, base - hgt - 95), vs, font=val_font, fill=(255, 255, 255), stroke_width=4, stroke_fill=(0, 0, 0))
                for li, ln in enumerate(textwrap.wrap(str(lab), 12)):
                    lw = d.textlength(ln, font=lab_font)
                    d.text((x0 + bw / 2 - lw / 2, base + 18 + li * 46), ln, font=lab_font, fill=(235, 235, 240))
            if vis.get("source"):
                s = "Source: " + vis["source"]
                d.text((W - 60 - d.textlength(s, font=src_font), base + 130), s, font=src_font, fill=(190, 190, 200))
        yield fr
