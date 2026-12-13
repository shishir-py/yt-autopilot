"""Usage: python -m pipeline.cli {doctor|next-slot|validate|render|upload|produce} [script.json]"""
import argparse, json, os, sys
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo
from .common import ROOT, DATA, config, load_json, save_json

DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def next_slot(after=None):
    """Next publish slot (pillar, ISO datetime) that has no video in data/published.json yet."""
    cfg = config()["schedule"]
    tz = ZoneInfo(cfg["timezone"])
    hh, mm = map(int, cfg["publish_time"].split(":"))
    taken = {v.get("slot") for v in load_json(DATA / "published.json", {"videos": []})["videos"]}
    now = after or datetime.now(tz)
    d = now.date()
    for k in range(0, 60):
        day = d + timedelta(days=k)
        name = DAYS[day.weekday()]
        if name in cfg["slots"]:
            t = datetime(day.year, day.month, day.day, hh, mm, tzinfo=tz)
            if t - now < timedelta(hours=6):  # too close to make and review
                continue
            if t.isoformat() not in taken:
                return cfg["slots"][name], t.isoformat()
    raise RuntimeError("no slot found")


def cmd_doctor(_):
    ok = True
    for f in ["models/kokoro.onnx", "models/voices.bin"]:
        good = (ROOT / f).exists()
        ok &= good
        print(f"{'OK ' if good else 'MISSING'} {f}  (run scripts/setup.sh)")
    for k in ["YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"]:
        print(f"{'OK ' if os.environ.get(k) else 'MISSING'} env {k}")
    from . import stock
    prov = stock.available()
    print(f"stock providers with keys: {prov or 'none (videos will use generated text cards only)'}")
    import requests
    for host in ["https://api.pexels.com", "https://pixabay.com", "https://oauth2.googleapis.com", "https://www.googleapis.com"]:
        try:
            requests.head(host, timeout=10)
            print(f"OK  network {host}")
        except Exception as e:
            print(f"BLOCKED network {host}: {type(e).__name__}")
    return 0 if ok else 1


def cmd_next(_):
    pillar, when = next_slot()
    print(json.dumps({"pillar": pillar, "publish_at": when}))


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


def cmd_produce(a):
    if cmd_validate(a):
        sys.exit("script failed validation; fix it first")
    from .render import render
    out = render(a.script)
    if a.no_upload or not os.environ.get("YT_REFRESH_TOKEN"):
        print(f"rendered only (no upload): {out}")
        return
    a.out = str(out)
    cmd_upload(a)


def main():
    p = argparse.ArgumentParser()
    sp = p.add_subparsers(dest="cmd", required=True)
    sp.add_parser("doctor").set_defaults(fn=cmd_doctor)
    sp.add_parser("next-slot").set_defaults(fn=cmd_next)
    for name, fn in [("validate", cmd_validate), ("render", cmd_render), ("produce", cmd_produce)]:
        s = sp.add_parser(name); s.add_argument("script"); s.set_defaults(fn=fn)
        if name == "produce":
            s.add_argument("--no-upload", action="store_true")
    s = sp.add_parser("upload"); s.add_argument("out"); s.set_defaults(fn=cmd_upload)
    a = p.parse_args()
    sys.exit(a.fn(a) or 0)


if __name__ == "__main__":
    main()
