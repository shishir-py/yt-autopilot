// A mortgage as a cut-open house: seven rooms, one paid off after ten years. Tank of debt with two taps, 30 yearly bars, cash crates, a 1920s balloon loan.
export default k => {
  const { box, cyl, ball, ring, mat, metal, glow, glass, group, curve, pipe, stream, move, seg, out, ease, pop, rand, sign, slab, coin, lerp, THREE } = k;
  const CORAL = '#ff5d4d', GREEN = '#35c46a', CREAM = '#fff4de', WOOD = '#9a5f36', BRICK = '#c9583f', NAVY = '#1d2f5c';

  // ---------- the cut-open house: 7 rooms, each can be "paid" (full colour) or not (bare grey plaster) ----------
  const BARE = new THREE.Color('#8e99a8');
  const dollhouse = () => {
    const g = new THREE.Group(), rooms = [], W = 2.2, H = 2;
    const room = (x, y, wall, floor, items) => {
      const r = group(box(W - .12, H - .12, .1, wall, [0, H / 2, -1.6], undefined, .02), box(W - .12, .08, 1.7, floor, [0, .08, -.8], undefined, .02), ...items);
      r.position.set(x, y, 0); r.items = items; r.parts = []; r.traverse(o => { if (o.isMesh && o.material.color) { o.material = o.material.clone(); r.parts.push([o.material, o.material.color.clone(), o.material.emissiveIntensity || 0]); } });
      rooms.push(r); g.add(r);
    };
    const B = (...a) => box(...a);
    // bathroom first: it is the room ten years buys
    room(-W, H, '#7fd6e8', '#f7fbff', [B(1.15, .45, .7, '#ffffff', [-.3, .36, -1], undefined, .16), B(1, .1, .55, '#4fc3ee', [-.3, .56, -1], undefined, .05), cyl(.05, .75, metal(), [-.75, .85, -1.3]), ball(.13, '#ffd23f', [-.1, .7, -.95]), cyl(.2, .4, '#ffffff', [.7, .3, -.9]), B(.42, .5, .2, '#ffffff', [.7, .62, -1.25], undefined, .05), B(.6, .55, .06, glow('#e9fbff', .5), [.35, 1.35, -1.5])]);
    room(0, H, '#ffc6a8', WOOD, [B(1.5, .3, 1, '#ffffff', [0, .35, -.95], undefined, .1), B(1.5, .14, .75, '#3f7fe0', [0, .52, -.8], undefined, .06), B(.5, .16, .3, CREAM, [-.35, .56, -1.3], undefined, .07), B(.5, .16, .3, CREAM, [.35, .56, -1.3], undefined, .07), B(1.6, .8, .1, WOOD, [0, .6, -1.5])]);
    room(W, H, '#cde7a0', '#d9b07a', [B(.9, .3, 1, '#ffffff', [-.4, .35, -.95], undefined, .1), B(.9, .14, .7, '#ff8fb0', [-.4, .52, -.8], undefined, .06), B(.6, .9, .4, '#ffffff', [.65, .55, -1.25]), ball(.2, '#ff5d4d', [.6, .3, -.5]), B(.5, .5, .05, glow('#fff0b8', .5), [-.3, 1.4, -1.5])]);
    room(-W, 0, '#d8dde4', '#8f959e', [(() => { const c = k.car('#ff5d4d', [0, .1, -.8], .72); return c; })()]);
    room(0, 0, '#ffe08a', '#e8e2d4', [B(1.8, .65, .5, '#2fa39a', [0, .42, -1.25]), B(1.85, .08, .56, CREAM, [0, .78, -1.25]), B(.5, 1.35, .5, '#f4f7fa', [.75, .75, -1.2], undefined, .06), cyl(.17, .2, metal(), [-.4, .92, -1.2]), cyl(.42, .05, WOOD, [-.35, .55, -.45]), cyl(.05, .45, WOOD, [-.35, .3, -.45])]);
    room(W, 0, '#f3a07c', WOOD, [B(1.4, .35, .6, '#3b63c4', [-.1, .32, -1], undefined, .1), B(1.4, .5, .2, '#3b63c4', [-.1, .62, -1.3], undefined, .08), cyl(.04, 1.1, metal(), [.8, .65, -1.2]), cyl(.22, .28, glow('#ffe08a', .9), [.8, 1.25, -1.2], undefined, .13), B(.8, .5, .05, '#2b3550', [-.15, 1.4, -1.5])]);
    // attic
    const wall = slab([[-2.9, 0], [2.9, 0], [0, 1.75]], .1, '#e2c49a', [0, .06, -1.55]);
    room(0, 2 * H, '#e2c49a', WOOD, [wall, B(.7, .5, .5, '#b9783f', [-.5, .37, -.9]), B(.5, .4, .4, '#d09a5a', [.25, .32, -.8]), cyl(.28, .06, glow('#fff0b8', .7), [0, 1.05, -1.42], [Math.PI / 2, 0, 0])]);
    g.add(slab([[-3, 0], [3, 0], [0, 1.8]], .1, '#8e99a8', [0, 2 * H + .06, -1.66])); rooms[6].children[0].visible = false; rooms[6].children[1].scale.x = 2.6;
    // frame: slabs, outer walls, roof, chimney, brick base
    for (const y of [0, H, 2 * H]) g.add(box(3 * W + .3, .13, 1.85, CREAM, [0, y, -.8], undefined, .02));
    for (const x of [-1.5 * W - .05, -.5 * W, .5 * W, 1.5 * W + .05]) g.add(box(.13, 2 * H, 1.8, Math.abs(x) > 2 ? BRICK : CREAM, [x, H, -.8], undefined, .02));
    const a = Math.atan2(2.05, 3.75), L = Math.hypot(2.05, 3.75) + .25; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) g.add(box(L / 7 + .07, .16, 2.15, i % 2 ? '#a83c2e' : '#bb4836', [s * (3.75 * (i + .5) / 7), 2 * H + 2.1 * (1 - (i + .5) / 7) + .1, -.8], [0, 0, -s * a], .03));
    g.add(box(.55, 1.5, .55, BRICK, [2.1, 5.7, -1]), box(.7, .15, .7, CREAM, [2.1, 6.45, -1]), box(3 * W + .6, .3, 2.3, '#8d6a55', [0, -.2, -.8]));
    g.rooms = rooms; g.paid = (i, u) => { const r = rooms[i]; r.parts.forEach(([m, c, e]) => { m.color.copy(BARE).lerp(c, u); if (m.emissive) m.emissiveIntensity = e * u; }); r.items.forEach((q, j) => { const v = pop(k.clamp(u * 1.6 - j * .08)); q.visible = v > .01; q.scale.setScalar(Math.max(.01, v) * (q.base ??= q.scale.x)); }); };
    return g;
  };
  const tree = (x, z, s = 1, c = '#4fae5a') => { const g = group(cyl(.14, 1, WOOD, [0, .5, 0]), ball(.75, c, [0, 1.5, 0]), ball(.5, c, [.5, 1.2, .2]), ball(.5, c, [-.45, 1.25, .1])); g.position.set(x, 0, z); g.scale.setScalar(s); return g; };

  // ---------- set 1: sunny street ----------
  const street = k.world({ bg: ['#3fa4ea', '#cfeeff'], floor: '#77c35d', size: 17, key: '#fff3d0', keyPos: [6, 12, 14] });
  const home = dollhouse(); street.add(home, tree(-5, -3, 1.5), tree(5.1, -3.5, 1.8, '#5fbd5a'), tree(-3.6, -5, 1.6, '#3f9a55'));
  const clouds = [0, 1, 2].map(i => { const c = group(ball(.7, '#ffffff', [0, 0, 0]), ball(.5, '#ffffff', [.75, -.1, 0]), ball(.45, '#ffffff', [-.7, -.12, 0])); street.add(c); return c; });
  const front = group(box(6.75, 4, .14, '#f7dcae', [0, 2, 0], undefined, .02), box(1, 1.7, .16, '#2b6b9e', [0, .9, .05]), ball(.07, metal('#ffd15c'), [.33, .9, .2])); for (const [x, y] of [[-2.2, 1.1], [2.2, 1.1], [-2.2, 3], [0, 3], [2.2, 3]]) front.add(box(1.15, 1.05, .16, '#ffffff', [x, y, .03]), box(.95, .85, .18, glow('#bfe6ff', .35), [x, y, .04]), box(.05, .85, .2, '#ffffff', [x, y, .05]));
  front.add(slab([[-3.4, 0], [3.4, 0], [0, 1.85]], .14, '#f7dcae', [0, 4, .07])); street.add(front);
  const setHome = (t, list) => { for (let i = 0; i < 7; i++) home.paid(i, list[i] || 0); clouds.forEach((c, i) => c.position.set(-5 + i * 4.4 + t * .25, 7.4 + (i % 2) * 1.4, -7)); };

  // ---------- set 2: the loan lands ----------
  const snow = k.world({ bg: ['#5a7fb8', '#dbe8f6'], floor: '#f4f8fd', size: 16, key: '#fff0dd', keyPos: [7, 12, 12] });
  const crate = (c, h = 1) => { const m = mat(c), g = group(box(2, h * .92, 1.5, m, [0, h * .46, 0], undefined, .04)); for (const x of [-.55, .55]) g.add(box(.2, h * .94, 1.54, CREAM, [x, h * .47, 0], undefined, .02)); return g; };
  const loan = group(...[0, 1, 2, 3].map(i => { const c = crate(CORAL, 1.15); c.scale.set(2, 1, 1.7); c.position.y = i * 1.15; return c; }), sign('$400,000', { w: 3.6, h: 1.2, size: .95, color: '#fff', pos: [0, 2.35, 1.42] }), box(3.8, 1.3, .1, NAVY, [0, 2.35, 1.34])), you = k.person('#2f7de0', [-2.6, 0, 2], .85);
  const flakes = [...Array(60)].map((_, i) => { const f = ball(.05 + rand(i) * .05, '#ffffff'); f.castShadow = false; snow.add(f); return f; }); const fir = (x, z, s) => { const g = group(cyl(.15, .6, WOOD, [0, .3, 0]), ...[0, 1, 2].map(i => cyl(1 - i * .28, 1.1, '#2f7a55', [0, 1 + i * .75, 0], undefined, .05))); g.position.set(x, 0, z); g.scale.setScalar(s); return g; };
  snow.add(loan, you, fir(-4, -4, 1.7), fir(3.9, -4.5, 2), fir(-1, -6, 1.5));

  // ---------- set 3: one payment, split ----------
  const split = k.world({ bg: ['#f7b733', '#fde9bd'], floor: '#eab25a', size: 16, key: '#fff6e2' });
  const bk = k.bank('#ffffff', [0, 3.6, -4], .95), plinth = box(5.4, 3.6, 3, NAVY, [0, 1.8, -4], undefined, .1), hs = k.house(CREAM, '#e0503c', [2.05, 0, 1.2], .9);
  const pay = [...Array(27)].map(() => { const c = coin(.62); split.add(c); return c; }); split.add(bk, plinth, hs, sign('BANK', { w: 2.4, h: .5, size: .95, color: NAVY, pos: [0, 6, -2.86] }), cyl(1, .16, NAVY, [-1.7, .08, 1.2]));

  // ---------- set 4: the tank of debt ----------
  const plant = k.world({ bg: ['#19506e', '#0f2436'], floor: '#1d5a74', size: 16, key: '#ffeed0' });
  const TY = 4.3, TH = 4, debt = k.water(3.6, 2.2, [-1.8, TY, 1.1], CORAL, .92), steel = metal('#c7d2dc');
  const mini = dollhouse(); mini.scale.setScalar(.4); mini.position.set(1.95, .15, 1);
  const vault = group(box(2.2, 1.5, 1.6, NAVY, [0, .75, 0]), box(2, 1.3, .1, metal('#8fa3c7'), [0, .72, .82]), k.mesh(new THREE.TorusGeometry(.4, .07, 12, 32), metal('#ffd15c'), [0, .75, .95]), box(.9, .07, .07, metal('#ffd15c'), [0, .75, .95]), box(.07, .9, .07, metal('#ffd15c'), [0, .75, .95]), sign('BANK', { w: 1, h: .28, size: .95, color: '#fff', pos: [0, 1.32, .88] })); vault.position.set(-1.95, 0, .8);
  plant.add(box(4, .2, 2.6, steel, [0, TY - .1, 0]), box(3.9, TH + .3, .1, glass('#dff4ff', .25), [0, TY + TH / 2, 1.15]), box(.12, TH + .3, 2.4, steel, [-1.9, TY + TH / 2, 0]), box(.12, TH + .3, 2.4, steel, [1.9, TY + TH / 2, 0]), box(3.9, TH + .3, .1, '#2a6b8a', [0, TY + TH / 2, -1.15]), debt, mini, vault, box(4.6, .25, 1.6, '#12384c', [0, -.05, .8]));
  for (const x of [-1.7, 1.7]) plant.add(cyl(.12, TY, steel, [x * .55, TY / 2, -1]));
  for (let i = 0; i < 5; i++) plant.add(box(.5, .05, .05, '#ffffff', [-1.6, TY + .4 + i * .85, 1.22]));
  const tapL = curve([[-1.2, TY - .1, .4], [-1.2, TY - .7, .4], [-1.95, TY - 1, .6], [-1.95, TY - 1.5, .8]]), tapR = curve([[1.2, TY - .1, .4], [1.2, TY - .7, .4], [1.95, TY - .85, .7], [1.95, TY - 1.05, .8]]);
  const jet = (x, top, bot, c) => { const j = cyl(.34, 1, mat(c, { roughness: .2, emissive: c, emissiveIntensity: .35 })); j.set = (w, t) => { j.visible = w > .02; j.scale.set(w + Math.sin(t * 21) * .02, top - bot, w); j.position.set(x, (top + bot) / 2, .8); }; plant.add(j); return j; };
  const jl = jet(-1.95, TY - 1.45, 1.5, CORAL), jr = jet(1.95, TY - 1, 2.6, GREEN); plant.add(pipe(tapL, .4, steel), pipe(tapR, .4, steel));
  const drops = stream(curve([[-1.95, 2.9, .9], [-1.95, 1.7, .9]]), 26, .1, glow('#ff9a8a', .8), .3); plant.add(drops);
  const setTank = (t, paid) => { debt.level(TH * (1 - paid), t, .12); jl.set(1 * (1 - paid * .85), t); jr.set(.28 + paid * .8, t); drops.flow(t, .9); const order = [0, 4, 1, 3, 5, 2, 6]; order.forEach((r, i) => mini.paid(r, k.clamp(paid * 8 - i))); };

  // ---------- set 5: 30 years of payments, stacked ----------
  const years = k.world({ bg: ['#5b2a86', '#1a1036'], size: 16 });
  const R = .0721 / 12, share = m => 1 - Math.pow(1 + R, -(360 - m + 1)); // interest share of payment number m
  const rows = [...Array(30)].map((_, i) => { const s = share(i * 12 + 6), y = .15 + i * .212, a = box(1, .175, .9, CORAL, [0, y, 0], undefined, .03), b = box(1, .175, .9, GREEN, [0, y, 0], undefined, .03); a.s = s; years.add(a, b); return [a, b]; });
  const mark = group(box(6.6, .06, 1.2, glow('#ffe08a', 1.6), [0, 0, 0], undefined, .02)); years.add(mark, box(6.4, .16, 1.6, '#3b2266', [0, -.05, 0]));

  // ---------- set 6: borrowed against paid ----------
  const pile = k.world({ bg: ['#0f8f7c', '#d6f2d0'], floor: '#3fae8f', size: 17, key: '#fff4d8' });
  const L = [...Array(4)].map((_, i) => { const c = crate('#2f9e58', .66); pile.add(c); return c; }), P = [...Array(10)].map((_, i) => { const c = crate(i < 4 ? '#2f9e58' : CORAL, i === 9 ? .515 : .66); pile.add(c); return c; });
  pile.add(box(2.4, .2, 1.9, WOOD, [-1.6, .1, 0]), box(2.4, .2, 1.9, WOOD, [1.6, .1, 0]), k.person('#f2c14e', [-3, 0, 1.6], .7));

  // ---------- set 7: 1920s ----------
  const old = k.world({ bg: ['#8a7355', '#e0cda4'], floor: '#a68c62', size: 16, key: '#ffeac0' });
  const oh = k.house('#e9d9b6', '#6b4a34', [0, 0, 0], 1.45), couple = [k.person('#6b5a46', [-2.1, 0, 1.6], .85), k.person('#8c4a3c', [2.1, 0, 1.7], .8)];
  const weight = group(slab([[-1.7, 0], [1.7, 0], [1.15, 1.9], [-1.15, 1.9]], 1.6, metal('#3a3f4a', { roughness: .5, metalness: .5 }), [0, 0, .8]), ring(.4, .13, metal('#3a3f4a'), [0, 2.2, 0]), sign('WHOLE LOAN', { w: 2.3, h: .8, size: .95, color: '#fff', pos: [0, .85, .84] }));
  const cal = [...Array(5)].map((_, i) => { const g = group(box(1.05, 1.2, .12, CREAM, [0, 0, 0], undefined, .03), box(1.05, .3, .14, '#b5402f', [0, .45, .01], undefined, .02), sign(String(i + 1), { w: .8, h: .75, size: .95, color: '#3a2a1c', pos: [0, -.12, .08] })); old.add(g); return g; });
  const dust = [...Array(26)].map((_, i) => { const d = ball(.16 + rand(i) * .2, '#d9c49a'); old.add(d); return d; }); old.add(oh, weight, ...couple, tree(-4.6, -4, 1.6, '#8b8a4e'), tree(4.6, -4.5, 1.9, '#7d7f49'));

  const shots = [
    { world: street, sfx: [[.15, 'whoosh'], ['room', 'ding']],
      cam: (t, p) => ({ p: [6 - p * 4.5, 5.4, 25 - p * 3.4], look: [0, 3.9, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const u = ease(seg(t, .1, 1.1)); front.visible = u < 1; front.position.set(u * 9, u * 1.2, .2 + u * 3); front.rotation.set(0, u * 1.2, u * .25); setHome(t, [seg(t, at('one') - .25, .6)]); o.label('Paid off: 14%', [-2.2, 3.1, .1], { from: at('one'), dx: 60, dy: -330, color: '#8ff0b0' }); } },
    { world: snow, into: 'whip', sfx: [['loan', 'boom'], ['7.21', 'count']],
      cam: (t, p) => ({ p: [-4 + p * 6, 5.2, 19 - p * 1], look: [0, 2.8, 0], fov: 38, shake: 0 }),
      update: (t, p, { at, o }) => { const u = seg(t, .25, .55); loan.position.set(0, 11 * (1 - u * u), 0); const sq = Math.max(0, Math.sin(Math.PI * seg(t, .8, .3))) * .1; loan.scale.set(1 + sq, 1 - sq, 1 + sq); you.position.y = Math.max(0, Math.sin(Math.PI * seg(t, .8, .4))) * .8; you.position.x = -3 + p * .5; flakes.forEach((f, i) => f.position.set((rand(i) - .5) * 11 + Math.sin(t + i) * .3, 10 - ((rand(i + 5) * 10 + t * (1 + rand(i + 2))) % 10), rand(i + 8) * 8 - 3));
        o.count(0, 7.21, { from: at('7.21') - .1, len: 1.1, decimals: 2, suffix: '%', y: 300, label: 'a year, for 30 years' }); } },
    { world: split, into: 'whip', sfx: [['payment', 'count'], ['interest', 'whoosh'], ['315', 'ding']],
      cam: (t, p) => ({ p: [4 - p * 5, 6.2, 23.5 - p * 1], look: [0, 3.2, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const a = at('2403') - .1, b = at('315') - .2; pay.forEach((c, i) => { const h = .2 + i * .145, d = seg(t, .1 + i * .035, .35), base = [-1.7 + (rand(i) - .5) * .08, h + (1 - out(d)) * 6, 1.2]; c.visible = d > 0; c.scale.setScalar(1); c.rotation.set(0, 0, 0);
          if (i >= 3) { const u = ease(seg(t, a + (26 - i) * .045, .75)); c.position.set(lerp(base[0], (rand(i) - .5) * 1.6, u), lerp(base[1], 4.6, u) + Math.sin(Math.PI * u) * 2.6, lerp(base[2], -3.4, u)); c.rotation.x = u * 6; c.scale.setScalar(1 - u * .45); if (u >= 1) c.visible = false; }
          else { const u = ease(seg(t, b + (2 - i) * .16, .6)); c.position.set(lerp(base[0], 1.35 + i * .65, u), lerp(base[1], .12 , u) + Math.sin(Math.PI * u) * 2.2, lerp(base[2], 2.9, u)); c.rotation.x = u * Math.PI * 2; } });
        const hp = 1 + .12 * Math.sin(Math.PI * seg(t, b + .7, .4)); hs.scale.setScalar(.9 * hp); const bp = 1 + .05 * Math.sin(Math.PI * seg(t, a + .8, 1.2) * 4); bk.scale.setScalar(.95 * bp);
        if (t < a) o.count(0, 2718, { from: .5, len: 1, prefix: '$', y: 285, size: 190, color: '#fff', label: 'payment no. 1' }); else o.label('Interest $2,403', [0, 6.6, -2.8], { from: a + .1, dx: 0, dy: -170, color: '#ff9a8a', size: 56 }); o.label('House $315', [2, 1.6, 2], { from: b + .2, dx: 30, dy: -260, color: '#8ff0b0', size: 56 }); } },
    { world: plant, into: 'whip', sfx: [['weird', 'zap'], ['renting', 'splash']],
      cam: (t, p) => ({ p: [-5 + p * 4, 6, 23.5 - p * 1.6], look: [0, 3.6, 0], fov: 38 }),
      update: (t, p, { at, o }) => { setTank(t, .015); o.label('What you still owe', [0, 7.6, 1.2], { from: at('trick') - .2, dx: 0, dy: -130, color: '#ffb3a8' }); o.label('Rent on the money', [-1.95, 2.4, 1.1], { from: at('renting') - .1, dx: 200, dy: -190, color: '#fff' }); } },
    { world: plant, into: 'glide', sfx: [['shrinks', 'down'], ['house', 'ding']],
      cam: (t, p) => ({ p: [2 + p * 2, 5.6, 22.5 - p * 1.2], look: [0, 3.5, 0], fov: 38 }),
      update: (t, p) => { setTank(t + 7.4, .015 + .8 * ease(seg(t, .5, 4.2))); } },
    { world: years, into: 'whip', sfx: [[.1, 'count'], ['half', 'boom']],
      cam: (t, p) => ({ p: [3.4 - p * 3, 5 + p * .8, 21.5 - p * .7], look: [0, 3.1, 0], fov: 38 }),
      update: (t, p, { at, o }) => { rows.forEach(([a, b], i) => { const u = out(seg(t, i * .055, .35)), w = 6 * u; a.visible = b.visible = u > .02; const r = a.s * w, g = (1 - a.s) * w; a.scale.x = Math.max(.01, r); a.position.x = -3 + r / 2; b.scale.x = Math.max(.01, g); b.position.x = -3 + r + g / 2; }); const m = at('twenty') + .1; mark.visible = t > m; mark.position.y = .15 + 20 * .212 - .01; mark.scale.x = Math.max(.01, out(seg(t, m, .3)));
        o.label('Interest', [-2, 2, .5], { from: .5, dx: 130, dy: -10, color: '#ffb3a8' }); o.label('House', [2.4, 5.5, .5], { from: 1.4, dx: -130, dy: 10, color: '#8ff0b0' }); o.big('20.5 YEARS', { from: m, y: 255, size: 190, color: '#ffe08a' }); } },
    { world: pile, into: 'whip', sfx: [['paid', 'count'], ['borrow', 'boom']],
      cam: (t, p) => ({ p: [-4 + p * 5, 6, 23.5 - p * 1], look: [0, 3.5, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const s = at('paid') - .3, b = at('borrow') - .3; P.forEach((c, i) => { const u = seg(t, s + i * .17, .35); c.visible = u > 0; c.position.set(1.6, .2 + i * .66 + (1 - out(u)) * 5, 0); }); L.forEach((c, i) => { const u = seg(t, b + i * .12, .35); c.visible = u > 0; c.position.set(-1.6, .2 + i * .66 + (1 - out(u)) * 5, 0); });
        o.count(0, 978000, { from: s, len: 1.9, prefix: '$', y: 250, size: 170, color: '#fff' }); o.label('Borrowed $400,000', [-1.6, 2.9, .8], { from: b + .4, dx: 0, dy: -150, color: '#8ff0b0', size: 46 }); } },
    { world: old, into: 'drop', sfx: [['five', 'tick'], ['whole', 'down'], ['landed', 'boom']],
      cam: (t, p, at) => ({ p: [4 - p * 4, 5, 21.5 - p * 1.5], look: [0, 2.8, 0], fov: 38, shake: .22 * (1 - seg(t, at('landed') + .1, .6)) * (t > at('landed') + .1 ? 1 : 0) }),
      update: (t, p, { at, o }) => { const f = at('landed') - .25, u = seg(t, f, .35), hit = seg(t, f + .22, .2), y0 = 5.6 + Math.sin(t * 2) * .08; const low = 1.25; weight.position.set(0, lerp(y0 + (1 - out(seg(t, at('whole') - .4, .5))) * 5, low, u * u), .2); weight.rotation.z = Math.sin(t * 2.2) * .05 * (1 - u) + hit * .06; oh.scale.set(1.45 * (1 + hit * .22), 1.45 * (1 - hit * .62), 1.45 * (1 + hit * .15)); couple.forEach((c, i) => { const s = i ? 1 : -1, j = out(hit); c.position.set(s * (2.1 + j * .7), Math.sin(Math.PI * seg(t, f + .3, .5)) * 1.2, 1.7); c.rotation.z = -s * j * .3; });
        const c0 = at('ran') - .1; cal.forEach((g, i) => { const v = pop(seg(t, c0 + i * .2, .25)) * (1 - seg(t, at('whole') - .45, .25)); g.visible = v > .02; g.scale.setScalar(Math.max(.01, v)); g.position.set(-2.5 + i * 1.25, 5.2 + Math.sin(t * 3 + i) * .06, .5); });
        dust.forEach((d, i) => { const v = seg(t, f + .3, 1.3), a = rand(i) * 6.28; d.visible = v > 0 && v < 1; d.position.set(Math.cos(a) * (1.5 + out(v) * 3), .3 + rand(i + 4) * 1.6 * out(v), 1.2 + Math.sin(a) * (1 + out(v) * 1.5)); d.scale.setScalar(Math.max(.01, 1 - v)); });
        o.big('BEFORE THE 1930s', { from: at('before') - .1, until: at('whole') - .3, y: 270, size: 150, color: '#ffe9b8' }); } },
    { world: street, into: 'whip', sfx: [['room', 'ding'], ['buy', 'count']],
      cam: (t, p) => ({ p: [-2 + p * 4, 5, 23 - p * 1.2], look: [0, 3.5, 0], fov: 38 }),
      update: (t, p, { at }) => { front.visible = false; const s = at('buy') - .2, order = { 3: 0, 4: 1, 5: 2, 1: 3, 2: 4, 6: 5 }; setHome(t + 4, [1, ...[1, 2, 3, 4, 5, 6].map(i => seg(t, s + order[i] * .27, .4))]); } },
  ];
  shots.thumb = { shot: 0, t: 3.9 };
  return shots;
};
