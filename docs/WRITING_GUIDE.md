# Script writing guide (read before every script)

Channel: English, faceless, educational. Pillars: `money`, `ai_tech`, `how_things_work`.
Audience: curious adults in the US, UK, Canada and Australia. Tone: calm, clear, a little witty, never hype.

## Why this matters
YouTube's July 2026 Partner Program rules demonetize "inauthentic" content: repetitive, template-made AI videos.
Every script must be something only this video could say.

## Must-haves
1. **A specific angle**, stated as a question or puzzle in the first 15 seconds (the hook). No "In this video we will...".
2. **Specific facts**: at least 6 concrete numbers, names or dates, each traceable to a source in `sources`.
   Research with WebSearch/WebFetch; prefer primary sources (central banks, government statistics, company filings, peer-reviewed research, official docs).
   If two good sources disagree, say so in the narration (as the example does with CMSPI vs Nilson).
3. **Length**: 1,300 to 1,900 words of narration (8 to 12 minutes at ~155 wpm). 14 to 22 scenes, each 50 to 140 words.
4. **Visual variety**: ~50-60% `stock`, 2-4 `chart` scenes (always for money), the rest `text` cards. Never 3 text cards in a row.
   Stock `query` = 2-5 concrete, filmable words ("gas station price sign", not "economic pressure"). Always give `fallback_text`.
5. **Chapters**: put `"chapter": "..."` on 4-6 scenes, the first on scene 0.
6. **Money pillar**: say "This video is for education only and is not financial advice." in the closing scene. No personal advice ("you should buy X"), no promises of returns, no specific stock picks.
7. **AI/tech pillar**: date-sensitive claims must say when ("as of December 2026"). No rumours as fact.
8. **No** fake urgency, clickbait that the video doesn't pay off, emotional manipulation, real people's voices or likeness, or medical/legal advice.
9. **Thumbnail text**: 2 to 4 punchy words that don't repeat the title. **Title**: under 70 characters ideally, curiosity plus clarity.
10. Write for the ear: short sentences, numbers written the way they're spoken ("1.29 trillion dollars", "37 percent"). Avoid symbols in narration ($, %, &) because the voice reads them oddly.

## Self-review before rendering (Claude does this, every time)
- [ ] Every number in the narration appears in a source I actually opened this session.
- [ ] The hook would make me keep watching. The ending pays off the hook.
- [ ] Not a near-duplicate of anything in `data/published.json` (topic or angle).
- [ ] No policy risks from the list above.
- [ ] `python -m pipeline.cli validate <script>` prints PASS.
If any box fails, fix the script. If the topic can't be made specific and accurate, skip it and pick the next one in the queue.

## Script JSON
See `examples/2026-12-15-money-credit-cards-pay-in-full.json`. Fields:
`id` (YYYY-MM-DD-pillar-slug), `pillar`, `publish_at` (from `next-slot`), `title`, `thumbnail_text`, `description` (2-3 sentences; sources, chapters and disclaimer are added automatically), `tags`, `sources` (3+, "Publisher, title: URL"), `contains_synthetic_media` (true only for realistic AI-made scenes), `scenes[]`:
- `narration` (required), `visual`: `{"type":"stock","query":..,"fallback_text":..}` | `{"type":"chart","kind":"bar|line","title":..,"labels":[..],"values":[..],"fmt":"{}%","highlight":label,"source":..}` | `{"type":"text","text":..,"sub":..}`
- optional `on_screen` (short label over stock footage), optional `chapter`.
