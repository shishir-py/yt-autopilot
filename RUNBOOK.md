# Daily production run (followed by the scheduled Claude task)

Each run makes **3 vertical Shorts (under 60 s), one per pillar** (money, ai_tech, how_things_work), and delivers each
video with ready-to-paste text: title, description, hashtags and tags, on-screen text and hooks. shishir posts them by hand. Nothing is uploaded.

1. **Setup**: `bash scripts/setup.sh` then `python -m pipeline.cli doctor` (missing YT_* secrets is fine; uploads are off).
2. **Plan**: `python -m pipeline.cli plan` gives `{date, pillars_to_make}` (date in Nepal time). If the list is empty, report "nothing to do".
3. **Trends** (Mondays, or if `docs/TRENDS.md` is over 7 days old): search for this week's Shorts and Reels formats, hooks and rising explainer channels,
   and update that file with dates and links. Read it on every run.
4. For **each pillar** in the list:
   a. **Topic**: take the first entry in `topics/queue.yaml` for that pillar with no `used:`, and sharpen it into one named thing with one odd detail
      (see the guide). Check it isn't too close to anything in `data/published.json`. If that pillar has fewer than 10 unused topics, research and append 10 new specific ideas.
   b. **Research and write** `scripts_in/<id>.json` following `docs/WRITING_GUIDE.md`. id = `<date>-<pillar>-<slug>` with underscores in the pillar written as dashes (e.g. `ai-tech`).
      Open every source you cite.
   c. **Build the 3D stage** `stages/<id>.js` following `docs/STAGE_GUIDE.md`. This is what people watch, so spend most of the effort here.
   d. **Review**: the self-review checklist, then `python -m pipeline.cli validate scripts_in/<id>.json` until PASS.
      If you can't make it accurate or can't show it, move to the next topic.
   e. **Preview**: `python -m pipeline.cli preview scripts_in/<id>.json`, look at `out/<id>/preview/sheet.jpg`, fix, repeat. Expect 2 to 4 rounds.
   f. **Produce**: `python -m pipeline.cli produce scripts_in/<id>.json` (6 to 8 minutes; run it in the background and write the next script meanwhile, but produce only one at a time).
      It writes `/mnt/project-files/shorts/<date>/<id>.mp4`, `<id>.txt` (title, description, hashtags and tags, on-screen text and hooks),
      `<id>-cover.jpg` (1080x1920) and `<id>-thumbnail.jpg` (1280x720). Look at the cover and thumbnail.
   g. Mark the topic `used: <id>` in `topics/queue.yaml`.
5. **Record**: `produce` already updated `data/published.json` and `data/scripts/`.
   Commit everything (scripts, stages, data, topics) with message `shorts: <date>` and push to `main`.
6. **Report** in your thread with one message that attaches all 3 `.mp4` files, all 3 `.txt` files and all 3
   `-thumbnail.jpg` files (1280x720; the `-cover.jpg` 1080x1920 versions too) from
   `/mnt/project-files/shorts/<date>/`, and lists the 3 titles. Keep it short.
   Attach them as files on the reply itself (post_message `attached_outputs`, kind "file", one entry per file), and also
   list each file's full path in the text so shishir can find them in the project's Files even if an attachment doesn't show.

Never upload or post anything, delete videos, change channel settings, or spend money.
