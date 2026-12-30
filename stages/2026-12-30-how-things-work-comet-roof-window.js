// The de Havilland Comet: jet over clouds, cabin pumped like a balloon, stretched skin panel, water tank, roof antenna window, the misleading test, an oval window seat.
export default k => {
  const { box, cyl, ball, ring, mat, metal, glow, glass, group, curve, pipe, stream, mesh, move, seg, out, ease, pop, rand, lerp, clamp, slab, sign, THREE } = k;
  const RED = '#d9322e', SILVER = '#d5dce0', CREAM = '#fff3da', DARK = '#1c2b33', GOLD = '#ffb52e', TEAL = '#0f8c8c';
  const skin = (c = SILVER) => mat(c, { roughness: .38, metalness: .35 }), hot = c => new THREE.MeshBasicMaterial({ color: c });
  const rrect = (P, w, h, r) => { P.moveTo(-w + r, -h); P.lineTo(w - r, -h); P.absarc(w - r, -h + r, r, -Math.PI / 2, 0); P.lineTo(w, h - r); P.absarc(w - r, h - r, r, 0, Math.PI / 2); P.lineTo(-w + r, h); P.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); P.lineTo(-w, -h + r); P.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); return P; };
  // jagged crack through 2D points; .set(u) grows it
  const crack = (pts, w = .09, core = '#2a0705') => { const g = new THREE.Group(), n = pts.length - 1; const s = pts.slice(1).map((b, i) => { const a = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = new THREE.Group(); q.position.set(a[0], a[1], 0); q.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); const o = mesh(new THREE.BoxGeometry(L + w * .6, w * 2.1, .03), hot('#ff3b22'), [L / 2, 0, 0], [0, 0, 0], false), c = mesh(new THREE.BoxGeometry(L + w * .5, w * .9, .05), hot(core), [L / 2, 0, .01], [0, 0, 0], false); q.add(o, c); g.add(q); return q; });
    g.set = u => s.forEach((q, i) => { const v = clamp(u * n - i); q.visible = v > .01; q.scale.set(Math.max(.01, v), 1, 1); }); return g; };
  const zig = (n, dx, dy, j, x0 = 0, y0 = 0) => [...Array(n + 1)].map((_, i) => [x0 + dx * i + (i ? (rand(i + n) - .5) * j : 0), y0 + dy * i + (i ? (rand(i * 3 + n) - .5) * j : 0)]);
  const cloud = (x, y, z, s = 1, c = '#ffffff') => { const g = group(ball(1, c, [0, 0, 0]), ball(.75, c, [1.05, -.15, .1]), ball(.7, c, [-1, -.18, 0]), ball(.6, c, [.4, .45, -.2]), ball(.5, c, [1.75, -.3, 0])); g.position.set(x, y, z); g.scale.set(s * 1.25, s * .8, s); return g; };

  // ---------- the jet, nose toward +x, in two halves that can part ----------
  const jet = () => {
    const front = new THREE.Group(), back = new THREE.Group(), S = skin('#eef2f3');
    const tube = (x0, x1, g) => { g.add(cyl(.62, x1 - x0, S, [(x0 + x1) / 2, 0, 0], [0, 0, Math.PI / 2])); };
    tube(.15, 2.9, front); tube(-2.4, .15, back);
    const nose = ball(.62, S, [2.9, 0, 0]); nose.scale.set(1.75, 1, 1); front.add(nose, box(.35, .22, .7, DARK, [3.45, .27, 0], [0, 0, -.45], .05));
    back.add(cyl(.62, 2.3, S, [-3.55, .1, 0], [0, 0, Math.PI / 2 - .05], .14));
    const line = (x0, x1, g) => { for (const z of [1, -1]) g.add(box(x1 - x0, .13, .04, RED, [(x0 + x1) / 2, .02, z * .615], undefined, .01)); };
    line(.15, 3, front); line(-2.4, .15, back);
    for (let i = 0; i < 10; i++) for (const z of [1, -1]) { const x = 2.5 - i * .5; (x > .15 ? front : back).add(box(.24, .22, .05, DARK, [x, .25, z * .565], [-z * .4, 0, 0], .03)); }
    front.add(box(.2, .03, .2, DARK, [.55, .62, 0]), box(.2, .03, .2, DARK, [.95, .62, 0]));
    for (const z of [1, -1]) { const w = slab([[1.6, 0], [-.9, 0], [-2.1, 4.1], [-1.35, 4.1]], .13, S); w.rotation.x = z * Math.PI / 2; w.position.set(-.1, -.28, 0); if (z < 0) w.position.y -= .13; back.add(w);
      for (const q of [.85, 1.35]) back.add(cyl(.22, 1.9, S, [.05 - q * .32, -.22, z * q], [0, 0, Math.PI / 2]), cyl(.17, .1, DARK, [1.0 - q * .32, -.22, z * q], [0, 0, Math.PI / 2]));
      const t = slab([[-3.7, 0], [-4.5, 0], [-4.95, 1.5], [-4.5, 1.5]], .08, S); t.rotation.x = z * Math.PI / 2; t.position.y = .25; back.add(t); }
    back.add(slab([[-3.3, .3], [-4.5, .2], [-4.95, 1.9], [-4.3, 1.9]], .1, RED, [0, 0, .05]));
    const inside = [cyl(.56, .05, '#5b4632', [.16, 0, 0], [0, 0, Math.PI / 2]), cyl(.56, .05, '#5b4632', [.14, 0, 0], [0, 0, Math.PI / 2])]; front.add(inside[0]); back.add(inside[1]);
    const g = group(front, back); g.front = front; g.back = back; return g;
  };
  const sky = k.world({ bg: ['#0c7f86', '#ffe2b0'], size: 17, key: '#fff0cc', keyPos: [6, 12, 12] });
  const comet = jet(), clouds = [...Array(12)].map((_, i) => { const c = cloud(0, 0, 0, .8 + rand(i) * .9, i % 3 ? '#fff6e6' : '#ffdcb4'); sky.add(c); return c; }), puffs = [...Array(16)].map((_, i) => { const p = ball(.16 + rand(i) * .2, '#fffaf0'); sky.add(p); return p; });
  const roofCrack = crack(zig(7, .02, .19, .16, 0, -.68), .035); roofCrack.rotation.set(0, 0, 0); roofCrack.position.set(.15, 0, .64); comet.add(roofCrack); sky.add(comet);

  // ---------- cabin slice: a ring you can look into ----------
  const high = k.world({ bg: ['#152a52', '#4ea3a8'], size: 16, key: '#fff2d6', keyPos: [5, 10, 14] });
  const slice = new THREE.Group(), shell = new THREE.Group(); { const s = new THREE.Shape(); s.absarc(0, 0, 2.75, 0, Math.PI * 2); const h = new THREE.Path(); h.absarc(0, 0, 2.52, 0, Math.PI * 2, true); s.holes.push(h);
    shell.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 4, bevelEnabled: false, curveSegments: 64 }), skin('#eef2f3'), [0, 0, -4])); for (let i = 0; i < 4; i++) shell.add(ring(2.5, .06, '#b98d58', [0, 0, -.3 - i * 1.1]));
    shell.add(ring(2.63, .13, RED, [0, 0, .02])); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) shell.add(box(.08, .75, .7, glow('#bdeaf0', .7), [x * 2.47, .55, -.9 - i * 1.2], [0, 0, x * .2], .04));
    slice.add(shell, box(4.5, .14, 4, '#8a5a3c', [0, -1.1, -2]), box(3.4, .1, 3.9, '#5d3a2a', [0, -1.7, -2])); }
  const folk = [-1.45, -.55, .75, 1.5].map((x, i) => { const g = group(box(.72, .3, .7, TEAL, [0, -.7, -.6], undefined, .1), box(.72, 1.15, .22, TEAL, [0, -.25, -1], undefined, .1)); const p = k.person(['#e0673c', '#f1c04b', '#5a78c9', '#c94f7c'][i], [0, -.95, -.5], .66); g.add(p); g.position.x = x * .98; slice.add(g); return p; });
  const push = [...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2 + .3, r = k.arrow(1, GOLD); r.a = a; r.rotation.z = a - Math.PI / 2; slice.add(r); return r; }); slice.position.set(0, 3.6, 0); high.add(slice);
  const stars = [...Array(40)].map((_, i) => { const s = mesh(new THREE.SphereGeometry(.04 + rand(i) * .04, 8, 6), hot('#fff'), [(rand(i + 3) - .5) * 14, 4 + rand(i + 5) * 9, -9], [0, 0, 0], false); high.add(s); return s; }), lows = [0, 1, 2, 3, 4].map(i => { const c = cloud(0, 0, 0, 1.3, '#dff3ee'); high.add(c); return c; });
  const pump = group(cyl(.42, 1.5, RED, [0, .75, 0]), cyl(.06, 1.3, metal(), [0, 1.9, 0]), box(1, .13, .16, DARK, [0, 0, 0])); pump.position.set(0, 0, 0);

  // ---------- skin panel with a hole ----------
  const lab = (bg, floor) => k.world({ bg, size: 16, key: '#fff4e0', keyPos: [5, 10, 14] });
  const HW = 1.15, panel = (oval, depth) => {
    const g = new THREE.Group(), s = rrect(new THREE.Shape(), 2.6, 2.75, .12), h = oval ? new THREE.Path().absellipse(0, 0, .95, 1.35, 0, Math.PI * 2, true) : rrect(new THREE.Path(), HW, HW, .14); s.holes.push(h);
    g.add(mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 48 }), skin(), [0, 0, -depth]));
    const f = oval ? x => 1 / (1 + (x / 1.35) ** 4) : x => 1 / (1 + (x / 1.32) ** 14), lines = [];
    for (const sgn of [1, -1]) for (let i = 0; i < 6; i++) { const y0 = .18 + i * .47, hh = oval ? 1.42 : 1.24, y1 = hh + (oval ? .06 + i * .24 : i * .1 + .02), c = curve([...Array(41)].map((_, j) => { const x = -2.6 + j * .13; return [x, sgn * lerp(y0, Math.max(y0, y1), f(x)), .05]; })); const m = hot(oval ? '#0fa38f' : '#e8622a'); const o = pipe(c, .035, m); o.castShadow = false; g.add(o); const d = stream(c, 7, .075, hot(oval ? '#0c6f66' : '#a01c10'), 0); g.add(d); lines.push(d); }
    for (const x of [-1, 1]) { const cl = group(box(.75, 5.9, .7, DARK, [0, 0, 0], undefined, .08), ...[0, 1, 2, 3].map(i => cyl(.13, .12, metal(), [0, -2.1 + i * 1.4, .38], [Math.PI / 2, 0, 0]))); cl.position.set(x * 2.85, 0, -depth / 2); g.add(cl); g[x < 0 ? 'cl' : 'cr'] = cl; }
    g.lines = lines; return g;
  };
  const w3 = lab(['#e8a63c', '#fff0cf']), sq = panel(false, .16); sq.position.y = 3.6; w3.add(sq);
  const hots = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y]) => { const g = group(...[.62, .42, .22].map((r, i) => mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: ['#ff7a2a', '#ff3a1c', '#fff0a8'][i], transparent: true, opacity: [.45, .75, 1][i], depthWrite: false }), [0, 0, .09 + i * .01], [0, 0, 0], false))); g.position.set(x * HW, y * HW, 0); sq.add(g); return g; }), snaps = [[1, 1], [-1, -1]].map(([x, y]) => { const c = crack(zig(5, x * .17, y * .19, .16, x * HW, y * HW), .06); c.position.z = .14; sq.add(c); return c; });
  const w8 = lab(['#0d7f78', '#cdeedd']), ov = panel(true, .5); ov.position.y = 3.6; w8.add(ov);

  // ---------- water tank ----------
  const hall = k.world({ bg: ['#39514c', '#c9c79f'], floor: '#7d8a6c', size: 17, key: '#fff0d0', keyPos: [6, 12, 13] });
  const TW = 7.6, TB = 1.2, body = new THREE.Group(); { const S = skin('#eef2f3'); body.add(cyl(1.35, 5, S, [0, 0, 0], [0, 0, Math.PI / 2])); const n = ball(1.35, S, [2.5, 0, 0]); n.scale.x = .62; const t = ball(1.35, S, [-2.5, 0, 0]); t.scale.x = .62; body.add(n, t, box(5.4, .2, .06, RED, [0, -.35, 1.31], [.28, 0, 0], .02));
    for (let i = 0; i < 6; i++) body.add(box(.5, .46, .06, DARK, [-2.2 + i * .62, .42, 1.285], [-.32, 0, 0], .06)); body.add(box(.95, .9, .05, '#c3cbcf', [1.95, .3, 1.32], [-.22, 0, 0], .1), box(.6, .55, .08, DARK, [1.95, .36, 1.32], [-.24, 0, 0], .06)); }
  const rip = crack([[0, 0], [.16, -.2], [.1, -.42], [.34, -.62], [.28, -.9], [.5, -1.15]], .06); rip.position.set(2.22, .12, 1.42); rip.rotation.x = .05; body.add(rip); const rip2 = crack([[0, 0], [-.2, .12], [-.42, .06], [-.7, .22], [-1, .14]], .06); rip2.position.set(1.68, .62, 1.36); rip2.rotation.x = -.45; body.add(rip2);
  body.position.set(0, TB + 2.15, 0); const tank = k.water(TW, 4, [-TW / 2, TB, 2], '#1f9ea0', .34), wingL = box(1.5, .2, 1.6, skin('#eef2f3'), [0, TB + 1.7, 2.6], [0, 0, 0], .08), gauge = group(cyl(.72, .16, CREAM, [0, 0, 0], [Math.PI / 2, 0, 0]), ring(.74, .09, metal('#d9b25a'), [0, 0, .08])), needle = box(.07, .56, .05, RED, [0, .24, 0], undefined, .02), nd = group(needle); nd.position.z = .14; gauge.add(nd, ball(.09, DARK, [0, 0, .16]));
  for (let i = 0; i < 9; i++) { const a = -2.2 + i * .55; gauge.add(box(.05, .14, .03, DARK, [Math.sin(a) * .56, Math.cos(a) * .56, .1], [0, 0, -a], .01)); } gauge.position.set(-2.4, TB + 5.35, 1.6);
  hall.add(box(TW + .5, .3, 4.5, '#48584f', [0, TB - .15, 0]), box(TW + .3, 4.4, .12, '#587068', [0, TB + 2.2, -2.05]), box(TW + .2, 4.3, .06, glass('#d8fff6', .13), [0, TB + 2.15, 2.1]), ...[-1, 1].map(x => box(.16, 4.4, 4.2, metal('#8d9a90'), [x * (TW / 2 + .08), TB + 2.2, 0])), ...[-1, -.33, .33, 1].map(x => box(.13, 4.4, .16, metal('#9aa79c'), [x * (TW / 2), TB + 2.2, 2.16])), tank, body, gauge, box(TW + .4, .16, .2, metal('#9aa79c'), [0, TB + 4.4, 2.16]));
  for (const x of [-3, -1, 1, 3]) hall.add(box(.3, TB, 3.6, '#5b6a60', [x, TB / 2 - .1, 0]));
  const hose = pipe(curve([[-3.6, .2, 3.2], [-3.9, 3, 2.9], [-3.4, TB + 5.2, 1.6], [-2.4, TB + 4.9, 1.4]]), .11, RED); hall.add(hose, k.person('#f0b23c', [-2.7, 0, 4], .8), k.person('#3f7fb0', [2.9, 0, 4], .8));
  const jets = [...Array(40)].map((_, i) => { const b = ball(.07 + rand(i) * .1, new THREE.MeshBasicMaterial({ color: '#e8fffb' })); b.castShadow = false; hall.add(b); return b; });
  const setTank = (t, beat, burst = 0) => { const s = .5 - .5 * Math.cos(beat * Math.PI * 2); body.scale.set(1 + s * .012, 1 + s * .06, 1 + s * .06); nd.rotation.z = 2 - s * 3.6 * (1 - burst); tank.level(3.95 + s * .12, t, .12); return s; };

  // ---------- the roof, seen from above ----------
  const hangar = k.world({ bg: ['#0c4f5c', '#e9c98f'], floor: '#b98f5a', size: 16, key: '#fff2d2', keyPos: [6, 14, 6] });
  const RR = 2.35, roof = new THREE.Group(); { const S = skin('#e7ecee'); const g = new THREE.CylinderGeometry(RR, RR, 7.4, 64, 1, true, -Math.PI * .1, Math.PI * 1.2), o = mesh(g, mat('#e7ecee', { roughness: .4, metalness: .3, side: THREE.DoubleSide }), [0, 0, 0], [Math.PI / 2, 0, 0]); o.rotation.set(Math.PI / 2, -Math.PI / 2 + Math.PI, 0); roof.add(o); }
  // windows and rivets are placed by angle a from straight up, toward +x
  const onRoof = (o, a, z, lift = .02) => { o.position.set(Math.sin(a) * (RR + lift), Math.cos(a) * (RR + lift), z); o.rotation.z = -a; roof.add(o); return o; };
  for (const z of [-2.6, -1.3, 0, 1.3, 2.6]) for (const a of [-1.2, 1.2]) onRoof(box(.8, .06, .75, DARK, undefined, undefined, .02), a, z); for (const z of [-1.05, .75]) { onRoof(box(1.25, .06, 1.25, '#c4ccd0', undefined, undefined, .03), 0, z, .02); onRoof(box(.8, .07, .8, DARK, undefined, undefined, .03), 0, z, .05); for (let i = 0; i < 16; i++) { const q = i % 4, e = Math.floor(i / 4), u = -.5 + q * .333, [x, zz] = [[u, -.52], [.52, u], [-u, .52], [-.52, -u]][e]; roof.add(cyl(.045, .05, metal('#8d979c'), [x, RR + .07, z + zz])); } }
  for (const z of [-3.2, -1.95, 1.75, 3]) for (let i = -7; i <= 7; i++) onRoof(cyl(.04, .04, metal('#98a2a6')), i * .14, z); for (const a of [-.85, .85]) onRoof(box(.18, .03, 7.2, RED), a, 0, .005);
  const rc = crack([[.52, -1.55], [.7, -1.75], [.62, -2.05], [.86, -2.35], [.78, -2.7], [1.02, -3.1], [.95, -3.6]], .07); const rcb = crack([[.42, -.52], [.2, -.3], [.3, 0], [.05, .25]], .07); for (const c of [rc, rcb]) { c.rotation.x = -Math.PI / 2; c.position.set(-.05, RR + .13, 0); roof.add(c); } rc.position.y = RR + .1; rc.rotation.z = 0;
  roof.position.y = .9; hangar.add(roof, ...[-2.6, 0, 2.6].map(z => box(5.6, .5, .4, '#7a5332', [0, .1, z]))); const lens = ring(.95, .13, metal('#d9b25a')), hand = group(lens, cyl(.13, 1.6, '#7a3d24', [1.35, -1.35, 0], [0, 0, Math.PI / 4])), pane = mesh(new THREE.CircleGeometry(.9, 40), glass('#ffffff', .16)); hand.add(pane); hangar.add(hand);

  // ---------- the misleading test ----------
  const test = k.world({ bg: ['#c8472c', '#ffd9a0'], floor: '#e79a5c', size: 16, key: '#fff4e0' });
  const cabin = new THREE.Group(), cskin = skin('#eef2f3'); { cabin.add(cyl(1.5, 4.2, cskin, [0, 0, 0], [0, 0, Math.PI / 2]), cyl(1.6, .22, DARK, [2.15, 0, 0], [0, 0, Math.PI / 2]), cyl(1.6, .22, DARK, [-2.15, 0, 0], [0, 0, Math.PI / 2])); }
  const tough = []; for (const x of [-1.25, 0, 1.25]) { cabin.add(box(.8, .78, .08, DARK, [x, .3, 1.46], [-.2, 0, 0], .07)); for (const a of [-1, 1]) for (const b of [-1, 1]) { const m = mat(SILVER), q = box(.22, .22, .12, m, [x + a * .42, .3 + b * .4, 1.47 - (b > 0 ? .06 : -.05)], [-.2, 0, .78], .03); cabin.add(q); tough.push([m, q]); } }
  const g2 = group(cyl(.8, .16, CREAM, [0, 0, 0], [Math.PI / 2, 0, 0]), ring(.82, .1, metal('#d9b25a'), [0, 0, .08]), mesh(new THREE.RingGeometry(.42, .66, 32, 1, -.6, 1.3), hot(RED), [0, 0, .1], [0, 0, 0], false)), n2 = group(box(.08, .62, .05, DARK, [0, .26, 0], undefined, .02)); n2.position.z = .14; g2.add(n2); test.add(cabin, g2);
  const tower = (n, h, c) => { const g = new THREE.Group(); const L = [...Array(n)].map((_, i) => { const d = cyl(.95, h * .86, i % 2 ? c[0] : c[1], [0, h * (i + .5), 0]); g.add(d); return d; }); g.set = u => L.forEach((d, i) => { const v = seg(u * (n + 4), i, 4); d.visible = v > 0; d.position.y = h * (i + .5) + (1 - out(v)) * 3; }); return g; };
  const tall = tower(32, .165, [GOLD, '#ffd37a']), low = tower(3, .142, ['#1d6f78', '#2f98a0']); tall.position.set(-1.8, .25, 0); low.position.set(1.8, .25, 0); const plate = [-1.8, 1.8].map(x => box(2.6, .25, 2.4, DARK, [x, .12, 0])); test.add(tall, low, ...plate);

  // ---------- window seat ----------
  const seat = k.world({ bg: ['#1497a3', '#fff0cc'], size: 15, key: '#fff3da', keyPos: [3, 8, 14] });
  { const s = rrect(new THREE.Shape(), 6, 7, .1); s.holes.push(new THREE.Path().absellipse(0, .4, 1.5, 2.05, 0, Math.PI * 2, true)); const w = mesh(new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .16, bevelThickness: .12, bevelSegments: 5, curveSegments: 60 }), mat('#c9ad84'), [0, 3.6, -.5]); seat.add(w); const rim = ring(1, .1, '#a8855a', [0, 4, .16]); rim.scale.set(1.68, 2.22, 1); seat.add(rim, box(13, .3, .5, RED, [0, .75, .2]), box(2.6, 3.4, .6, TEAL, [-3.1, 1.2, 1.4], [0, .3, 0], .25), box(1.7, .9, .4, CREAM, [-3, 2.9, 1.75], [0, .3, 0], .15)); }
  const rider = k.person('#e0673c', [-1.55, -.9, 2.2], 1.65), sc = [...Array(8)].map((_, i) => { const c = cloud(0, 0, 0, .9 + rand(i) * .6, i % 2 ? '#fffaf0' : '#ffe3bd'); seat.add(c); return c; }), wing = slab([[0, 0], [2.6, 0], [4.2, 1.3], [3.3, 1.3]], .12, skin('#eef2f3')); wing.rotation.set(-1.1, 0, 0); wing.position.set(-1.6, 1.9, -5); seat.add(rider, wing);

  const flyBy = (t, sp = 1.4) => clouds.forEach((c, i) => { const z = -14 + ((rand(i) * 26 + t * sp * 2.2) % 26); c.position.set((i % 2 ? 1 : -1) * (2.4 + rand(i + 4) * 4), -3.4 - rand(i + 9) * 3 + (i % 4 === 0 ? 1 : 0), z - 6); });
  const shots = [
    { world: sky, sfx: [['passed', 'ding'], ['broke', 'boom'], ['apart', 'down']],
      cam: (t, p, at) => ({ p: [7 - p * 3, 5.5 - p * 1.5, 17 - p * 1.5], look: [0, .3, 0], fov: 36, shake: t > at('broke') ? .16 * (1 - seg(t, at('broke'), .7)) : 0 }),
      update: (t, p, { at, o }) => { flyBy(t); const b = at('broke') - .05, u = seg(t, b, 2.4), v = out(u) * 1.7; comet.rotation.set(.32 + Math.sin(t * .9) * .05, .62, .3); comet.position.set(0, .3 + Math.sin(t * 1.3) * .12, 0); comet.scale.setScalar(.84); roofCrack.set(u > 0 ? 0 : seg(t, at('1954') - .1, b - at('1954') + .05));
        comet.front.position.set(v * .55, -v * .55 * u, v * .2); comet.front.rotation.z = -v * .28; comet.back.position.set(-v * .5, v * .12, 0); comet.back.rotation.z = -v * .12;
        puffs.forEach((q, i) => { q.visible = u > 0 && u < 1; const a = rand(i) * 6.28, r = out(u) * (1 + rand(i + 3) * 1.3); q.position.set(Math.cos(a) * r, .3 + Math.sin(a) * r, .6 + rand(i + 8) * .6); q.scale.setScalar(Math.max(.01, (1 - u) * 1.5)); });
        o.big('1954', { from: at('1954') - .1, y: 300, size: 230, color: '#ffc22e' }); } },
    { world: high, into: 'whip', sfx: [['pumped', 'riser'], ['balloon', 'pop']],
      cam: (t, p) => ({ p: [-5 + p * 4.5, 5.4, 20.5 - p * 1.2], look: [0, 3.7, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const u = ease(seg(t, at('pumped') - .2, 1.2)), s = 1 + u * .13 + u * Math.sin(t * 7) * .008; shell.scale.set(s, s, 1); push.forEach((r, i) => { const v = pop(seg(t, at('pumped') - .1 + i * .04, .3)), d = 1.15 + .25 * Math.sin(t * 6); r.visible = v > .02; r.scale.setScalar(Math.max(.01, v * .75)); r.position.set(Math.cos(r.a) * d, Math.sin(r.a) * d * .9 + .1, .35); }); folk.forEach((q, i) => { q.rotation.z = Math.sin(t * 2 + i) * .04; }); slice.rotation.y = -.1 + p * .2; slice.position.y = 3.6 + Math.sin(t) * .08; lows.forEach((c, i) => c.position.set(-7 + ((i * 3.4 + t * 1.1) % 15), -1.2 - (i % 2) * .5, -5 - i % 2 * 2));
        o.big('8.25 PSI INSIDE', { from: at('pumped') - .1, y: 280, size: 170, color: '#ffc22e' }); } },
    { world: w3, into: 'whip', sfx: [['stretched', 'riser'], ['corners', 'zap']],
      cam: (t, p) => ({ p: [4 - p * 5, 4.6, 21 - p * 2], look: [0, 3.6, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const pull = Math.max(ease(seg(t, at('stretched') - .15, .5)) * (1 - ease(seg(t, at('relaxed') - .1, .5))), ease(seg(t, at('tight') - .1, .5)) * (.8 + .2 * Math.sin(t * 5))); sq.scale.set(1 + pull * .13, 1 - pull * .035, 1); sq.lines.forEach((d, i) => d.flow(t, .12 + pull * .1)); hots.forEach((h, i) => { const v = pull * (t > at('tight') - .2 ? 1 : .35); h.visible = v > .03; h.scale.setScalar(Math.max(.01, v * (1 + .1 * Math.sin(t * 11 + i)))); }); snaps.forEach(c => c.set(seg(t, at('spot') - .3, .6)));
        o.label('All the strain', [1.15 * 1.1, 4.75, .1], { from: at('squeeze') - .1, dx: 60, dy: -250, color: '#ffb08a' }); } },
    { world: hall, into: 'whip', sfx: [['tank', 'splash'], ['pumped', 'count']],
      cam: (t, p) => ({ p: [-5 + p * 6, 6.4, 22.5 - p * 1], look: [0, 3.9, 0], fov: 37 }),
      update: (t, p, { at, o }) => { gauge.visible = hose.visible = true; rip.set(0); rip2.set(0); jets.forEach(j => { j.visible = false; }); const f = at('pumped') - .3; const s = setTank(t, t < f ? 0 : (t - f) * 1.5); if (t < at('tank')) { const u = ease(seg(t, .1, at('tank') - .1)); tank.level(.3 + u * 3.65, t, .14); body.position.y = TB + 2.15; } o.label('Pressure', [-2.4, TB + 5.9, 1.7], { from: f, dx: 330, dy: -60, color: '#ffe0a0' }); } },
    { world: hall, into: 'glide', sfx: [['3000', 'count'], ['ripped', 'boom'], ['corner', 'splash']],
      cam: (t, p, at) => { const u = ease(seg(t, at('3000') + .6, 2.2)); return { p: [lerp(1, 4.2, u), lerp(6.4, 4.9, u), lerp(21.5, 13.2, u)], look: [lerp(0, 1.9, u), lerp(3.9, 3.35, u), 0], fov: 37, shake: t > at('ripped') ? .13 * (1 - seg(t, at('ripped'), .8)) : 0 }; },
      update: (t, p, { at, o }) => { const r = at('ripped') - .05, u = seg(t, r, .5), b = Math.min(t, r) * 2.2 + .5; setTank(t, t < r ? b : 0, u); gauge.visible = hose.visible = false; if (t >= r) body.scale.set(1, 1, 1); rip.set(u); rip2.set(seg(t, r + .15, .5)); jets.forEach((j, i) => { const c = 1 + rand(i) * .8, v = ((t - r) / c + rand(i + 3)) % 1; j.visible = t > r + rand(i + 3) * c * .4; j.position.set(2.4 + rand(i + 5) * .4 + (rand(i + 7) - .3) * v * 1.6, 3.2 - rand(i + 9) * .8 + v * 1.4, 1.5 + v * .55); j.scale.setScalar(Math.max(.01, (1 - v) * 1.2)); });
        o.count(1221, 3057, { from: .1, len: 1.7, y: 290, size: 220, label: 'flights, real and simulated' }); o.label('Hatch window', [1.95, 3.75, 1.4], { from: at('hatch') - .15, dx: -170, dy: -165, color: '#ffe0a0' }); } },
    { world: hangar, into: 'whip', sfx: [['weird', 'zap'], ['crack', 'tick'], ['antenna', 'ding']],
      cam: (t, p, at) => { const u = ease(seg(t, at('roof') - 1.2, 1.6)); return { p: [lerp(9, 1.6, u) - p * .6, lerp(9.5, 14.2, u), lerp(16, 8.2, u)], look: [0, lerp(1.6, 2.4, u), lerp(0, -.7, u)], fov: 37 }; },
      update: (t, p, { at, o }) => { const c = at('crack') - .1; rc.set(seg(t, c, 1.4)); rcb.set(seg(t, c + .3, 1.2)); const u = ease(seg(t, at('roof') - .4, 1)); hand.visible = u > 0; hand.position.set(lerp(6, .1, u) + Math.sin(t * 1.6) * .06, 4.3, lerp(3, 1.15, u)); hand.rotation.set(-1.05, 0, 0);
        o.label('Passenger window', [2.45, 1.75, 1.3], { from: at('real') - .1, until: at('roof') - .7, dx: -160, dy: -330, color: '#fff' }); o.label('Antenna window', [-.1, 3.4, .75], { from: at('antenna') - .1, dx: -230, dy: -270, color: '#ffe0a0' }); } },
    { world: test, into: 'whip', sfx: [['overpumped', 'riser'], ['toughened', 'ding'], ['16000', 'count'], ['1290', 'down']],
      cam: (t, p) => ({ p: [3.5 - p * 5, 5.8, 21.5 - p * .8], look: [0, 3.05, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const pu = at('overpumped') - .2, tg = at('toughened') - .1, sw = at('lasted') - .25, u = ease(seg(t, pu, 1)) * (1 - .8 * ease(seg(t, tg, .6))), gone = ease(seg(t, sw, .45)); cabin.position.set(0, 2.6 + gone * 11, 0); g2.position.set(0, 5.4 + gone * 11, .6); cabin.scale.set(1, 1 + u * .16, 1 + u * .16); n2.rotation.z = 1.7 - u * 2.9 + Math.sin(t * 30) * .04 * u; const v = seg(t, tg, .5); tough.forEach(([m, q], i) => { m.color.set(SILVER).lerp(new THREE.Color(GOLD), v); m.emissive.set(GOLD); m.emissiveIntensity = v * .35; q.scale.setScalar(1 + .35 * Math.sin(Math.PI * seg(t, tg + i * .02, .5))); });
        const on = t > sw; plate.forEach(q => { q.visible = on; }); tall.visible = low.visible = on; tall.set(seg(t, at('16000') - .15, 1.2)); low.set(seg(t, at('1290') - .1, .4));
        o.label('Tougher corners', [.42, 3.3, 1.5], { from: tg, until: sw, dx: 120, dy: 260, color: '#ffd98a' }); o.count(0, 16000, { from: at('16000') - .1, len: 1.1, y: at('16000') - .15 < t ? 290 : -400, size: 200, color: '#fff', label: 'test cabin' }); o.label('Elba jet: 1,290', [1.8, .8, .9], { from: at('1290') - .1, dx: 0, dy: -190, color: '#9fe8e4' }); } },
    { world: w8, into: 'whip', sfx: [['thicker', 'boom'], ['oval', 'ding']],
      cam: (t, p) => ({ p: [7 - p * 8, 4.8, 20 - p * 1], look: [0, 3.6, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const pull = .5 + .5 * Math.sin(t * 2.6); ov.scale.set(1 + pull * .035, 1 - pull * .01, 1); ov.lines.forEach(d => d.flow(t, .2)); o.big('NO CORNERS', { from: at('corners') - .5, y: 280, size: 180, color: '#ffc22e' }); } },
    { world: seat, into: 'whip', sfx: [['curve', 'ding']],
      cam: (t, p) => ({ p: [2.4 - p * 2.2, 4.6, 15 + p * 3], look: [0, 3.7, 0], fov: 37 }),
      update: (t, p) => { sc.forEach((c, i) => c.position.set(9 - ((rand(i) * 18 + t * 2.4) % 18), 1.6 + rand(i + 4) * 4.2, -8 - rand(i + 7) * 5)); rider.rotation.z = -.05 + Math.sin(t * 1.4) * .03; } },
  ];
  shots.thumb = { shot: 5, t: 6.6 };
  return shots;
};
