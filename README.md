# yt-autopilot

Automated faceless YouTube **Shorts** pipeline for one English channel: 3 Shorts a day (money, AI/tech, how things work),
delivered to project files each morning (Nepal time) with title, description, hashtags and on-screen text for manual posting. Runs entirely in Claude cloud scheduled tasks; costs $0 beyond the Claude plan.

```
topic queue + docs/TRENDS.md → Claude researches, writes the script and builds a 3D stage for it
→ validate → Kokoro voice (local, free) with word timings
→ three.js in headless Chromium: animated 3D sets, word-by-word captions, hook, call to action
→ synthesised sound effects and music → 1080x1920 mp4, cover, thumbnail and post text for manual posting
```

- `RUNBOOK.md`: what each scheduled run does.
- `docs/WRITING_GUIDE.md`: script rules (facts, length, policy) and JSON format.
- `docs/STAGE_GUIDE.md`: how to build the 3D sets. `examples/`: two finished ones.
- `docs/TRENDS.md`: what is getting views now, with sources.
- `config.yaml`: voice, schedule, review mode, pillars.
- `studio/`: the 3D engine and prop kit. `stages/`: one set per Short.
- `pipeline/`: code. `python -m pipeline.cli {doctor,plan,validate,preview,render,produce,upload}`.

## Optional: API upload
See `docs/SETUP.md`: a YouTube OAuth client and refresh token, stored as environment variables
`YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`.

## Credits
Voice: Kokoro-82M (Apache-2.0) via kokoro-onnx. 3D: three.js (MIT). Fonts: Anton, Archivo Black (SIL OFL). Music and effects are generated in `pipeline/sound.py`.
