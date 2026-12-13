"""Hard checks a script must pass before rendering. Claude's editorial review happens before this (see docs/WRITING_GUIDE.md)."""
import re
from difflib import SequenceMatcher
from .common import DATA, load_json, config

REQUIRED = ["id", "pillar", "title", "description", "tags", "thumbnail_text", "scenes", "sources"]
BANNED = [r"\bguaranteed returns?\b", r"\byou should (buy|sell|invest in)\b", r"\bget rich quick\b", r"\bsmash (that|the) like\b"]


def check(script):
    cfg = config()
    errs, warns = [], []
    for k in REQUIRED:
        if not script.get(k):
            errs.append(f"missing field: {k}")
    if errs:
        return errs, warns
    if script["pillar"] not in cfg["pillars"]:
        errs.append(f"unknown pillar {script['pillar']}")
    if not re.fullmatch(r"[a-z0-9-]+", script["id"]):
        errs.append("id must be lowercase letters, digits and dashes")
    if len(script["title"]) > 100:
        errs.append("title over 100 characters")
    if len(script["description"]) > 4500:
        errs.append("description too long")
    if len(",".join(script["tags"])) > 450:
        errs.append("tags over 450 characters")
    if len(script["thumbnail_text"].split()) > 5:
        warns.append("thumbnail_text over 5 words reads poorly")
    narr = " ".join(s.get("narration", "") for s in script["scenes"])
    words = len(narr.split())
    lo, hi = cfg["video"]["target_words"]
    if not lo <= words <= hi:
        errs.append(f"narration is {words} words; target {lo}-{hi} (8-12 minutes)")
    if len(script["scenes"]) < 12:
        errs.append(f"only {len(script['scenes'])} scenes; use 12+ so visuals change every ~45s or less")
    for i, s in enumerate(script["scenes"]):
        v = s.get("visual", {})
        if not s.get("narration"):
            errs.append(f"scene {i}: empty narration")
        if v.get("type") not in ("stock", "chart", "text"):
            errs.append(f"scene {i}: visual.type must be stock, chart or text")
        if v.get("type") == "stock" and not v.get("query"):
            errs.append(f"scene {i}: stock visual needs a query")
        if v.get("type") == "chart" and (len(v.get("labels", [])) != len(v.get("values", [])) or not v.get("labels")):
            errs.append(f"scene {i}: chart labels/values mismatch")
        if len(s.get("narration", "").split()) > 160:
            warns.append(f"scene {i}: long scene ({len(s['narration'].split())} words); consider splitting")
    types = [s.get("visual", {}).get("type") for s in script["scenes"]]
    if types.count("stock") < len(types) * 0.4:
        warns.append("fewer than 40% stock scenes; video may feel static")
    if "chart" not in types and script["pillar"] == "money":
        warns.append("money video without a chart")
    for pat in BANNED:
        if re.search(pat, narr, re.I):
            errs.append(f"banned phrase matches /{pat}/")
    disc = cfg["pillars"][script["pillar"]].get("disclaimer")
    if disc and "not financial advice" not in narr.lower():
        errs.append("money videos must say 'not financial advice' in the narration")
    if len(script["sources"]) < 3:
        errs.append("need at least 3 sources")
    if not re.search(r"\d", narr):
        errs.append("no numbers in the narration; every script needs specific facts")
    # sameness with past videos
    for v in load_json(DATA / "published.json", {"videos": []})["videos"]:
        r = SequenceMatcher(None, v["title"].lower(), script["title"].lower()).ratio()
        if v["id"] == script["id"]:
            errs.append("id already used")
        elif r > 0.75:
            errs.append(f"title too close to past video: {v['title']!r} ({r:.2f})")
    return errs, warns
