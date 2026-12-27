"""Cover and thumbnail: big words over a clean frame from the 3D stage."""
from PIL import Image, ImageDraw, ImageFont
from .common import FONT_DISPLAY


def scene_cover(text, still, path, accent):
    """Cover (tall) or thumbnail (wide): a clean frame from the 3D stage with 2 to 4 big words."""
    img = Image.open(still).convert("RGB")
    W, H = img.size
    tall = H > W
    if not tall:  # subject sits right of centre, words on the left
        moved = Image.new("RGB", (W, H)); z = img.resize((int(W * 1.3), int(H * 1.3)))
        moved.paste(z, (-int(W * .02), -int(H * .15))); img = moved
        shade = Image.linear_gradient("L").rotate(-90).resize((W, H)).point(lambda p: int(p * .75))
        img = Image.composite(Image.new("RGB", (W, H), (6, 9, 20)), img, shade)
    d = ImageDraw.Draw(img)
    words, size, room = text.upper().split(), 330 if tall else 230, W * (.88 if tall else .52)
    while size > 40:
        f = ImageFont.truetype(FONT_DISPLAY, size); lines = []
        for w in words:
            if lines and d.textlength(f"{lines[-1]} {w}", font=f) <= room:
                lines[-1] += f" {w}"
            else:
                lines.append(w)
        if max(d.textlength(l, font=f) for l in lines) <= room and len(lines) <= 3 and len(lines) * size * 1.12 <= H * (.34 if tall else .9):
            break
        size -= 8
    y = H * .1 if tall else (H - len(lines) * size * 1.12) / 2 - size * .1
    for i, l in enumerate(lines):
        x = (W - d.textlength(l, font=f)) / 2 if tall else 50
        d.text((x, y + i * size * 1.12), l, font=f, fill=accent if i == len(lines) - 1 else "#ffffff", stroke_width=size // 14, stroke_fill="#0b0d14")
    img.save(path, quality=92)
    return path
