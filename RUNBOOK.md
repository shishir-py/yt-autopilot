# Production run (followed by the scheduled Claude task)

Each run makes ONE video for the next open publish slot. Runs are scheduled the day before each slot
(Mon for Tue, Wed for Thu, Fri for Sat), so shishir has about a day to watch it.

1. **Setup**: `bash scripts/setup.sh` then `python -m pipeline.cli doctor`.
   Missing YouTube secrets is not fatal: render anyway and report "rendered only".
2. **Slot**: `python -m pipeline.cli next-slot` gives `{pillar, publish_at}`.
   If `data/published.json` already has a video for that slot, stop and report "nothing to do".
3. **Ready-made script?** If `scripts_in/` already holds a script whose `publish_at` equals this slot and that is not in
   `data/published.json`, re-check its facts briefly, validate it, and skip to step 6.
4. **Topic**: take the first entry in `topics/queue.yaml` for that pillar with no `used:`.
   Check it isn't too close to anything in `data/published.json`. If the queue for that pillar has
   fewer than 3 unused topics, research and append 5 new specific ideas.
5. **Research and write**: read `docs/WRITING_GUIDE.md`, research with WebSearch/WebFetch (open every
   source you cite), and write `scripts_in/<id>.json`.
6. **Review**: do the self-review checklist in the guide, then `python -m pipeline.cli validate scripts_in/<id>.json`.
   Fix until PASS. If you can't make it accurate, move to the next topic.
7. **Produce**: `python -m pipeline.cli produce scripts_in/<id>.json` (renders ~5 min, then uploads as PRIVATE).
8. **Spot-check**: extract 3 frames (`ffmpeg -ss T -i out/<id>/video.mp4 -frames:v 1 f.jpg`) and look at them plus
   `thumbnail.jpg`. Re-render if captions overlap, text is cut off or a frame is black.
9. **Record**: mark the topic `used: <id>` in `topics/queue.yaml`. `produce` already appended `data/published.json`,
   `data/used_media.json` and `data/scripts/<id>.json`. Commit with message `video: <id>` and push to `main`.
10. **Report** (final message, short): title, slot in US Eastern and Nepal time, YouTube Studio link, any notes
   (no stock found, thumbnail not set, upload skipped). Review mode `private` means shishir must open the
   Studio link, watch, and set it to Public or Schedule it for the slot.

Never: make a video public yourself, delete videos, change channel settings, or spend money.
