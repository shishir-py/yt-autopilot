"""Free stock footage from Pexels / Pixabay. Needs PEXELS_API_KEY and/or PIXABAY_API_KEY,
and network access to api.pexels.com, videos.pexels.com, images.pexels.com, pixabay.com, cdn.pixabay.com."""
import os, hashlib
import requests
from .common import CACHE, DATA, load_json, save_json, config

USED = DATA / "used_media.json"


def available():
    keys = {"pexels": "PEXELS_API_KEY", "pixabay": "PIXABAY_API_KEY"}
    return [p for p in config()["stock"]["providers"] if os.environ.get(keys[p])]


def _download(url, suffix):
    CACHE.mkdir(exist_ok=True)
    path = CACHE / (hashlib.sha1(url.encode()).hexdigest()[:16] + suffix)
    if not path.exists():
        with requests.get(url, stream=True, timeout=60) as r:
            r.raise_for_status()
            tmp = path.with_suffix(".part")
            with open(tmp, "wb") as f:
                for c in r.iter_content(1 << 20):
                    f.write(c)
            tmp.rename(path)
    return path


def _pexels_videos(q, n):
    r = requests.get("https://api.pexels.com/videos/search",
                     params={"query": q, "orientation": "landscape", "per_page": max(n * 3, 10)},
                     headers={"Authorization": os.environ["PEXELS_API_KEY"]}, timeout=30)
    r.raise_for_status()
    out = []
    for v in r.json().get("videos", []):
        files = [f for f in v["video_files"] if f.get("width") and f["width"] >= 1280 and f.get("file_type") == "video/mp4"]
        if not files or v["duration"] < 4:
            continue
        f = min(files, key=lambda f: abs(f["width"] - 1920))
        out.append(("pexels", str(v["id"]), f["link"], ".mp4"))
    return out


def _pixabay_videos(q, n):
    r = requests.get("https://pixabay.com/api/videos/",
                     params={"key": os.environ["PIXABAY_API_KEY"], "q": q[:100], "per_page": max(n * 3, 10), "safesearch": "true"},
                     timeout=30)
    r.raise_for_status()
    out = []
    for h in r.json().get("hits", []):
        vids = h.get("videos", {})
        f = vids.get("large") if vids.get("large", {}).get("url") else vids.get("medium")
        if f and f.get("url") and h.get("duration", 0) >= 4:
            out.append(("pixabay", str(h["id"]), f["url"], ".mp4"))
    return out


def find_clips(query, n=2):
    """Return up to n local clip paths for the query, never reusing a clip used in an earlier video."""
    used = load_json(USED, {"pexels": [], "pixabay": []})
    got = []
    for prov in available():
        try:
            cands = (_pexels_videos if prov == "pexels" else _pixabay_videos)(query, n)
        except Exception as e:
            print(f"  stock {prov} search failed for {query!r}: {e}")
            continue
        for p, vid, url, suf in cands:
            if vid in used.setdefault(p, []):
                continue
            try:
                got.append(_download(url, suf))
                used[p].append(vid)
            except Exception as e:
                print(f"  download failed {url}: {e}")
            if len(got) >= n:
                break
        if len(got) >= n:
            break
    save_json(USED, used)
    return got
