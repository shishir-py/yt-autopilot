# yt-autopilot

Automated faceless YouTube **Shorts** pipeline for one English channel: 3 Shorts a day (money, AI/tech, how things work),
delivered to project files each morning (Nepal time) with title, description and tags for manual posting. Runs entirely in Claude cloud scheduled tasks; costs $0 beyond the Claude plan.

```
topic queue → Claude researches + writes script → validate → Kokoro TTS (local, free)
→ animated graphics (emoji icons, counting numbers, growing charts) + free CC photos
→ ffmpeg render, 1080x1920 with burned captions → video + post.txt (title, description, tags) for manual posting
  (optional: `produce --upload` uploads as private via the YouTube API) → shishir reviews in Studio and publishes
```

- `RUNBOOK.md`: what each scheduled run does.
- `docs/WRITING_GUIDE.md`: script rules (facts, length, policy) and JSON format.
- `config.yaml`: voice, schedule, review mode, pillars.
- `pipeline/`: code. `python -m pipeline.cli {doctor,plan,validate,render,produce,upload}`.

## Optional: API upload
See `docs/SETUP.md`: a YouTube OAuth client and refresh token, stored as environment variables
`YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`. No stock-footage keys are needed.
Network allowlist: `commons.wikimedia.org`, `api.openverse.org`, `upload.wikimedia.org`, `live.staticflickr.com`.

## Credits
Voice: Kokoro-82M (Apache-2.0) via kokoro-onnx. Fonts: Anton, Archivo Black (SIL OFL). Emoji: Twemoji (CC-BY 4.0). Photos: per-video credits.
Optional background music: drop royalty-free `.mp3` files in `assets/music/` (YouTube Audio Library is a good source).
