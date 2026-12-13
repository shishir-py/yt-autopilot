"""Usage: python -m pipeline.cli {doctor|plan|validate|render|produce|upload} [script.json]"""
import argparse, json, os, sys
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo
from .common import ROOT, DATA, config, load_json, save_json

DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def plan(now=None):
    """Today's date (in the schedule's time zone) and the pillars that still need a Short today."""
    cfg = config()["schedule"]
    today = (now or datetime.now(ZoneInfo(cfg["timezone"]))).date().isoformat()
    done = {v["pillar"] for v in load_json(DATA / "published.json", {"videos": []})["videos"] if v["id"].startswith(today)}
    return today, [p for p in cfg["per_day"] if p not in done]


def cmd_doctor(_):
    ok = True
    for f in ["models/kokoro.onnx", "models/voices.bin"]:
        good = (ROOT / f).exists()
        ok &= good
        print(f"{'OK ' if good else 'MISSING'} {f}  (run scripts/setup.sh)")
    for k in ["YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"]:
        print(f"{'OK ' if os.environ.get(k) else 'MISSING'} env {k}")
    import requests
    for host in ["https://commons.wikimedia.org", "https://api.openverse.org", "https://oauth2.googleapis.com", "https://www.googleapis.com"]:
        try:
            requests.head(host, timeout=10)
            print(f"OK  network {host}")
        except Exception as e:
            print(f"BLOCKED network {host}: {type(e).__name__}")
    return 0 if ok else 1


def cmd_plan(_):
    today, todo = plan()
    print(json.dumps({"date": today, "pillars_to_make": todo}))


def cmd_validate(a):
    from .validate import check
    errs, warns = check(load_json(a.script))
    for w in warns:
        print("WARN ", w)
    for e in errs:
        print("ERROR", e)
    print("PASS" if not errs else "FAIL")
    return 1 if errs else 0


def cmd_render(a):
    from .render import render
    render(a.script)


def _record(script, video_id, out_dir):
    pub = load_json(DATA / "published.json", {"videos": []})
    pub["videos"].append({"id": script["id"], "title": script["title"], "pillar": script["pillar"], "slot": script.get("publish_at"),
                          "youtube_id": video_id, "uploaded_at": datetime.now(ZoneInfo("UTC")).isoformat(timespec="seconds"),
                          "status": "private_awaiting_review" if config()["review"]["mode"] == "private" else "scheduled"})
    save_json(DATA / "published.json", pub)
    hist = DATA / "scripts"; hist.mkdir(exist_ok=True)
    (hist / f"{script['id']}.json").write_text((out_dir / "script.json").read_text())


def cmd_upload(a):
    from .upload import upload
    out = Path(a.out)
    vid, notes = upload(out)
    _record(load_json(out / "script.json"), vid, out)
    print(json.dumps({"youtube_id": vid, "studio_url": f"https://studio.youtube.com/video/{vid}/edit", "notes": notes}, indent=2))


def package(out, dest_root):
    """Write post.txt (title, description, tags) and copy the video to the delivery folder for manual posting."""
    import shutil
    from .upload import build_description
    cfg = config()
    script = load_json(out / "script.json")
    title = script["title"] + (" #Shorts" if "#shorts" not in script["title"].lower() else "")
    desc = build_description(script, cfg, None, load_json(out / "credits.json"))
    tags = script["tags"] + cfg["channel"]["default_tags"]
    hashtags = " ".join("#" + "".join(w.capitalize() for w in t.split()) for t in tags[:3])
    text = (f"THUMBNAIL: {script['id']}-thumbnail.jpg (1280x720, YouTube custom thumbnail); "
            f"{script['id']}-cover.jpg (1080x1920, Shorts/Reels cover)\n\nTITLE\n{title}\n\nDESCRIPTION\n{desc}\n\n{hashtags} #Shorts\n\n"
            f"TAGS (paste into YouTube's Tags box)\n{', '.join(tags)}\n")
    (out / "post.txt").write_text(text)
    date = script["id"][:10]
    dest = Path(dest_root) / date
    dest.mkdir(parents=True, exist_ok=True)
    shutil.copy(out / "video.mp4", dest / f"{script['id']}.mp4")
    (dest / f"{script['id']}.txt").write_text(text)
    for name in ("thumbnail", "cover"):
        if (out / f"{name}.jpg").exists():
            shutil.copy(out / f"{name}.jpg", dest / f"{script['id']}-{name}.jpg")
    pub = load_json(DATA / "published.json", {"videos": []})
    pub["videos"] = [v for v in pub["videos"] if v["id"] != script["id"]]
    pub["videos"].append({"id": script["id"], "title": script["title"], "pillar": script["pillar"], "slot": script.get("publish_at"),
                          "made_at": datetime.now(ZoneInfo("UTC")).isoformat(timespec="seconds"), "status": "delivered_for_manual_posting"})
    save_json(DATA / "published.json", pub)
    hist = DATA / "scripts"; hist.mkdir(exist_ok=True)
    (hist / f"{script['id']}.json").write_text((out / "script.json").read_text())
    print(json.dumps({"video": str(dest / f"{script['id']}.mp4"), "post_text": str(dest / f"{script['id']}.txt")}, indent=2))


def cmd_thumbs(a):
    """Re-make thumbnails for an already-delivered script (no photo search) and copy them to the delivery folder."""
    import shutil
    from .graphics import make_thumbnails
    script = load_json(a.script)
    out = ROOT / "out" / script["id"]; out.mkdir(parents=True, exist_ok=True)
    make_thumbnails(script, out)
    dest = Path(a.dest) / script["id"][:10]; dest.mkdir(parents=True, exist_ok=True)
    for name in ("thumbnail", "cover"):
        shutil.copy(out / f"{name}.jpg", dest / f"{script['id']}-{name}.jpg")
        print(dest / f"{script['id']}-{name}.jpg")


def cmd_produce(a):
    if cmd_validate(a):
        sys.exit("script failed validation; fix it first")
    from .render import render
    out = render(a.script)
    package(out, a.dest)
    if a.upload:
        a.out = str(out)
        cmd_upload(a)


def main():
    p = argparse.ArgumentParser()
    sp = p.add_subparsers(dest="cmd", required=True)
    sp.add_parser("doctor").set_defaults(fn=cmd_doctor)
    sp.add_parser("plan").set_defaults(fn=cmd_plan)
    for name, fn in [("validate", cmd_validate), ("render", cmd_render), ("produce", cmd_produce)]:
        s = sp.add_parser(name); s.add_argument("script"); s.set_defaults(fn=fn)
        if name == "produce":
            s.add_argument("--dest", default="/mnt/project-files/shorts", help="delivery folder for manual posting")
            s.add_argument("--upload", action="store_true", help="also upload as private via the YouTube API")
    s = sp.add_parser("upload"); s.add_argument("out"); s.set_defaults(fn=cmd_upload)
    s = sp.add_parser("thumbs"); s.add_argument("script"); s.add_argument("--dest", default="/mnt/project-files/shorts"); s.set_defaults(fn=cmd_thumbs)
    a = p.parse_args()
    sys.exit(a.fn(a) or 0)


if __name__ == "__main__":
    main()
