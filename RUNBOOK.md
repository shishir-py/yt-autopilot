# Daily production run (followed by the scheduled Claude task)

Each run makes **3 vertical Shorts (under 60 s), one per pillar** (money, ai_tech, how_things_work), and delivers each
video with a ready-to-paste title, description and tags. shishir posts them by hand. Nothing is uploaded.

1. **Setup**: `bash scripts/setup.sh` then `python -m pipeline.cli doctor` (missing YT_* secrets is fine; uploads are off).
2. **Plan**: `python -m pipeline.cli plan` gives `{date, pillars_to_make}` (date in Nepal time). If the list is empty, report "nothing to do".
3. For **each pillar** in the list:
   a. **Ready-made script?** If `scripts_in/` holds a script for this pillar whose id is not in `data/published.json`,
      set its id's date prefix to today, re-check its facts briefly, and use it.
   b. **Topic**: otherwise take the first entry in `topics/queue.yaml` for that pillar with no `used:`. Check it isn't too close
      to anything in `data/published.json`. If that pillar has fewer than 10 unused topics, research and append 10 new specific ideas.
   c. **Research and write** `scripts_in/<id>.json` following `docs/WRITING_GUIDE.md`. id = `<date>-<pillar>-<slug>` with underscores in the pillar written as dashes (e.g. `ai-tech`).
      Open every source you cite.
   d. **Review**: the guide's self-review checklist, then `python -m pipeline.cli validate scripts_in/<id>.json` until PASS.
      If you can't make it accurate, move to the next topic.
   e. **Produce**: `python -m pipeline.cli produce scripts_in/<id>.json`. This renders (about a minute) and writes
      `/mnt/project-files/shorts/<date>/<id>.mp4`, `<id>.txt` (title, description, hashtags, tags),
      `<id>-thumbnail.jpg` (1280x720) and `<id>-cover.jpg` (1080x1920).
   f. **Spot-check**: look at `out/<id>/thumbnail.jpg` and extract one frame per scene (`ffmpeg -ss T -i out/<id>/video.mp4 -frames:v 1 f.jpg`) and look at them.
      Re-render if captions overlap visuals, text is cut off, a frame is black, or a photo is off-topic or shows a brand logo or a
      recognisable person (change that scene's query or switch it to an icon).
   g. Mark the topic `used: <id>` in `topics/queue.yaml`.
4. **Record**: `produce` already updated `data/published.json`, `data/used_media.json` and `data/scripts/`.
   Commit everything with message `shorts: <date>` and push to `main`.
5. **Report** in your thread with one message that attaches all 3 `.mp4` files, all 3 `.txt` files and all 3
   `-thumbnail.jpg` files (1280x720; the `-cover.jpg` 1080x1920 versions too) from
   `/mnt/project-files/shorts/<date>/`, and lists the 3 titles. Keep it short.
   Attach them as files on the reply itself (post_message `attached_outputs`, kind "file", one entry per file), and also
   list each file's full path in the text so shishir can find them in the project's Files even if an attachment doesn't show.

Never upload or post anything, delete videos, change channel settings, or spend money.
