"""YouTube Data API upload. Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN (scope youtube.force-ssl or youtube + youtube.upload)."""
import os
from datetime import datetime
from zoneinfo import ZoneInfo
from .common import config, load_json

SCOPES = ["https://www.googleapis.com/auth/youtube.force-ssl", "https://www.googleapis.com/auth/youtube.upload"]


def client():
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], client_id=os.environ["YT_CLIENT_ID"],
                        client_secret=os.environ["YT_CLIENT_SECRET"], token_uri="https://oauth2.googleapis.com/token")
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def build_description(script, cfg, chapters=None, credits=None):
    parts = [script["description"].strip()]
    disc = cfg["pillars"][script["pillar"]].get("disclaimer")
    if disc:
        parts.append(disc)
    if chapters:
        parts.append("Chapters:\n" + "\n".join(f"{c['time']} {c['title']}" for c in chapters))
    parts.append("Sources:\n" + "\n".join(f"- {s}" for s in script["sources"]))
    if credits:
        parts.append("Photos:\n" + "\n".join(f"- {c['title']} by {c['creator']} ({c['license']}): {c['url']}" for c in credits))
    parts.append("Narration voice is AI-generated. Emoji graphics: Twemoji (CC-BY 4.0).")
    return "\n\n".join(parts)[:4900]


def _playlist(yt, title):
    resp = yt.playlists().list(part="snippet", mine=True, maxResults=50).execute()
    for p in resp.get("items", []):
        if p["snippet"]["title"] == title:
            return p["id"]
    p = yt.playlists().insert(part="snippet,status", body={"snippet": {"title": title}, "status": {"privacyStatus": "public"}}).execute()
    return p["id"]


def upload(out_dir):
    from googleapiclient.http import MediaFileUpload
    cfg = config()
    script = load_json(out_dir / "script.json")
    yt = client()
    status = {"privacyStatus": "private", "selfDeclaredMadeForKids": False,
              "containsSyntheticMedia": bool(script.get("contains_synthetic_media", False))}
    if cfg["review"]["mode"] == "scheduled" and script.get("publish_at"):
        status["publishAt"] = script["publish_at"]
    short = cfg["video"]["height"] > cfg["video"]["width"]
    title = script["title"] + (" #Shorts" if short and "#shorts" not in script["title"].lower() else "")
    body = {"snippet": {"title": title, "description": build_description(script, cfg, load_json(out_dir / "chapters.json"), load_json(out_dir / "credits.json")), "tags": script["tags"] + cfg["channel"]["default_tags"],
                        "categoryId": "27", "defaultLanguage": "en", "defaultAudioLanguage": "en"},
            "status": status}
    req = yt.videos().insert(part="snippet,status", body=body,
                             media_body=MediaFileUpload(str(out_dir / "video.mp4"), chunksize=16 * 1024 * 1024, resumable=True, mimetype="video/mp4"))
    resp = None
    while resp is None:
        st, resp = req.next_chunk()
        if st:
            print(f"  upload {int(st.progress() * 100)}%")
    video_id = resp["id"]
    notes = []
    thumb = out_dir / "thumbnail.jpg"
    try:
        if thumb.exists():
            yt.thumbnails().set(videoId=video_id, media_body=MediaFileUpload(str(thumb), mimetype="image/jpeg")).execute()
    except Exception as e:
        notes.append(f"thumbnail not set (channel may need phone verification): {e}")
    try:
        yt.captions().insert(part="snippet", body={"snippet": {"videoId": video_id, "language": "en", "name": "English", "isDraft": False}},
                             media_body=MediaFileUpload(str(out_dir / "captions.srt"), mimetype="application/octet-stream")).execute()
    except Exception as e:
        notes.append(f"captions not uploaded: {e}")
    try:
        pl = _playlist(yt, cfg["pillars"][script["pillar"]]["playlist_title"])
        yt.playlistItems().insert(part="snippet", body={"snippet": {"playlistId": pl, "resourceId": {"kind": "youtube#video", "videoId": video_id}}}).execute()
    except Exception as e:
        notes.append(f"playlist not set: {e}")
    return video_id, notes
