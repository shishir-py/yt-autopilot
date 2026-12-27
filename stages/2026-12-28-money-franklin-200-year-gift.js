// Franklin's 200-year gift: two locked chests in a brick town, a lending yard, a staircase of centuries, a sliced gold bar.
export default k => {
  const { box, cyl, ball, ring, mat, metal, glow, glass, group, curve, stream, move, seg, out, ease, pop, rand, sign, slab, THREE } = k;
  const GOLD = metal('#ffbe2e', { roughness: .35, metalness: .4, emissive: '#7a4300', emissiveIntensity: .35 });

  // ---------- shared props ----------
  const brick = (w, h, d, color, pos, { rows = 3, cols = 3, roof = '#3d4654', gable = true } = {}) => {
    const g = group(box(w, h, d, color, [0, h / 2, 0], undefined, .03), box(w + .2, .18, d + .2, '#f4ead6', [0, h, 0], undefined, .03), box(w + .1, .3, d + .1, '#a89a86', [0, .15, 0], undefined, .03));
    if (gable) g.add(slab([[-w / 2 - .15, 0], [w / 2 + .15, 0], [0, w * .38]], d + .2, roof, [0, h + .08, d / 2 + .1]));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = (c - (cols - 1) / 2) * w / cols * .92, y = h * (.24 + r * .66 / rows + .02);
      if (r === 0 && c === cols >> 1) { g.add(box(w / cols * .5, h * .27, .1, '#24443c', [x, h * .15, d / 2 + .03])); continue; }
      g.add(box(w / cols * .55, h / rows * .52, .08, '#f4ead6', [x, y, d / 2 + .02]), box(w / cols * .42, h / rows * .42, .08, glow('#ffc766', rand(r * 7 + c + w) > .35 ? .75 : .12), [x, y, d / 2 + .05]), box(w / cols * .03, h / rows * .42, .1, '#f4ead6', [x, y, d / 2 + .07]));
    }
    g.position.set(...pos); return g;
  };
  const clockTower = (pos, s = 1) => {
    const hands = [box(.12, .95, .06, '#1b2230', [0, .38, 0]), box(.16, .62, .06, '#1b2230', [0, .24, 0])].map(h => group(h));
    const face = group(cyl(1.25, .16, '#f4ead6', [0, 0, 0], [Math.PI / 2, 0, 0]), ring(1.27, .1, GOLD, [0, 0, .08]));
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; face.add(box(.08, i % 3 ? .16 : .28, .05, '#1b2230', [Math.sin(a) * 1.02, Math.cos(a) * 1.02, .1], [0, 0, -a])); }
    hands.forEach((h, i) => { h.position.z = .14 + i * .04; face.add(h); }); face.position.set(0, 7.2, 1.62);
    const g = group(brick(3.4, 5.4, 3.2, '#a8432f', [0, 0, 0], { rows: 2, cols: 2, gable: false }), box(3.1, 3.4, 3, '#f4ead6', [0, 7.1, 0]), box(3.5, .25, 3.4, '#fff8e8', [0, 8.9, 0]),
      cyl(1.15, 1.6, '#f4ead6', [0, 9.8, 0]), cyl(1.25, 1.1, '#3f7f72', [0, 11.1, 0], undefined, .15), cyl(.06, 1.8, GOLD, [0, 12.4, 0]), ball(.18, GOLD, [0, 13.1, 0]), face);
    g.position.set(...pos); g.scale.setScalar(s); g.tick = a => { hands[0].rotation.z = -a; hands[1].rotation.z = -a / 12; }; return g;
  };
  const lidShape = [...Array(17)].map((_, i) => [Math.cos(i * Math.PI / 16) * 1.05, Math.sin(i * Math.PI / 16) * .85]);
  const chest = (name, wood, pos) => {
    const band = metal('#4b4f57', { roughness: .4 }), b = group(box(3, 1.7, 2.1, wood, [0, .85, 0]));
    for (let i = 0; i < 4; i++) b.add(box(3.02, .03, 2.13, '#3c2415', [0, .38 + i * .37, 0], undefined, .01));
    for (const x of [-1.2, 1.2]) { b.add(box(.26, 1.76, 2.18, band, [x, .86, 0], undefined, .03)); for (let i = 0; i < 4; i++) b.add(ball(.05, GOLD, [x, .25 + i * .42, 1.1])); }
    b.add(sign(name, { w: 1.9, h: .5, size: .85, color: '#2a1608', bg: '#e9c46a', pos: [0, .42, 1.09] }));
    const inside = group(box(2.8, .1, 1.9, GOLD, [0, 1.62, 0])); for (let i = 0; i < 26; i++) { const c = cyl(.3, .07, GOLD, [(rand(i) - .5) * 2.3, 1.72 + rand(i + 4) * .28, (rand(i + 9) - .5) * 1.5], [rand(i + 2) * .8 - .4, 0, rand(i + 3) * .8 - .4]); inside.add(c); }
    const l = slab(lidShape, 3, wood, [1.5, 0, 0]); l.rotation.y = Math.PI / 2;
    const lid = group(l); l.position.set(1.5, 0, 1.05); l.geometry.computeBoundingBox(); l.position.x = -1.5 - l.geometry.boundingBox.min.z * 1 + (l.geometry.boundingBox.min.z < -1 ? -3 : 0) + 0;
    for (const x of [-1.2, 1.2]) { const s = slab(lidShape.map(([a, c]) => [a * 1.04, c * 1.05]), .26, band); s.rotation.y = Math.PI / 2; s.position.set(x - .13, 0, 1.05); lid.add(s); }
    lid.position.set(0, 1.7, -1.05);
    const shackle = ring(.24, .07, metal('#d5dae2'), [0, .3, 0]), lock = group(box(.72, .66, .26, GOLD, [0, -.05, 0], undefined, .1), shackle, cyl(.1, .3, '#2a1608', [0, 0, 0], [Math.PI / 2, 0, 0]), box(.07, .22, .3, '#2a1608', [0, -.13, 0]));
    lock.position.set(0, 1.45, 1.25);
    const g = group(b, inside, lid, lock); g.position.set(...pos);
    g.open = x => { lid.rotation.x = -1.9 * x; inside.visible = x > .02; lock.visible = x < .05; }; g.lock = lock; g.open(0); return g;
  };
  const drizzle = (n, m = GOLD) => { const c = curve([[0, 1.8, 0], [.3, 4.4, .5], [1.2, 5.2, 1.6], [2, 3.6, 3], [2.4, -.5, 4]]); return stream(c, n, .15, m, .35); };

  // ---------- set 1: the square, dusk ----------
  const sq = k.world({ bg: ['#1f6f78', '#f0b27a'], floor: '#8d7b68', size: 18, key: '#ffe0b0', keyPos: [9, 13, 14] });
  const tower = clockTower([0, 0, -6.5]);
  sq.add(tower, brick(3.6, 5, 3, '#b9553a', [-4.4, 0, -6.6]), brick(3.6, 4.4, 3, '#96402f', [4.4, 0, -6.6]), brick(3.4, 6.2, 3, '#7f3a34', [-8.2, 0, -7.4]), brick(3.4, 5.6, 3, '#b9553a', [8.2, 0, -7.4]));
  for (let i = 0; i < 70; i++) sq.add(cyl(.42, .05, ['#9c8a75', '#83715f', '#aa9883'][i % 3], [(rand(i) - .5) * 15, .02, -3 + rand(i + 40) * 11]));
  for (const s of [-1, 1]) sq.add(cyl(.07, 4.2, '#1d2329', [s * 4.6, 2.1, -1.4]), box(.5, .7, .5, glow('#ffcf70', 1.6), [s * 4.6, 4.4, -1.4]), cyl(.42, .3, '#1d2329', [s * 4.6, 4.9, -1.4], undefined, .05));
  const L = chest('BOSTON', '#8a4b22', [-1.85, .5, .6]), R = chest('PHILADELPHIA', '#6e3a1c', [1.85, .5, .6]);
  sq.add(L, R, box(3.4, .5, 2.6, '#cfc3ae', [-1.85, .25, .6]), box(3.4, .5, 2.6, '#cfc3ae', [1.85, .25, .6]));
  const shine = [L, R].map(c => { const s = stream(curve([[c.position.x, 2, .6], [c.position.x, 4, .9], [c.position.x * 1.1, 6.2, 1.2]]), 26, .13, GOLD, .7); sq.add(s); return s; });
  const pileL = k.coinStack(18, .8, [-1.85, 2.2, .6]), pileR = k.coinStack(8, .8, [1.85, 2.2, .6]); sq.add(pileL, pileR);
  const quill = group(box(.05, 2.4, .05, '#f4ead6', [0, 1.2, 0]), slab([[0, .7], [.32, 1.2], [.3, 2.3], [0, 2.7], [-.2, 2], [-.2, 1.1]], .03, '#fff', [0, 0, 0]));
  sq.add(quill);
  const setSq = (t, { open = 0, year = t, beam = 0, piles = 0, q = 0 } = {}) => {
    L.open(open); R.open(open); tower.tick(year); shine.forEach((s, i) => { s.visible = beam > 0; s.flow(t + i * .4, .3, 0, beam); });
    pileL.visible = pileR.visible = piles > 0; pileL.grow(piles); pileR.grow(piles); quill.visible = q > 0;
    [L, R].forEach((c, i) => { c.lock.rotation.z = Math.sin(t * 5 + i) * .12; });
  };

  // ---------- set 2: the lending yard, a loop from the chest to three workshops and back ----------
  const yard = k.world({ bg: ['#274b3f', '#d9a65c'], floor: '#4f7a52', size: 16, key: '#fff0cc' });
  const hub = chest('LOANS', '#8a4b22', [0, .3, 3.2]); hub.open(1); yard.add(hub, box(3.6, .3, 2.6, '#cfc3ae', [0, .15, 3.2]));
  const shops = [['BLACKSMITH', '#7f3a34', -3.1, -1.2], ['BAKER', '#c98a4b', 0, -4.6], ['CARPENTER', '#4c6f8f', 3.1, -1.2]].map(([n, c, x, z], i) => {
    const s = brick(2.7, 2.6, 2.2, c, [x, 0, z], { rows: 2, cols: 2 }); s.add(box(2.4, .55, .12, '#2a1608', [0, 1.62, 1.3]), sign(n, { w: 2.2, h: .45, size: .8, color: '#ffd98a', pos: [0, 1.62, 1.38] }));
    const p = k.person(['#e4573d', '#f4ead6', '#3fa66a'][i], [x + (i === 1 ? .9 : 0), 0, z + 1.9], .75); yard.add(s, p); s.p = p; s.x = x; s.z = z; return s;
  });
  const go = shops.map(s => { const c = stream(curve([[0, 2.2, 3.2], [s.x * .35, 4.6, 1.6 + s.z * .3], [s.x, 1.7, s.z + 1.9]]), 10, .17, GOLD, .08); yard.add(c); return c; });
  const back = shops.map(s => { const c = stream(curve([[s.x, 1.7, s.z + 1.9], [s.x * 1.35 + (s.x ? 0 : 1.6), 3, 2.4], [0, 2.2, 3.2]]), 14, .21, metal('#6cf0a0', { emissive: '#0f8a45', emissiveIntensity: .7, metalness: .3 }), .08); yard.add(c); return c; });

  // ---------- set 3: a staircase of a century, true to scale at 5% a year ----------
  const steps = k.world({ bg: ['#7a2f3d', '#1c0f22'], floor: '#4a2233', size: 18, key: '#ffe2b0' });
  const H = [0, 20, 40, 60, 80, 100].map(y => 1.05 ** y * 7.4 / 131.5);
  const cols = H.map((h, i) => { const c = group(); const n = Math.max(1, Math.round(h / .22)); for (let j = 0; j < n; j++) c.add(cyl(.62, h / n * .9, j % 2 ? GOLD : metal('#ffd566', { roughness: .4, metalness: .35, emissive: '#7a4300', emissiveIntensity: .25 }), [(rand(j + i) - .5) * .06, (j + .5) * h / n, 0]));
    c.position.set(-3.6 + i * 1.44, .3, 0); steps.add(c, box(1.36, .3, 1.7, i % 2 ? '#f4ead6' : '#e2d3b8', [-3.6 + i * 1.44, .15, 0]), sign(String(1790 + i * 20), { w: 1.2, h: .42, size: .9, color: '#ffd98a', pos: [-3.6 + i * 1.44, -.35, .86] })); return c; });
  steps.add(box(8.9, .8, 1.7, '#3b1b2a', [0, -.4, -.02]));

  // ---------- set 4: the hundred-year cut ----------
  const cut = k.world({ bg: ['#e8c37e', '#7b4a2e'], floor: '#b98a55', size: 16 });
  const barG = mat('#ffc13a', { roughness: .3, metalness: .35, emissive: '#7a4300', emissiveIntensity: .3 });
  const big = group(box(1.5, 1.7, 1.7, barG, [-1.5, 0, 0], undefined, .1), box(1.5, 1.7, 1.7, barG, [0, 0, 0], undefined, .1), box(1.5, 1.7, 1.7, barG, [1.5, 0, 0], undefined, .1)), keep = box(1.5, 1.7, 1.7, barG, [0, 0, 0], undefined, .1);
  const blade = group(box(.08, 3.4, 2.6, metal('#e8eef5'), [0, 1.7, 0]), box(.4, .5, 2.9, '#5a3018', [0, 3.6, 0]));
  const school = group(brick(4.6, 3.1, 2.4, '#a8432f', [0, 0, 0], { rows: 2, cols: 5 }), box(3.2, .6, .1, '#2a1608', [0, 2.0, 1.3]), sign('TRADE SCHOOL', { w: 3, h: .5, size: .8, color: '#ffd98a', pos: [0, 2.0, 1.38] })); school.position.set(-1.3, 0, -3.4);
  const kept = chest('LOCKED', '#6e3a1c', [1.6, 0, 1.8]); cut.add(big, keep, blade, school, kept);

  // ---------- set 5: two towers of money in front of their cities ----------
  const race = k.world({ bg: ['#174a5c', '#0a1626'], floor: '#24505a', size: 18, key: '#ffe9c4' });
  const tl = k.coinStack(30, .95, [-2.05, .5, 0]), tr = k.coinStack(30, .95, [2.05, .5, 0]); race.add(tl, tr);
  race.add(box(3.2, .5, 2.8, '#f4ead6', [-2.05, .25, 0]), box(3.2, .5, 2.8, '#f4ead6', [2.05, .25, 0]), sign('BOSTON', { w: 2.6, h: .4, size: .95, color: '#7f3a34', pos: [-2.05, .25, 1.42] }), sign('PHILADELPHIA', { w: 2.6, h: .4, size: .95, color: '#24443c', pos: [2.05, .25, 1.42] }));
  race.add(brick(3, 3.6, 2.4, '#7f3a34', [-3.6, 0, -6]), brick(3, 5, 2.4, '#5b3a44', [-.4, 0, -7]), brick(3, 4, 2.4, '#7f3a34', [3.4, 0, -6.4]));
  const ghosts = [-2.05, 2.05].map(x => { const g = group(cyl(1.12, 1, glass('#ffe9b0', .2), [0, .5, 0]), ring(1.12, .05, glow('#ffe9b0', 1.2), [0, 1, 0], [Math.PI / 2, 0, 0])); g.position.set(x, .5, 0); race.add(g); return g; });
  const moths = [...Array(9)].map((_, i) => { const p = group(box(.9, .04, 1.2, '#fff4dc', [0, 0, 0]), sign('UNPAID', { w: .8, h: .3, size: .9, color: '#c22a1e', pos: [0, .03, 0], rot: [-Math.PI / 2, 0, 0] })); race.add(p); return p; });
  // money scale for the 1990 towers: 2.6 units per million dollars... coins are .209 tall
  const setRace = (t, a, b, { ghost = 0, bad = -1 } = {}) => {
    [[tl, a], [tr, b]].forEach(([s, v]) => s.children.forEach((c, i) => { const u = k.clamp(v / .209 - i); c.visible = u > 0; c.position.y = .1045 + i * .209 + (1 - out(u)) * 1.4; }));
    ghosts.forEach(g => { g.visible = ghost > .01; g.children[0].scale.y = ghost; g.children[0].position.y = ghost / 2; g.children[1].position.y = ghost; });
    moths.forEach((m, i) => { const u = seg(t, bad + i * .3, 2.4); m.visible = bad >= 0 && u > 0 && u < 1; m.position.set((i % 2 ? 1 : -1) * 2.05 + (rand(i) - .5) * 2.6 * (1 + u), 7.6 - u * 9, 1.6 + rand(i + 3) * 1.4); m.rotation.set(.9 + Math.sin(t * 4 + i) * .5, Math.sin(t * 3 + i) * .6, Math.sin(t * 5 + i * 2) * .5); });
  };

  const yearText = (o, y, opt = {}) => o.text(String(Math.round(y)), 540, opt.y ?? 330, { size: 210, color: opt.color ?? '#ffd66b' });
  const shots = [
    { world: sq, sfx: [['gift', 'pop'], ['200', 'boom']],
      cam: (t, p) => ({ p: [5 - p * 5, 7.5 - p * 2.2, 25 - p * 5], look: [0, 3.3 - p * .5, 0], fov: 36 }),
      update: (t, p) => setSq(t, { year: t * 5 }) },
    { world: sq, into: 'punch', sfx: [['each', 'whoosh'], ['4400', 'ding']],
      cam: (t, p) => ({ p: [-4 + p * 6, 8 - p * 1, 17.5 - p], look: [0, 2.5, .4], fov: 38 }),
      update: (t, p, { at, o }) => { setSq(t, { open: out(seg(t, .05, .6)), year: t, beam: seg(t, .3, .6) }); if (t < at('about') - .1) o.big('£1,000 EACH', { from: at('one') - .1, y: 330, size: 190, color: '#ffd66b' }); else o.big('ABOUT $4,400', { from: at('about') - .1, y: 330, size: 190 }); } },
    { world: yard, into: 'whip', sfx: [['lend', 'whoosh'], ['five', 'ding'], ['back', 'count']],
      cam: (t, p) => ({ p: [7 - p * 9, 13, 21 - p * 2], look: [0, 1.4, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const b = at('comes') - .3; go.forEach((s, i) => { s.visible = t > at('lend') - .3; s.flow(t + i * .2, .5, 0, out(seg(t, at('lend') - .2 + i * .15, .9))); }); back.forEach((s, i) => { s.visible = t > b; s.flow(t + i * .3, .55, 0, out(seg(t, b + i * .1, .7))); });
        shops.forEach((s, i) => { s.p.position.y = Math.abs(Math.sin(t * 5 + i)) * .18; });
        o.big('LEND AT 5%', { from: at('five') - .1, until: b, y: 330, size: 190, color: '#ffd66b' }); o.big('LEND IT AGAIN', { from: at('lend', 2) - .1, y: 330, size: 180, color: '#8dffb8' }); } },
    { world: steps, into: 'drop', sfx: [['bigger', 'tick'], ['century', 'riser'], ['131000', 'ding']],
      cam: (t, p, at) => { const a = ease(seg(t, .4, at('131000') - .3)); return { p: [-5 + a * 6.5, 2.6 + a * 4.2, 11 + a * 17], look: [-2.6 + a * 2.6, .7 + a * 2.1, 0], fov: 37 }; },
      update: (t, p, { at, o }) => { const e = at('131000'); cols.forEach((c, i) => { const u = out(seg(t, .1 + i * (e - .6) / 5, .6)); c.scale.y = Math.max(.001, u); c.visible = u > 0; });
        o.count(1000, 131000, { from: at('turns') - .1, len: e - at('turns') + .3, prefix: '£', y: 330, size: 200, color: '#ffd66b', label: '5% a year, for 100 years' }); } },
    { world: cut, into: 'whip', sfx: [['three', 'boom'], ['locked', 'pop']],
      cam: (t, p) => ({ p: [6 - p * 8, 8.4, 20 - p * 1.4], look: [0, 2.2, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const c = at('three') - .15, chop = seg(t, c - .25, .25), g = ease(seg(t, c + .25, .9)), r = ease(seg(t, at('rest') - .2, .6));
        big.position.set(-.75 - g * .7, 3.6 + Math.sin(t * 2) * .05 - g * 1.2, 1.6 - g * 5); big.scale.setScalar(1 - g * .55); big.visible = g < .98; keep.position.set(2.25 + g * .1 - r * .75, 3.6 + Math.sin(t * 2) * .05 - r * 2.5, 1.6 + r * .2); keep.scale.setScalar(1 - r * .6); keep.visible = r < .95;
        blade.visible = g < .6; blade.position.set(1.5, 6.6 - ease(chop) * 3.9 + g * 6, 1.6); school.scale.setScalar(Math.max(.01, .4 + .6 * pop(seg(t, c + .8, .5)))); school.visible = t > c + .8;
        kept.open(1 - ease(seg(t, at('locked') - .35, .35))); 
        o.big('SPEND 3/4', { from: c, until: at('rest') - .15, y: 330, size: 200, color: '#ffe08a' }); o.big('100 MORE YEARS', { from: at('another') - .1, y: 330, size: 170 }); } },
    { world: race, into: 'whip', sfx: [['weird', 'riser'], ['71000', 'down'], ['328000', 'ding']],
      cam: (t, p) => ({ p: [-6 + p * 7, 6 + p * 1.6, 25 - p * 1], look: [0, 3.1, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const base = .3 * seg(t, .1, .8); setRace(t, base + move(t, at('Boston') - .1, at('328000') - at('Boston') + .4, 0, 5.6), base + move(t, at('philadelphia') - .1, .9, 0, .98));
        if (t < at('philadelphia') - .15) o.big('SAME RULES', { from: at('same', 2) - .1, y: 330, size: 180 }); else yearText(o, 1887);
        o.label('$71,000', [2.05, 1.9, .6], { from: at('71000') - .1, dx: 60, dy: -200 }); o.label('$328,000', [-2.05, 5.9, .9], { from: at('328000') - .1, dx: 330, dy: 40, color: '#ffd66b' }); } },
    { world: race, into: 'glide', sfx: [['never', 'zap'], ['careless', 'down']],
      cam: (t, p) => ({ p: [5 - p * 3, 9.5, 29 - p * 1.6], look: [0, 4.4, 0], fov: 37 }),
      update: (t, p, { at, o }) => { setRace(t, move(t, 1, 2.5, 5.9, 2.2), move(t, 1, 2.5, 1.28, .6), { ghost: 8.6 * out(seg(t, .1, at('pounds'))), bad: at('loans') - .2 });
        o.label("Franklin's plan", [2.6, 8.6, 0], { from: at('pictured') - .1, until: at('some') - .1, dx: -100, dy: -120, color: '#ffe9b0' }); o.big('REAL LIFE', { from: at('some') - .1, y: 300, size: 180, color: '#ff8068' }); } },
    { world: sq, into: 'punch', sfx: [['out', 'boom'], ['2', 'count'], ['half', 'ding']],
      cam: (t, p) => ({ p: [-3 + p * 4, 7.6, 23 - p * 1.5], look: [0, 3.7, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const op = at('out') - .2; setSq(t, { open: out(seg(t, op, .5)), year: t < op ? t * 16 : op * 16, beam: seg(t, op, .7) });
        pileR.visible = t > at('philadelphia') - .2; pileR.grow(seg(t, at('philadelphia') - .2, 1)); pileL.visible = t > at('Boston') - .2; pileL.grow(seg(t, at('Boston') - .2, 1.1));
        yearText(o, Math.min(1990, 1887 + 103 * seg(t, 0, op)));
        o.label('$2 million', [1.85, 3.9, .8], { from: at('2') - .1, dx: 60, dy: -150 }); o.label('$4.5 million', [-1.85, 5.9, .8], { from: at('half') - .3, dx: 10, dy: -110, color: '#ffd66b' }); } },
    { world: sq, into: 'glide', sfx: [['never', 'pop'], ['200', 'riser']],
      cam: (t, p) => ({ p: [1 + p * 4, 5.5 + p * 2, 19 + p * 6], look: [0, 3 - p * .9, 0], fov: 36 }),
      update: (t, p, { at, o }) => { const c = ease(seg(t, at('it') - .2, .8)), back = seg(t, at('it') - .2, 2); setSq(t, { open: 1 - c, year: 60 - back * 60, beam: 1 - c });
        yearText(o, 1990 - 200 * ease(back)); } },
  ];
  shots.thumb = { shot: 1, t: 2 };
  return shots;
};
