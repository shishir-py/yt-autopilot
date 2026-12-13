# yt-autopilot

Automated faceless YouTube pipeline for one English channel: 3 videos a week (money, AI/tech, how things work),
published Tue/Thu/Sat 12:00 US Eastern. Runs entirely in Claude cloud scheduled tasks; costs $0 beyond the Claude plan.

```
topic queue → Claude researches + writes script → validate → Kokoro TTS (local, free)
→ Pexels/Pixabay stock + generated charts/text cards → ffmpeg render with burned captions
→ YouTube upload as PRIVATE (+ thumbnail, captions, chapters, playlist) → shishir reviews in Studio and publishes
```

- `RUNBOOK.md`: what each scheduled run does.
- `docs/WRITING_GUIDE.md`: script rules (facts, length, policy) and JSON format.
- `config.yaml`: voice, schedule, review mode, pillars.
- `pipeline/`: code. `python -m pipeline.cli {doctor,next-slot,validate,render,upload,produce}`.

## One-time setup (shishir)
Environment variables in the Claude cloud environment:
- `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`: Google Cloud OAuth client (Desktop app type) with the
  YouTube Data API v3 enabled; refresh token for the channel's Brand Account with scopes
  `youtube.force-ssl` and `youtube.upload`. The OAuth consent screen must be **In production** (not Testing),
  or the refresh token expires after 7 days.
- `PEXELS_API_KEY` and/or `PIXABAY_API_KEY` (free).
Network allowlist: `api.pexels.com`, `videos.pexels.com`, `images.pexels.com`, `pixabay.com`, `cdn.pixabay.com`.
Without stock keys the pipeline still works, using generated text cards in place of footage.

## Credits
Voice: Kokoro-82M (Apache-2.0) via kokoro-onnx. Fonts: Anton, Archivo Black (SIL OFL).
Optional background music: drop royalty-free `.mp3` files in `assets/music/` (YouTube Audio Library is a good source).
