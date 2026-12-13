"""Free Creative Commons photos from Wikimedia Commons, then Openverse (no API keys).
Both rate-limit shared cloud IPs, so this is best effort: a scene falls back to animated graphics. Only licenses that allow commercial use
(CC0, public domain, CC BY, CC BY-SA). Credits are collected for the video description.
Network: commons.wikimedia.org, api.openverse.org, upload.wikimedia.org, live.staticflickr.com."""
import hashlib
from urllib.parse import urlparse
import requests
from .common import CACHE, DATA, load_json, save_json

USED = DATA / "used_media.json"
HOSTS = {"upload.wikimedia.org", "live.staticflickr.com"}
UA = {"User-Agent": "yt-autopilot/1.0"}


def _download(url):
    CACHE.mkdir(exist_ok=True)
    suf = "." + url.rsplit(".", 1)[-1].lower()[:4] if "." in url.rsplit("/", 1)[-1] else ".jpg"
    path = CACHE / (hashlib.sha1(url.encode()).hexdigest()[:16] + suf)
    if not path.exists():
        r = requests.get(url, timeout=60, headers=UA)
        r.raise_for_status()
        path.write_bytes(r.content)
    return path


OK_LICENSES = ("cc0", "public domain", "pd", "cc by", "cc-by")


def _commons(query, used):
    import re
    r = requests.get("https://commons.wikimedia.org/w/api.php", headers=UA, timeout=30, params={
        "action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 20,
        "gsrsearch": f"{query} filetype:bitmap", "prop": "imageinfo", "iiprop": "url|size|extmetadata",
        "iiurlwidth": 1600, "iiextmetadatafilter": "LicenseShortName|Artist"})
    r.raise_for_status()
    pages = sorted(r.json().get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        lic = ii.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "")
        key = "commons:" + p["title"]
        if key in used or not lic.lower().startswith(OK_LICENSES) or "nc" in lic.lower() or "nd" in lic.lower().split():
            continue
        if min(ii.get("width", 0), ii.get("height", 0)) < 800 or not ii.get("thumburl"):
            continue
        artist = re.sub("<[^>]+>", "", ii.get("extmetadata", {}).get("Artist", {}).get("value", "Unknown")).strip()
        return key, ii["thumburl"], {"title": p["title"].removeprefix("File:"), "creator": artist[:80], "license": lic, "url": ii.get("descriptionurl", "")}
    return None


def find_photo(query, vertical=True):
    used = load_json(USED, {})
    used.setdefault("openverse", [])
    try:
        hit = _commons(query, used["openverse"])
        if hit:
            key, url, credit = hit
            path = _download(url)
            used["openverse"].append(key)
            save_json(USED, used)
            return path, credit
    except Exception as e:
        print(f"  commons search failed for {query!r}: {str(e)[:120]}")
    return _openverse(query, vertical)


def _openverse(query, vertical=True):
    """Return (local path, credit dict) or (None, None). Never reuses a photo from an earlier video."""
    used = load_json(USED, {})
    used.setdefault("openverse", [])
    params = {"q": query, "license_type": "commercial", "source": "wikimedia,flickr", "page_size": 20, "mature": "false"}
    for aspect in (["tall"] if vertical else []) + [None]:
        p = dict(params, **({"aspect_ratio": aspect} if aspect else {}))
        try:
            r = requests.get("https://api.openverse.org/v1/images/", params=p, timeout=30, headers=UA)
            r.raise_for_status()
            results = r.json().get("results", [])
        except Exception as e:
            print(f"  openverse search failed for {query!r}: {e}")
            return None, None
        for it in results:
            if it["id"] in used["openverse"] or urlparse(it.get("url", "")).hostname not in HOSTS:
                continue
            if (it.get("width") or 0) < 900 and (it.get("height") or 0) < 900:
                continue
            try:
                path = _download(it["url"])
            except Exception as e:
                print(f"  photo download failed: {e}")
                continue
            used["openverse"].append(it["id"])
            save_json(USED, used)
            lic = f"CC {it['license'].upper()} {it.get('license_version') or ''}".strip() if it["license"] not in ("cc0", "pdm") else it["license"].upper()
            return path, {"title": it.get("title") or "Untitled", "creator": it.get("creator") or "Unknown",
                          "license": lic, "url": it.get("foreign_landing_url") or it["url"]}
    return None, None
