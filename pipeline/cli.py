"""Usage: python -m pipeline.cli {doctor|plan|validate|preview|render|produce|upload} [script.json]"""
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
    three = (ROOT / "studio/node_modules/three").exists(); ok &= three
    print(f"{'OK ' if three else 'MISSING'} studio/node_modules  (run scripts/setup.sh)")
    for k in ["YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"]:
        print(f"{'OK ' if os.environ.get(k) else 'MISSING'} env {k}")
    import requests
    for host in ["https://registry.npmjs.org", "https://github.com"]:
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


def cmd_preview(a):
    """Contact sheet of a few frames (two per scene, or the seconds given with --at)."""
    from .studio import render
    render(a.script, preview=a.at)


def cmd_render(a):
    from .studio import render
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


def post_text(script, cfg):
    """The four things needed to post a Reel or Short: title, description, hashtags and tags, on-screen text and hooks."""
    disc = cfg["pillars"][script["pillar"]].get("disclaimer")
    names = "; ".join(dict.fromkeys(s.split(",")[0].strip() for s in script["sources"]))
    desc = "\n\n".join(p for p in [script["description"].strip(), script["comment_prompt"].strip() + " Tell me in the comments.",
                                    f"Sources: {names}." + (f" {disc}" if disc else "") + " AI voice."] if p)
    tags = " ".join("#" + h for h in script["hashtags"])
    return (f"TITLE\n{script['title']}\n\nDESCRIPTION\n{desc}\n\nHASHTAGS AND TAGS\n{tags}\n\nYouTube Tags box: {', '.join(script['tags'])}\n\n"
            f"ON-SCREEN TEXT AND HOOKS\nOpening text: {script['hook']}\nFirst line spoken: {script['scenes'][0]['narration']}\n"
            f"Call to action: {script['cta']}\nCover text: {script['thumbnail_text']}\nPinned comment: {script['comment_prompt']}\n")


def package(out, dest_root):
    """Write post.txt and copy the video, cover and thumbnail to the delivery folder for manual posting."""
    import shutil
    cfg = config()
    script = load_json(out / "script.json")
    text = post_text(script, cfg)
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


def cmd_produce(a):
    if cmd_validate(a):
        sys.exit("script failed validation; fix it first")
    from .studio import render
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
    s = sp.add_parser("preview"); s.add_argument("script"); s.add_argument("--at", nargs="*", type=float, default=[], help="seconds to look at"); s.set_defaults(fn=cmd_preview)
    a = p.parse_args()
    sys.exit(a.fn(a) or 0)


if __name__ == "__main__":
    main()
