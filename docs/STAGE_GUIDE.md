# 3D stage guide

Every Short has its own small 3D set in `stages/<id>.js`, written for that story. Read both examples in `examples/*.stage.js` before writing one. Helpers are in `studio/kit.js`.

```js
export default k => {
  const set = k.world({ bg: ['#top', '#bottom'], floor: '#58c08a' });   // a set; add props with set.add(...)
  const wheel = k.gear(1.5); set.add(wheel);
  const shots = [                                                        // exactly one per scene in the script
    { world: set, into: 'whip', sfx: [['turbine', 'boom']],
      cam: (t, p, at) => ({ p: [10 - p * 4, 6, 26], look: [0, 3, 0], fov: 36 }),
      update: (t, p, { at, o }) => { wheel.rotation.z = -t * 3; o.label('Turbine', [0, 1, 0], { from: at('turbine') }); } },
  ];
  shots.thumb = { shot: 0, t: 1.5 };                                     // frame used for the cover and thumbnail
  return shots;
};
```

- `t` = seconds into the shot, `p` = 0 to 1 through it, `at('word')` = the second that word is spoken (`at('word', 2)` for its second use; numbers without commas: `at('2074')`). **Time actions to words.**
- `into` (how the shot starts): `cut`, `glide` (same world: the camera flies on from the last shot), `whip`, `drop`, `punch`.
- `sfx`: `[second or word, sound]`: whoosh, boom, pop, tick, count, ding, riser, zap, down, splash. One or two per shot. Transitions add their own.
- `o.label(text, point, {from, until, dx, dy, color})`, `o.big(text, {from, until, y, size, color})`, `o.count(a, b, {from, len, prefix, suffix, label, color})`. At most one headline at a time.
- Props: `box cyl ball ring slab pipe curve gear arrow sign coin coinStack bill person house car bank phone card stream water`. Materials: `mat metal glow glass`. Build anything else from these; real detail (windows, bolts, layers) is what makes it look professional.

## Rules
1. **Pure function of time.** Several browsers render different parts at once, so set every moving value in `update` from `t`. No `Math.random()` (use `k.rand(i)`), no counters. A prop shared by several shots must be fully set in each of them.
2. **Portrait framing.** The view is narrow: at fov 36 the visible width is about 0.37 x the distance to the subject. Build sets about 8 to 20 units wide and tall rather than wide. Stack comparisons vertically.
3. **Keep clear**: the top 420 px of the first shot (hook text), and everything below y = 1240 (captions, then app buttons). Important action goes in the middle.
4. **The camera always moves**, slowly. Something in the set always moves too.
5. **Show, don't symbolise.** Cut it open, fill it, stretch it, race it, compare its size with a person. A floating icon next to a word is what this replaced.
6. **Vary the videos.** Don't copy an example's sets or colours. Use 2 to 4 different sets per Short and a palette the last three Shorts didn't use.
7. No brand logos, no real people.

## Check
`python -m pipeline.cli preview <script>` makes `out/<id>/preview/sheet.jpg` in about 30 seconds (`--at 3.2 7.5` for exact moments). Fix and repeat until every frame is clear at phone size, then `produce` (6 to 8 minutes).
Look for: subject cropped, captions over the action, text over text, washed-out white areas, empty frames, labels pointing at nothing.
