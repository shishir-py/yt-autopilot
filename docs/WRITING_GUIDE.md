# Script writing guide for Shorts (read before every script)

Channel: English, faceless, educational **YouTube Shorts** (vertical, under 60 seconds; the same file works as an Instagram/Facebook Reel).
Pillars: `money`, `ai_tech`, `how_things_work`. Audience: curious adults in the US, UK, Canada, Australia. Tone: punchy, clear, never hype.

## Why this matters
YouTube's July 2026 Partner Program rules demonetize "inauthentic", repetitive, template-made AI content.
Every Short must teach one specific, surprising, true thing that only this video says.

## Must-haves
1. **Hook in the first sentence** (under 2 seconds): a puzzle, a surprising number, or a "you've been doing X wrong". No intros, no "In this video".
2. **One idea only.** Setup → surprising fact → why → payoff. The last line should land the point (and ideally loop back to the hook).
3. **Specific facts**: at least 2 concrete numbers, names or dates, each from a source you opened this session. Prefer primary sources.
4. **Length**: 90 to 150 words of narration (35 to 58 seconds). 5 to 9 scenes of 8 to 30 words each. Render fails above 59 s.
5. **Visual variety**: use at least 3 visual types, never the same type 3 times in a row. Put a `photo` or `icon` on scene 0.
6. **Money**: no personal advice ("you should buy X"), no promised returns, no stock picks. A "not financial advice" footer is added automatically.
7. **AI/tech**: date-sensitive claims say when ("as of December 2026"). No rumours as fact.
8. **No** fake urgency, clickbait the video doesn't pay off, emotional manipulation, real people's voices or likeness, medical/legal advice.
9. **Thumbnail**: `thumbnail_text` = 2 to 4 punchy words that don't repeat the title (e.g. "They Still Profit"); `thumbnail_emoji` = one emoji that shows the subject. **Title**: under 60 characters, curiosity plus clarity (#Shorts is appended automatically). **Description**: 1-2 sentences; sources and credits are added automatically.
10. Write for the ear: short sentences, numbers as spoken ("66 billion dollars", "2.9 percent"). Avoid symbols ($ % &) in narration; they're fine in visuals.

## Visual types (`scenes[].visual`)
- `{"type":"photo","query":"2-4 concrete words","fallback_text":"...","fallback_emoji":"💳"}`: Creative Commons photo, slow pan. Best effort; falls back to an animated icon/text card. Avoid queries likely to return brand logos or identifiable people.
- `{"type":"icon","emoji":"🏦","text":"short line"}`: big bouncing emoji with a caption line.
- `{"type":"number","value":66,"prefix":"$","suffix":"B","label":"collected by U.S. banks in 2025","emoji":"🏦"}`: counts up.
- `{"type":"chart","title":"...","labels":[..],"values":[..],"fmt":"${}","highlight":"Fee","source":"CMSPI, 2025"}`: bars grow. 2-4 bars.
- `{"type":"text","text":"Big statement","sub":"smaller line","emoji":"🎁"}`: pop-in text.
- optional `on_screen`: label shown over a photo scene (keep under 5 words).

## Self-review before rendering (Claude does this, every time)
- [ ] Every number in the narration and visuals appears in a source I actually opened this session.
- [ ] The hook would stop my thumb. The ending pays it off.
- [ ] Not a near-duplicate of anything in `data/published.json`.
- [ ] No policy risks from the list above.
- [ ] `python -m pipeline.cli validate <script>` prints PASS.
If any box fails, fix the script. If the topic can't be made specific and accurate, skip it.

## Script JSON
See `examples/sample_script.json`. Top-level fields: `thumbnail_text`, `thumbnail_emoji`, `id` (YYYY-MM-DD-pillar-slug, date from `plan`), `pillar`,
`title`, `description`, `tags`, `sources` (2+, "Publisher, title: URL"), `contains_synthetic_media` (true only for realistic AI-made scenes), `scenes`.
