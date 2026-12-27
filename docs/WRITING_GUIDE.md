# Script writing guide for Shorts (read before every script)

Channel: English, faceless, animated **Shorts** (vertical, under 60 seconds; the same file works as an Instagram Reel).
Pillars: `money`, `ai_tech`, `how_things_work`. Audience: curious adults in the US, UK, Canada, Australia. Tone: a clever friend showing you something. Never hype.
Read `docs/TRENDS.md` first; it says what is getting views right now and why.

## Pick an angle people stop for
1. **One named, real thing and one odd detail about it.** "How dams work" is a lesson; "Why Hoover Dam lost a third of its power" is a story. If the queue topic is generic, find its strange, specific case.
2. **It must be showable.** If you can't picture an object moving, cutting open, filling, breaking or being compared, change the angle. Money and AI topics need a physical stand-in (a pool of gold, a road of years).
3. **Someone would send it to a friend.** Finish the sentence "I bet you didn't know that...".

## Structure (100 to 140 words, 7 to 10 scenes)
| Beat | Time | Job |
|---|---|---|
| Hook | 0 to 5 s | The strange fact itself, under 20 words, in the first scene. The picture is already moving. No question openers, no "did you know" |
| Open the box | 5 to 10 s | "Cut it open and..." Promise the reason |
| Show how | 10 to 25 s | Two or three steps, one visible action each |
| The turn | about half way | "Now the weird part." The thing people get wrong |
| Stakes or scale | 35 to 48 s | Real numbers, shown as size |
| Payoff | last 5 s | One quotable line that answers the hook and leads back into it. Never "thanks for watching" |

- Change the picture every 3 to 6 seconds: one scene is one idea, 8 to 22 words.
- Short spoken sentences. Write numbers as `2,074` or `30`; avoid symbols such as $ and % in the narration (they are fine in on-screen text).
- Pick verbs that can be animated (drops, slams, cuts, stretches), because the animation is timed to the spoken words.

## Text that ships with each Short
- `title`: under 60 characters. Named thing plus odd detail. Start with Why, How or The when it fits. It must be true and paid off by the video. No hashtags or emoji.
- `hook`: up to 7 words shown on the first frame. Adds tension and doesn't repeat the title or the spoken line.
- `description`: 2 to 3 sentences. Put the phrase people would search in the first sentence, then what they will see. The question, sources and disclaimer are added automatically.
- `hashtags`: 3 to 5, without #: two about the exact subject, one or two about the niche, then `Shorts`. Look them up; only use ones that real videos on this subject use.
- `tags`: 5 to 8 search phrases, most specific first.
- `comment_prompt`: a question with a personal or either/or answer. Never "what do you think?".
- `cta`: up to 36 characters, shown as a button in the last seconds. Say what they get ("Follow for one hidden machine a day").
- `thumbnail_text`: 2 to 4 words, different from the title.

## Rules that never bend
- At least 2 specific numbers, names or dates, each from a source you opened this session. Prefer primary sources. `sources`: 2 or more, "Publisher, title: URL".
- Date-sensitive claims say when ("In November 2026"). No rumours as fact.
- Money: no personal advice, no promised returns, no stock picks. A "not financial advice" line is added automatically.
- No clickbait the video doesn't pay off, no fear or outrage bait, no real people's voices or likeness, no medical or legal advice.
- Don't reuse the look of the last few videos: YouTube stops paying channels whose videos are near copies of each other.

## Self-review before rendering
- [ ] Every number in the narration and on screen appears in a source I opened.
- [ ] With the sound off, the first 2 seconds still make me curious.
- [ ] Every scene shows the thing happening, not a symbol for it.
- [ ] The last line lands, and replaying from the top feels natural.
- [ ] Not a near-duplicate of anything in `data/published.json`.
- [ ] `python -m pipeline.cli validate <script>` prints PASS.

Full examples: `examples/hoover-dam.json` and `examples/insurance-float.json`, each with its stage file.
