import json, os, subprocess, re
from pathlib import Path
import yaml

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "assets" / "fonts"
FONT_BOLD = str(FONTS / "ArchivoBlack-Regular.ttf")
FONT_DISPLAY = str(FONTS / "Anton-Regular.ttf")
DATA = ROOT / "data"
CACHE = ROOT / "cache"


def config():
    return yaml.safe_load((ROOT / "config.yaml").read_text())


def load_json(p, default=None):
    p = Path(p)
    return json.loads(p.read_text()) if p.exists() else default


def save_json(p, obj):
    Path(p).write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n")


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        raise RuntimeError(f"command failed: {' '.join(map(str, cmd))[:300]}\n{r.stderr[-2000:]}")
    return r.stdout


def probe_duration(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)])
    return float(out.strip())


def split_sentences(text):
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\"'“$])", text.strip())
    return [p.strip() for p in parts if p.strip()]


def slug(s, n=50):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:n]
