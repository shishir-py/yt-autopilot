"""Hard checks a script must pass before rendering. Claude's editorial review happens before this (see docs/WRITING_GUIDE.md)."""
import re
from difflib import SequenceMatcher
from .common import DATA, load_json, config
from .studio import stage_path

REQUIRED = ["id", "pillar", "title", "hook", "cta", "comment_prompt", "description", "hashtags", "tags", "thumbnail_text", "scenes", "sources"]
BANNED = [r"\bguaranteed returns?\b", r"\byou should (buy|sell|invest in)\b", r"\bget rich quick\b", r"\bsmash (that|the) like\b"]


def check(script):
    cfg = config()
    short = cfg["video"]["height"] > cfg["video"]["width"]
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
    if len(script["title"]) > 60:
        errs.append("title over 60 characters; phones cut it off")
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
        errs.append(f"narration is {words} words; target {lo}-{hi}")
    min_scenes = 5 if short else 12
    if len(script["scenes"]) < min_scenes:
        errs.append(f"only {len(script['scenes'])} scenes; use {min_scenes}+ so the picture keeps changing")
    for i, s in enumerate(script["scenes"]):
        if not s.get("narration"):
            errs.append(f"scene {i}: empty narration")
        if len(s.get("narration", "").split()) > 28:
            warns.append(f"scene {i}: long scene ({len(s['narration'].split())} words); split it so the picture changes every 3 to 6 seconds")
    first = script["scenes"][0].get("narration", "")
    if len(first.split()) > 20:
        errs.append("the first scene is over 20 words; the hook must land in the first few seconds")
    if re.match(r"(in this video|today|did you know|have you ever|welcome|hey|hi)\b", first, re.I):
        errs.append("weak opening; start with the surprising fact itself")
    if len(script["hook"].split()) > 7:
        errs.append("hook over 7 words; it has to be read in one second")
    if len(script["cta"]) > 36:
        errs.append("cta over 36 characters; it won't fit the on-screen button")
    if not 3 <= len(script["hashtags"]) <= 5:
        errs.append("use 3 to 5 hashtags (Instagram allows 5, YouTube shows 3)")
    if any(not re.fullmatch(r"[A-Za-z0-9]+", h) for h in script["hashtags"]):
        errs.append("hashtags: letters and digits only, no # or spaces")
    if len(script["description"]) < 120:
        errs.append("description too thin; 2 to 3 sentences with the words people search for")
    if not stage_path(script).exists():
        errs.append(f"missing 3D stage {stage_path(script)} (see docs/STAGE_GUIDE.md)")
    for pat in BANNED:
        if re.search(pat, narr, re.I):
            errs.append(f"banned phrase matches /{pat}/")
    disc = cfg["pillars"][script["pillar"]].get("disclaimer")
    if disc and not short and "not financial advice" not in narr.lower():
        errs.append("money videos must say 'not financial advice' in the narration")
    if len(script["sources"]) < (2 if short else 3):
        errs.append("not enough sources")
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
