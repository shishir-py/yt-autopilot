// The phone keyboard's hidden touch map: a giant phone whose zones stretch under still keys, a small early smartphone under a big thumb, 100 taps on one key, two clues stacked, protected cores.
export default k => {
  const { box, cyl, ball, ring, mat, metal, glow, glass, group, mesh, move, seg, out, ease, pop, rand, lerp, clamp, sign, THREE } = k;
  const INK = '#14162b', IND = '#2f3aa8', YEL = '#ffd84a', ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], PX = .8, PY = 1.12, COL = ['#5b6cff', '#22b8cf', '#8a5bff', '#2f8fff', '#ff6fa8', '#19a89a'];
  const flat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const KEYS = []; ROWS.forEach((r, j) => [...r].forEach((c, i) => KEYS.push({ c, j, i, n: r.length, x: (i - (r.length - 1) / 2) * PX, y: -j * PY })));
  const keyOf = c => KEYS.find(q => q.c === c);
  const thumb = (c = '#e8a27c') => { const g = group(cyl(.62, 3.4, c, [0, 2, 0], undefined, .72), ball(.62, c, [0, .32, 0]), box(.72, .74, .14, '#ffdccb', [0, .5, .56], [-.1, 0, 0], .1), cyl(.95, 1.6, IND, [0, 4.1, 0]), ring(.9, .1, YEL, [0, 3.35, 0], [Math.PI / 2, 0, 0])); return g; };
  // a phone with drawn caps in front and touch zones behind; group origin = top row centre
  const board = (typed = true) => {
    const g = new THREE.Group(), caps = [], zones = [], capG = new THREE.Group();
    g.add(box(8.6, 9.6, .5, mat(INK, { roughness: .3, metalness: .4 }), [0, 1.35, -.62], undefined, .24), box(8.25, 5.2, .1, '#aab4ee', [0, 3.35, -.36], undefined, .08), box(4.6, .75, .1, '#8f9ade', [-1.5, 5.05, -.26], undefined, .04), box(2.9, .5, .1, '#8f9ade', [-2.35, 1.75, -.26], undefined, .04), box(8.25, 3.9, .1, '#1d2050', [0, -1.12, -.36], undefined, .08));
    KEYS.forEach((q, i) => { const m = mat(COL[(q.i * 2 + q.j * 3) % 6], { emissive: COL[(q.i * 2 + q.j * 3) % 6], emissiveIntensity: .25 }), z = mesh(new THREE.BoxGeometry(1, 1, .12), m, [q.x, q.y, -.2]); z.m = m; z.base = m.color.clone(); g.add(z); zones.push(z);
      const cap = group(box(PX * .82, PY * .8, .14, '#ffffff', [0, 0, 0], undefined, .07), sign(q.c, { w: .62, h: .72, size: .8, color: INK, pos: [0, 0, .08] })); cap.position.set(q.x, q.y, .1); capG.add(cap); caps.push(cap); });
    g.add(capG); const bub = group(box(6.6, 1.5, .16, IND, [0, 0, 0], undefined, .3)); bub.position.set(0, 3.5, -.2); g.add(bub); const texts = {}; g.say = s => { bub.visible = !!s; if (!texts[s] && s) { texts[s] = sign(s, { w: 5.8, h: 1.2, size: .92, color: '#fff', pos: [0, 0, .1] }); bub.add(texts[s]); } Object.entries(texts).forEach(([q, o]) => { o.visible = q === s; }); };
    // w: {letter: extra half width}, neighbours lose what a key gains
    g.zones = (w = {}, gap = .04, hot = null, hv = 0) => { ROWS.forEach((r, j) => { const e = [...r].map(c => w[c] || 0); [...r].forEach((c, i) => { const n = r.length, x = (i - (n - 1) / 2) * PX; const L = x - PX / 2 - (i ? e[i] - e[i - 1] : e[i] * .3), R = x + PX / 2 + (i < n - 1 ? e[i] - e[i + 1] : e[i] * .3), k2 = KEYS.findIndex(q => q.c === c), z = zones[k2], up = Math.max(0, e[i]) * .75; const W = Math.max(.03, R - L - gap), H = PY + up * 1.1 - gap; z.scale.set(W, H, 1); z.position.set((L + R) / 2, -j * PY - up * (j ? 0 : .25), -.2 + (up > .02 ? .06 + up * .1 : 0)); const on = c === hot ? hv : 0; z.m.color.copy(z.base).lerp(new THREE.Color('#ff7a1a'), on); z.m.emissive.copy(z.m.color); z.m.emissiveIntensity = .25 + on * .35; }); }); };
    g.caps = caps; g.capG = capG; g.zs = zones; g.cap = c => caps[KEYS.findIndex(q => q.c === c)]; g.rest = () => { capG.position.set(0, 0, 0); capG.rotation.set(0, 0, 0); capG.visible = true; caps.forEach((c, i) => { c.position.set(KEYS[i].x, KEYS[i].y, .1); c.scale.setScalar(1); c.rotation.set(0, 0, 0); c.visible = true; }); }; g.position.set(0, 3.1, 0); g.scale.setScalar(.86); return g;
  };
  const press = (th, x, y, t, when, z0 = 2.6) => { const d = seg(t, when - .28, .28), u = seg(t, when + .02, .25), v = ease(d) * (1 - ease(u)); return v; };

  // ---------- set 1: giant phone on orange ----------
  const main = k.world({ bg: ['#ff8a1f', '#ffd9a1'], size: 16, key: '#fff4e4', keyPos: [5, 9, 14] });
  const ph = board(); main.add(ph); const th = thumb(); main.add(th);
  const place = (x, y, v, off = 0) => { th.position.set(x * .86 + off + (1 - v) * .6, 3.1 + y * .86 - .3 - (1 - v) * .5, .35 + (1 - v) * 1.7); th.rotation.set(2.45 - 0, 0, 0); };
  const bits = [...Array(12)].map((_, i) => { const r = ring(.3 + rand(i) * .5, .06, ['#ffb55c', '#ff6f1a', '#ffe0ae'][i % 3], [(rand(i + 2) - .5) * 13, rand(i + 7) * 12 - 2, -5]); main.add(r); return r; });
  const ambient = t => bits.forEach((b, i) => { b.rotation.set(t * .5 + i, t * .4 + i, 0); });

  // ---------- set 2: exploded phone, seen from the side ----------
  const lab = k.world({ bg: ['#1f2a8c', '#8fa2ff'], size: 16, key: '#fff4e4', keyPos: [6, 10, 13] });
  const px = board(); lab.add(px); const lb = [...Array(18)].map((_, i) => { const b = box(.16, .16, .16, ['#ffd84a', '#ff8a1f', '#fff'][i % 3], [(rand(i) - .5) * 12, rand(i + 5) * 12 - 2, -4 - rand(i + 9) * 3], undefined, .03); lab.add(b); return b; });
  const drift = t => lb.forEach((b, i) => { b.rotation.set(t + i, t * .7, 0); });

  // ---------- set 3: small phone, big thumb ----------
  const old = k.world({ bg: ['#e4472b', '#ffc79a'], floor: '#f08a58', size: 15, key: '#fff0dc', keyPos: [6, 11, 12] });
  const mini = new THREE.Group(); { mini.add(box(3.5, 6.6, .5, metal('#c9ced8'), [0, 3.3, 0], undefined, .24), box(3.3, 6.4, .52, '#0e0f18', [0, 3.3, .02], undefined, .22), box(2.95, 4.43, .06, '#dfe5ff', [0, 3.45, .28], undefined, .02), ring(.3, .04, '#6b7080', [0, .72, .29]), box(.7, .07, .05, '#555b6b', [0, 6.1, .29], undefined, .02)); mini.add(box(2.95, 1.75, .04, '#8a93b8', [0, 2.12, .3], undefined, .01)); const s = 2.95 / 8.15; KEYS.forEach(q => { const c = group(box(PX * .84 * s, PY * .8 * s, .05, '#fff', [0, 0, 0], undefined, .02), sign(q.c, { w: .22, h: .26, size: .85, color: INK, pos: [0, 0, .03] })); c.position.set(q.x * s, 2.68 + q.y * s * 1.15, .34); mini.add(c); }); mini.add(box(2.1, .5, .04, IND, [.2, 4.7, .32], undefined, .1), box(1.6, .5, .04, '#ffffff', [-.5, 4, .32], undefined, .1)); }
  const th2 = thumb('#c98058'); th2.scale.setScalar(1.15); old.add(mini, th2); const diag = group(box(.07, Math.hypot(2.95, 4.43), .05, flat(YEL), [0, 0, 0], undefined, .02), box(.5, .07, .05, flat(YEL), [0, Math.hypot(2.95, 4.43) / 2, 0]), box(.5, .07, .05, flat(YEL), [0, -Math.hypot(2.95, 4.43) / 2, 0])); diag.rotation.z = -Math.atan2(2.95, 4.43); diag.position.set(0, 3.45, .42); mini.add(diag);

  // ---------- set 4: one key, 100 taps ----------
  const aim = k.world({ bg: ['#0f8f8a', '#c8f5d8'], size: 15, key: '#fffbe8', keyPos: [5, 10, 13] });
  const big = group(box(6, 6, .8, '#ffffff', [0, 0, -.45], undefined, .5), sign('G', { w: 4, h: 4.4, size: .95, color: '#d5dcec', pos: [0, 0, 0] }), box(3, 3, .06, flat('#ffcf3d', { transparent: true, opacity: .55 }), [0, 0, .02], undefined, .02)); big.position.set(0, 3.1, 0); big.scale.setScalar(.93); aim.add(big); for (const [x, y, w, h] of [[0, 1.5, 3.1, .08], [0, -1.5, 3.1, .08], [1.5, 0, .08, 3.1], [-1.5, 0, .08, 3.1]]) big.add(box(w, h, .1, '#ff8a1f', [x, y, .06], undefined, .02));
  const hits = [...Array(100)].map((_, i) => { const good = (i * 13) % 25 < 13; let x, y, n = 0; do { x = (rand(i * 7 + n * 31) - .5) * (good ? 2.7 : 6); y = (rand(i * 11 + n * 17 + 3) - .5) * (good ? 2.7 : 6); n++; } while (!good && Math.abs(x) < 1.72 && Math.abs(y) < 1.72 && n < 50); const b = cyl(.17, .09, flat(good ? '#12a06a' : '#ef3f5c')); b.rotation.x = Math.PI / 2; b.at = [x, y]; big.add(b); return b; }); // 52 of every 100 inside

  // ---------- set 5: two clues ----------
  const calc = k.world({ bg: ['#5a1fa8', '#ff9fc4'], floor: '#8f3fc0', size: 16, key: '#fff0e0', keyPos: [5, 12, 13] });
  const CL = [['W', .25, .2], ['E', .9, 2.5], ['R', 1.5, .3]], tw = CL.map(([c, a, b], i) => { const x = -2.6 + i * 2.6, base = group(box(1.9, .7, 1.7, '#ffffff', [0, .35, 0], undefined, .12), sign(c, { w: 1.5, h: .62, size: 1, color: INK, pos: [0, .36, .87] })), A = box(1.5, 1, 1.3, '#26c6da', [0, 0, 0], undefined, .06), B = box(1.5, 1, 1.3, YEL, [0, 0, 0], undefined, .06), win = group(ring(1.15, .09, glow('#ffffff', 1), [0, .12, 0], [Math.PI / 2, 0, 0])); const g = group(base, A, B, win); g.position.x = x; calc.add(g); return { g, A, B, a, b, win }; }); const th3 = thumb(); calc.add(th3);

  // ---------- set 6: posts that hold ----------
  const core = k.world({ bg: ['#083f4d', '#2fc7b0'], size: 16, key: '#fff6df', keyPos: [5, 10, 13] });
  const pc = board(); core.add(pc); const posts = KEYS.map(q => { const g = group(cyl(.2, .5, metal('#ffe07a'), [0, 0, 0], [Math.PI / 2, 0, 0]), cyl(.12, .54, glow('#fff3b0', 1.2), [0, 0, 0], [Math.PI / 2, 0, 0])); g.position.set(q.x, q.y, .15); pc.add(g); return g; });
  const guess = { R: .1, T: .14, A: .1, G: .12, B: .1, K: .1 };

  const shots = [
    { world: main, sfx: [['t', 'tick'], ['h', 'tick'], ['bigger', 'riser']],
      cam: (t, p) => ({ p: [-3.5 + p * 4.5, 3.6, 21.5 - p * 1.8], look: [0, 3.4, 0], fov: 37 }),
      update: (t, p, { at, o }) => { ambient(t); ph.rest(); const a = at('t') + .12, b = at('h') + .1, g = at('bigger') - .7, u = ease(seg(t, g, .8)); ph.zones({ E: u * .52 + u * Math.sin(t * 8) * .03 }, .04, 'E', u); ph.say(t < a ? '' : t < b ? 'T' : 'TH');
        ph.caps.forEach((c, i) => { const q = KEYS[i].c, near = 'EWRSD'.includes(q); c.visible = true; if (q === 'E') c.scale.setScalar(1); }); const v1 = press(th, 0, 0, t, a), v2 = press(th, 0, 0, t, b); const T = keyOf('T'), Hh = keyOf('H'), m = ease(seg(t, a + .1, b - a - .25)), away = ease(seg(t, b + .25, .6)); place(lerp(T.x, Hh.x, m) + away * 3, lerp(T.y, Hh.y, m) - away * 5, Math.max(v1, v2)); ph.cap('T').position.z = .1 - v1 * .12; ph.cap('H').position.z = .1 - v2 * .12;
        ph.zs[2].position.z = -.2 + u * .22; } },
    { world: lab, into: 'whip', sfx: [['peel', 'whoosh'], ['map', 'ding'], ['change', 'count']],
      cam: (t, p) => ({ p: [7 - p * 4, 4.6, 21 - p * 1.2], look: [0, 3.2, 0], fov: 37 }),
      update: (t, p, { at, o }) => { drift(t); px.rest(); px.say(''); const u = ease(seg(t, at('peel') - .1, 1.2)); px.capG.position.set(0, u * 4.3, u * 1.6); px.capG.rotation.x = -u * .35; const c = at('change') - .5, w = {}; 'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').forEach((q, i) => { const s = Math.floor(Math.max(0, t - c + .5) / .5), f = ease(seg((Math.max(0, t - c + .5) % .5), 0, .3)); const r = n => (n < 1 ? 0 : Math.max(0, rand(i * 5 + n * 23) - .6) * .75); w[q] = lerp(r(s), r(s + 1), f); }); px.zones(w); o.label('Real touch zones', [-2.1, 2.1, 0], { from: at('hidden') - .1, dx: 120, dy: 260, color: '#ffd84a' }); } },
    { world: lab, into: 'glide', sfx: [['guesses', 'tick'], ['stretches', 'riser'], ['never', 'boom']],
      cam: (t, p) => ({ p: [-3.5 - p * 3.5, 4.4, 20.4 - p * .8], look: [0, 3.3, 0], fov: 37 }),
      update: (t, p, { at, o }) => { drift(t + 7); px.rest(); const n = clamp(Math.floor((t - .3) / .35) + 1, 0, 3); px.say(['', 'E', 'EL', 'ELE'][n]); const u = ease(seg(t, at('stretches') - .2, .8)); px.zones({ P: u * .55 }, .04, 'P', u); px.capG.position.z = 1.1; px.zs[9].position.z = -.1 + u * .2; o.label('P: hidden zone', [3.1, 3.5, 0], { from: at('stretches'), dx: -150, dy: -190, color: '#ffb163' }); } },
    { world: old, into: 'whip', sfx: [['first', 'ding'], ['squeezed', 'pop']],
      cam: (t, p) => ({ p: [4.5 - p * 6, 4.2, 18.5 - p * 1.4], look: [0, 3.3, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const s = at('squeezed') - .1, u = ease(seg(t, s, .6)); mini.rotation.y = -.25 + p * .4; diag.scale.setScalar(Math.max(.01, out(seg(t, at('35') - .9, .5)))); th2.position.set(1.4 + Math.sin(t * 2.1) * .35 - u * .7, lerp(-3, 1.95, ease(seg(t, .3, .8))), 1.9 - u * .6); th2.rotation.set(2.6, 0, .12); o.label('3.5 inches', [.9, 4.9, .5], { from: at('35') - .5, dx: 190, dy: -200, color: '#ffd84a' }); } },
    { world: aim, into: 'whip', sfx: [['52', 'count'], ['close', 'ding']],
      cam: (t, p) => ({ p: [-3 + p * 5, 4, 20 - p * 1.2], look: [0, 3.4, 0], fov: 37 }),
      update: (t, p, { at, o }) => { hits.forEach((h, i) => { const u = seg(t, .2 + i * .034, .28); h.visible = u > 0; h.position.set(h.at[0], h.at[1], .12 + (1 - out(u)) * 6); }); big.rotation.y = Math.sin(t * .8) * .08; o.count(0, 52, { from: at('52') - .3, len: 1, suffix: '%', y: t > at('52') - .3 ? 270 : -400, size: 220, label: 'near the center' }); } },
    { world: calc, into: 'whip', sfx: [['touched', 'pop'], ['sense', 'pop'], ['wins', 'ding']],
      cam: (t, p) => ({ p: [4 - p * 6, 5.4, 20.5 - p * .8], look: [0, 3, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const a = at('where') - .1, b = at('letter') - .1, c = at('best') - .1; tw.forEach((q, i) => { const u = out(seg(t, a + i * .1, .5)), v = out(seg(t, b + i * .1, .5)), w = ease(seg(t, c, .5)), win = i === 1; const ha = Math.max(.02, q.a * u), hb = Math.max(.02, q.b * v); q.A.visible = u > 0; q.B.visible = v > 0; const f = win ? 1 : 1 - w * .55; q.A.scale.y = ha * f; q.A.position.y = .72 + ha * f / 2; q.B.scale.y = hb * f; q.B.position.y = .72 + ha * f + hb * f / 2; q.win.visible = win && w > 0; q.win.scale.setScalar(1 + .08 * Math.sin(t * 9)); q.g.position.y = win ? Math.sin(Math.PI * seg(t, c + .3, .5)) * .5 : 0; }); th3.position.set(1.35, 5.2 - ease(seg(t, .1, .6)) * 1.6 + ease(seg(t, a, .5)) * 8, .6); th3.rotation.set(0, 0, 0);
        o.label('Touch', [2.6, 1.6, .7], { from: a + .2, until: b, dx: 60, dy: -260, color: '#8df0fa' }); o.label('TH_ : makes sense', [0, 3.4, .7], { from: b + .3, dx: -60, dy: -230, color: '#ffd84a' }); o.big('E WINS', { from: c + .2, y: 270, size: 210, color: '#4df0c0' }); } },
    { world: main, into: 'whip', sfx: [['weird', 'zap'], ['swallows', 'riser'], ['impossible', 'boom']],
      cam: (t, p) => ({ p: [3.5 - p * 3.5, 4, 21 - p * 2.4], look: [0, 3.4, 0], fov: 37 }),
      update: (t, p, { at, o }) => { ambient(t); ph.rest(); const u = ease(seg(t, at('stretch') - .1, .8)), s = ease(seg(t, at('swallows') - .2, .9)), e = u * .4 + s * .52; ph.zones({ E: e, W: -s * .12, R: -s * .12 }, .04, 'E', clamp(u + s)); ph.zs[2].position.z = -.15 + u * .1 + s * .28; ph.zs[2].scale.y = PY + u * .5 + s * 1.1; for (const c of 'WR') { const q = ph.cap(c); q.scale.setScalar(1 - s * .45); q.position.z = .1 - s * .15; q.rotation.z = (c === 'W' ? 1 : -1) * s * .3; } ph.cap('E').position.z = .1 + s * .42;
        const i0 = at('some') - .1, n = clamp(Math.floor((t - i0) / .55), -1, 4), ph0 = (t - i0) % .55, v = t > i0 && n < 4 ? Math.sin(Math.PI * clamp(ph0 / .4)) : 0, W = keyOf('W'); place(W.x + (t > i0 - .6 ? 0 : 5), W.y - (1 - ease(seg(t, i0 - .7, .6))) * 7, v); ph.say(t < i0 ? '' : ['E', 'EE', 'EEE', 'EEEE', 'EEEE'][clamp(n, 0, 4)]); o.label('Tapping W...', [W.x * .86, 3.1, .5], { from: i0, dx: 420, dy: -330, color: '#ffd84a' }); } },
    { world: core, into: 'whip', sfx: [['protected', 'ding'], ['core', 'pop'], ['17', 'count']],
      cam: (t, p) => ({ p: [-6 + p * 6, 4.2, 21 - p * 1.8], look: [0, 3.4, 0], fov: 37 }),
      update: (t, p, { at, o }) => { pc.rest(); pc.capG.visible = false; pc.say(''); const c = at('protected') - .3; posts.forEach((q, i) => { const v = pop(seg(t, c + i * .025, .3)); q.visible = v > .02; q.scale.setScalar(Math.max(.01, v)); q.position.z = .15 + (1 - v) * 2; }); const u = ease(seg(t, .2, .6)), hold = ease(seg(t, c + .3, .5)), wob = Math.sin(t * 5) * .03; pc.zones({ E: u * lerp(.62, .22, hold) + wob, H: u * lerp(.5, .2, hold) - wob, O: u * lerp(.5, .2, hold) + wob, N: u * .18 - wob }, .04, 'E', u); o.label('Always types E', [KEYS[2].x * .86, 3.1, .5], { from: at('core') - .1, until: at('tests') - .1, dx: 100, dy: -250, color: '#ffe07a' }); o.count(0, 17, { from: at('17') - .5, len: .7, prefix: '-', suffix: '%', y: t > at('17') - .5 ? 280 : -400, size: 220, label: 'typing errors, best case' }); } },
    { world: main, into: 'whip', sfx: [['target', 'ding']],
      cam: (t, p) => ({ p: [-2.5 + p * 4, 3.9, 20 - p * .6], look: [0, 3.4, 0], fov: 37 }),
      update: (t, p, { at }) => { ambient(t); ph.rest(); const m = at('moving') - .1, u = ease(seg(t, m, .5)), v = ease(seg(t, .2, m - .3)) * .8 + .2 * ease(seg(t, at('target') - .1, .2)), E = keyOf('E'); ph.zones({ E: u * .55 }, .04, 'E', u); ph.zs[2].position.z = -.1 + u * .2; place(E.x + .55, E.y, v); ph.say(t > at('target') + .1 ? 'THE' : 'TH'); } },
  ];
  shots.thumb = { shot: 0, t: 4.2 };
  return shots;
};
