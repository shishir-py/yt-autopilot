// The greedy cup and the toilet: a Greek trick cup soaks its drinker, is cut open, siphons itself dry; then a toilet cut in half does the same with cups, a bucket and a tank.
export default k => {
  const { box, cyl, ball, ring, mat, metal, glow, glass, group, curve, pipe, stream, mesh, move, seg, out, ease, pop, rand, lerp, clamp, slab, THREE } = k;
  const CLAY = '#d9713a', BLACK = '#231a1c', WINE = '#a3174f', PORC = '#f3efe9', SHADE = '#b9b4c4', AQUA = '#1fa7d8', PINK = '#ff9fbd', SUN = '#ffc22e';
  const flat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, side: THREE.DoubleSide });

  // ---------- the cup. Bowl bottom at y 0, rim at y 1.75, foot at y -1 ----------
  const R = 1.5, BEND = 1.13, OUTER = [[0, -1], [.85, -1], [.88, -.9], [.42, -.76], [.4, -.5], [.6, -.3], [1.35, -.12], [1.63, .25], [1.66, 1.2], [1.72, 1.75]], INNER = [[1.6, 1.75], [R, 1.2], [R, .1], [1.42, .02], [0, .02]];
  const lathe = (pts, m, a = 0, b = Math.PI * 2) => mesh(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), 72, a, b), m);
  const at2 = y => { for (let i = 0; i < OUTER.length - 1; i++) { const [a, b] = [OUTER[i], OUTER[i + 1]]; if (y >= b[1] - 1e-9 && b[1] < a[1]) continue; if (y >= a[1] && y <= b[1]) return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])); } return 1.6; };
  const shellOf = (a, b) => { const c = mat(CLAY, { side: THREE.DoubleSide, roughness: .42 }), d = mat(BLACK, { side: THREE.DoubleSide, roughness: .3 }), g = group(lathe([...OUTER, ...INNER], c, a, b));
    const band = (y0, y1) => g.add(lathe([0, .25, .5, .75, 1].map(u => { const y = lerp(y0, y1, u); return [at2(y) + .012, y]; }), d, a, b)); band(1.5, 1.72); band(.42, .52); band(-.98, -.88);
    const n = 26; for (let i = 0; i < n; i++) { const q = a + (i + .5) / n * (Math.PI * 2); if (q > a + b - .05) continue; const r = at2(1) + .012, h = group(box(.2, .05, .03, d, [0, .2, 0], undefined, .005), box(.05, .4, .03, d, [-.09, .01, 0], undefined, .005), box(.2, .05, .03, d, [0, -.18, 0], undefined, .005), box(.05, .22, .03, d, [.09, -.08, 0], undefined, .005), box(.1, .05, .03, d, [.04, .03, 0], undefined, .005)); h.position.set(Math.sin(q) * r, 1, Math.cos(q) * r); h.rotation.y = q; g.add(h); }
    return g; };
  const handles = () => group(...[-1, 1].map(s => pipe(curve([[s * 1.6, .75, 0], [s * 2.05, .85, 0], [s * 2.25, 1.3, 0], [s * 1.95, 1.55, 0], [s * 1.68, 1.4, 0]]), .1, mat(BLACK, { roughness: .3 }))));
  const HALF = [Math.PI / 2, Math.PI];
  const post = (a, b) => lathe([[.46, 0], [.46, 1.1], [.4, 1.3], [.22, 1.42], [.01, 1.45]], mat('#c05e2c', { side: THREE.DoubleSide }), a, b);
  const BENT = curve([[-.21, .06, 0], [-.21, .5, 0], [-.21, .9, 0], [-.13, 1.08, 0], [0, 1.15, 0], [.13, 1.08, 0], [.21, .9, 0], [.21, .4, 0], [.21, -.4, 0], [.21, -1.02, 0]]);
  // a tube of which only the part from u0 to u1 is drawn
  const part = (c, r, m) => { const N = 120, o = mesh(new THREE.TubeGeometry(c, N, r, 16, false), m, [0, 0, 0], [0, 0, 0], false); o.show = (a, b) => { const i = Math.round(clamp(a) * N), j = Math.round(clamp(b) * N); o.visible = j > i; o.geometry.setDrawRange(i * 96, (j - i) * 96); }; return o; };
  const cutCup = () => {
    const g = group(shellOf(...HALF)), face = new THREE.Shape(), c = mat('#f09a5e');
    [...OUTER, ...INNER].forEach(([x, y], i) => i ? face.lineTo(x, y) : face.moveTo(x, y)); for (const s of [1, -1]) { const f = mesh(new THREE.ShapeGeometry(face), new THREE.MeshStandardMaterial({ color: '#f09a5e', side: THREE.DoubleSide, roughness: .6 }), [0, 0, .004]); f.scale.x = s; g.add(f); }
    const pf = slab([[-.46, .02], [.46, .02], [.46, 1.1], [.4, 1.3], [.22, 1.42], [-.22, 1.42], [-.4, 1.3], [-.46, 1.1]], .05, '#f09a5e', [0, 0, .03]); g.add(post(...HALF), pf);
    const bore = pipe(BENT, .125, flat('#40202a')); bore.scale.z = .3; bore.position.z = .03; const inlet = mesh(new THREE.PlaneGeometry(.3, .17), flat('#40202a'), [-.33, .13, .06], [0, 0, 0], false); g.add(bore, inlet);
    const wp = part(BENT, .1, flat('#ff4d88')); wp.scale.z = .3; wp.position.z = .065; g.add(wp); const guide = part(BENT, .055, flat(SUN)); guide.scale.z = .4; guide.position.z = .1; g.add(guide);
    // wine in the bowl: half a drum plus its flat cut face, on both sides of the post
    const body = mesh(new THREE.CylinderGeometry(R - .02, R - .02, 1, 60, 1, false, Math.PI / 2, Math.PI), mat(WINE, { roughness: .2 })), top = mesh(new THREE.CircleGeometry(R - .02, 60, 0, Math.PI), mat('#d8417a', { roughness: .15 }), [0, 0, 0], [-Math.PI / 2, 0, 0], false), faces = [-1, 1].map(s => mesh(new THREE.PlaneGeometry(R - .48, 1), flat('#b81d5a'), [0, 0, .008], [0, 0, 0], false)); faces.forEach((f, i) => { f.position.x = (i ? 1 : -1) * (R + .44) / 2; }); g.add(body, top, ...faces);
    g.set = (L, siphon = 0, sip0 = 0) => { const h = Math.max(.01, L - .03); body.scale.y = h; body.position.y = .03 + h / 2; top.position.y = .035 + h; faces.forEach(f => { f.scale.y = h; f.position.y = .03 + h / 2; }); const on = L > .06; body.visible = top.visible = on; faces.forEach(f => { f.visible = on; }); siphon > 0 ? wp.show(sip0, .25 + siphon * .75) : wp.show(0, on ? clamp((Math.min(L, 1.15) - .06) / 1.09) * .33 : 0); };
    g.guide = guide; g.add(handles()); return g;
  };
  const frontHalf = () => group(shellOf(-Math.PI / 2, Math.PI));

  // seated figure: feet at y 0, lap at y 1.35
  const sitter = (c, skin = '#ffd2a8') => { const m = mat(c), g = group(cyl(.62, 1.9, m, [0, 2.1, -.5], undefined, .34), ball(.36, m, [0, 3.05, -.5]), ball(.56, skin, [0, 3.72, -.5]));
    for (const s of [-1, 1]) g.add(cyl(.27, 1.5, m, [s * .4, 1.35, .25], [Math.PI / 2, 0, 0]), ball(.27, m, [s * .4, 1.35, 1]), cyl(.2, 1.25, skin, [s * .4, .66, 1]), box(.32, .16, .6, '#7a4a2b', [s * .4, .08, 1.12], undefined, .06), ball(.055, BLACK, [s * .2, 3.78, .02])); return g; };

  // ---------- set 1: Greek terrace ----------
  const terr = k.world({ bg: ['#2438a0', '#9db8ff'], floor: '#a98f86', size: 16, key: '#fff0d6', keyPos: [6, 13, 13] });
  const column = (x, z, h) => { const g = group(box(1.7, .3, 1.7, '#e4dccf', [0, .15, 0]), cyl(.62, h, '#efe8dc', [0, h / 2 + .3, 0], undefined, .54), box(1.6, .4, 1.6, '#e4dccf', [0, h + .5, 0])); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; g.add(cyl(.05, h, '#c9bfae', [Math.cos(a) * .6, h / 2 + .3, Math.sin(a) * .6], undefined, .045)); } g.position.set(x, 0, z); return g; };
  terr.add(column(-4, -5, 9), column(4, -5, 9), box(12, 1, 2, '#e4dccf', [0, 10.3, -5]), box(3, 1, 1.4, '#cdbfa9', [0, .5, -.8]), box(3.2, .16, 1.6, '#e4dccf', [0, 1.02, -.8]));
  const guest = sitter('#f5f0e2'), wreath = ring(.5, .07, '#4c9a4a', [0, 3.95, -.5], [Math.PI / 2, 0, 0]); guest.add(wreath, box(.2, 1.9, .06, '#7a2bbd', [-.2, 2.2, .1], [-.13, 0, .3], .02)); guest.scale.setScalar(1.22); terr.add(guest);
  const whole = group(shellOf(0, Math.PI * 2), handles(), post(0, Math.PI * 2)), wtop = mesh(new THREE.CircleGeometry(1.5, 60), mat('#c22c65', { roughness: .15 }), [0, 0, 0], [-Math.PI / 2, 0, 0], false); whole.add(wtop); terr.add(whole);
  const jugP = [[.02, 0], [.45, 0], [.8, .7], [.72, 1.4], [.3, 1.8], [.28, 2.2], [.42, 2.35]], amph = group(lathe(jugP, mat(CLAY, { side: THREE.DoubleSide })), lathe(jugP.slice(1, 4).map(([a, b]) => [a + .01, b]), mat(BLACK, { side: THREE.DoubleSide, roughness: .3 })), pipe(curve([[.7, 1.3, 0], [1.05, 1.7, 0], [.7, 2.15, 0], [.32, 2.15, 0]]), .07, BLACK)); terr.add(amph);
  const pour = stream(curve([[1.05, 4.7, 1.9], [.8, 4.65, 1.9], [.62, 4.1, 1.9], [.6, 3, 1.9]]), 60, .1, flat(WINE), .04), gush = [...Array(110)].map((_, i) => { const b = ball(.09 + rand(i) * .1, flat(i % 3 ? WINE : '#e0467f')); b.castShadow = false; terr.add(b); return b; }); terr.add(pour);
  const stain = [-.4, .4].map(x => { const s = cyl(.35, 1.35, WINE, [x * 1.22, 1.66, .5], [Math.PI / 2, 0, 0]); terr.add(s); return s; });

  // ---------- set 2: the cup, cut ----------
  const lab = k.world({ bg: ['#1d2f8f', '#7f9ff5'], floor: '#4b67cf', size: 15, key: '#fff2dc', keyPos: [4, 10, 14] });
  const CS = 1.72, CY = 3.1, cc = cutCup(), fh = frontHalf(); cc.scale.setScalar(CS); fh.scale.setScalar(CS); cc.position.y = CY; lab.add(cc, fh);
  const stand = ring(1.5, .13, metal('#e6b84a'), [0, CY - CS + .02, 0], [Math.PI / 2, 0, 0]); lab.add(stand, ...[0, 1, 2].map(i => { const a = i * 2.09 + .5; return cyl(.09, CY - CS, metal('#e6b84a'), [Math.cos(a) * 1.5, (CY - CS) / 2, Math.sin(a) * 1.5]); }));
  const inP = stream(curve([[-1.5, 9.5, .1], [-1.5, 7.5, .1], [-1.5, CY + .3, .1]]), 60, .12, flat('#c93068'), .05), dripC = curve([[.21 * CS, CY - CS, .1], [.21 * CS, .8, .1], [.21 * CS, 0, .1]]), outP = stream(dripC, 50, .13, flat('#e0467f'), .07), outTube = pipe(dripC, .17, mat(WINE, { roughness: .2 })); lab.add(inP, outP, outTube);
  const puddle = cyl(1, .05, mat(WINE, { roughness: .15 }), [.3, .03, .3]); lab.add(puddle);

  // ---------- the toilet, cut in half (side view, bowl on the left) ----------
  const TRAP = curve([[-.75, .95, 0], [-.1, .56, 0], [.5, .9, 0], [.92, 1.62, 0], [1.35, 2, 0], [1.78, 1.62, 0], [1.88, .8, 0], [1.88, -.45, 0]]), HWT = .34, N = 60;
  const edge = [1, -1].map(s => [...Array(N + 1)].map((_, i) => { const u = i / N, p = TRAP.getPointAt(u), d = TRAP.getTangentAt(u); return [p.x - d.y * HWT * s, p.y + d.x * HWT * s]; })), UP = edge[0], LO = edge[1];   // upper and lower wall of the trapway
  const PEAK = UP.reduce((m, q, i) => (q[1] > UP[m][1] ? i : m), 0), WEIR = LO[PEAK][1], fr = [[-2.55, 3.02], [-2.42, 2.45], [-1.9, 1.7], [-1.3, 1]], bk = [[.16, 3.02], [.12, 2.4], [-.08, 1.75]];
  const bowlPoly = [...fr, LO[0], UP[0], ...[...bk].reverse()], trapPoly = (a, b) => [...UP.slice(a, b + 1), ...LO.slice(a, b + 1).reverse()];
  const clip = (P, y) => { const r = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], A = a[1] <= y, B = b[1] <= y; if (A) r.push(a); if (A !== B) { const u = (y - a[1]) / (b[1] - a[1]); r.push([lerp(a[0], b[0], u), y]); } }); return r; };
  const FRONT = [[-2.95, 3.12], [-2.9, 2.6], [-2.4, 1.6], [-1.75, .8], [-1.35, .3], [-1.45, 0], [1.54, 0]], BACK = [[2.22, 0], [2.6, 0], [2.6, 1.2], [2.35, 2.2], [2.45, 3.12], [.16, 3.12]];
  const toilet = () => {
    const g = new THREE.Group(), P = mat(PORC, { roughness: .28 }), D = 1.0, loEnd = LO.filter(q => q[1] > 0), upEnd = UP.filter(q => q[1] > 0);
    g.add(slab([...FRONT, ...[...loEnd].reverse(), ...[...fr].reverse(), [-2.55, 3.12]], D, P), slab([...bk, ...upEnd, ...BACK], D, P)); g.add(slab([...FRONT, ...BACK], .8, mat(SHADE), [0, 0, -D]));
    const rim = box(2.95, .22, 2, P, [-1.42, 3.2, -1], undefined, .1); rim.position.z = -1.05; g.add(rim); const drain = mesh(new THREE.CylinderGeometry(.42, .42, 1.1, 40, 1, true), mat('#77707f', { side: THREE.DoubleSide }), [1.88, -.5, -.5]); g.add(drain);
    const W = mat(AQUA, { roughness: .18 }), wb = new THREE.Mesh(new THREE.BufferGeometry(), W), wt = new THREE.Mesh(new THREE.BufferGeometry(), W), surf = box(1, .05, .92, flat('#a9ecff'), [0, 0, -.5], undefined, .01); g.add(wb, wt, surf);
    const setP = (m, pts) => { m.geometry.dispose(); if (pts.length < 3) { m.visible = false; return; } m.visible = true; const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); m.geometry = new THREE.ExtrudeGeometry(s, { depth: .9, bevelEnabled: false }); m.position.z = -.95; };
    // full: 0 = normal, up to 1 = trapway filled all the way to the drain; from: where air has reached
    g.set = (L, full = 0, from = 0) => { const c = clip(bowlPoly, L); setP(wb, c); if (full > 0) setP(wt, trapPoly(Math.round(from * N), Math.max(Math.round(from * N) + 1, Math.round(lerp(PEAK, N, full))))); else setP(wt, clip(trapPoly(0, PEAK), Math.min(L, WEIR + .001))); const xs = c.filter(q => Math.abs(q[1] - L) < 1e-6).map(q => q[0]), a = Math.min(...xs), b = Math.max(...xs); surf.visible = xs.length > 1; if (surf.visible) { surf.scale.x = Math.max(.01, b - a); surf.position.set((a + b) / 2, L, -.5); } };
    const guide = part(TRAP, .07, flat('#ff3f7f')); guide.position.z = .06; g.add(guide); g.guide = guide; return g;
  };
  const tiles = (w, a, b) => { for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) w.add(box(1.36, .1, 1.36, (i + j) % 2 ? a : b, [(i - 4) * 1.4, -.06, -5 + j * 1.4], undefined, .02)); };
  const bath = k.world({ bg: ['#ff8fb4', '#ffd9e2'], size: 15, key: '#fff4ea', keyPos: [-4, 11, 14] });
  for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) bath.add(box(1.22, 1.22, .1, (i * 3 + j) % 5 ? '#f58bae' : '#f79dbb', [(i - 5.5) * 1.28, -.2 + j * 1.28, -5], undefined, .04)); bath.add(box(16, .22, .4, BLACK, [0, 7.05, -4.9]));
  const pit = box(8.4, 1.5, 2.4, '#5b3c55', [0, -.95, -1.35]), fl = box(8.4, .18, 2.6, BLACK, [0, -.1, -1.5]); bath.add(pit, fl); const T = toilet(); bath.add(T); { const f = slab([...FRONT, ...BACK], .95, mat(PORC, { roughness: .28 })); T.front = group(f, box(2.95, .22, 1, PORC, [-1.42, 3.2, -.5], undefined, .1)); bath.add(T.front); }
  const flow = stream(TRAP, 70, .07, flat('#d5f7ff'), .13), tric = stream(new THREE.CatmullRomCurve3([PEAK - 6, PEAK, PEAK + 5, PEAK + 12, N].map(i => new THREE.Vector3(LO[i][0] + .03, LO[i][1] + .06, 0))), 40, .075, flat('#1b8fc4'), .03); flow.position.z = .02; tric.position.z = -.25; bath.add(flow, tric);
  const mug = group(mesh(new THREE.CylinderGeometry(.48, .4, .85, 40, 1, true), mat('#ffcf3d', { side: THREE.DoubleSide }), [0, .42, 0]), cyl(.4, .06, '#ffcf3d', [0, .03, 0]), ring(.27, .07, '#ffcf3d', [.62, .45, 0])), mugW = cyl(.43, .05, AQUA, [0, .7, 0]); mug.add(mugW); bath.add(mug); const mugS = stream(curve([[-1.75, 4.55, -.5], [-1.95, 4.3, -.5], [-2, 3.4, -.5], [-1.9, 1.7, -.5]]), 40, .09, flat('#1b8fc4'), .05); bath.add(mugS);
  const pail = group(mesh(new THREE.CylinderGeometry(1.15, .85, 1.9, 48, 1, true), mat('#7a3fd0', { side: THREE.DoubleSide, roughness: .35 }), [0, 0, 0]), cyl(.85, .08, '#6431b3', [0, -.93, 0]), ring(1.15, .07, '#9a66ea', [0, .95, 0], [Math.PI / 2, 0, 0])), pailW = cyl(1.05, .05, AQUA, [0, .6, 0]); pail.add(pailW); bath.add(pail); const dump = stream(curve([[-.6, 5.3, -.5], [-1.35, 5.1, -.5], [-1.6, 4.2, -.5], [-1.6, 2, -.5]]), 220, .16, flat('#2bb0e0'), .26); bath.add(dump);
  // cistern
  const tank = group(box(2.3, 2.5, .15, SHADE, [0, 1.25, -1.7]), ...[-1.12, 1.12].map(x => box(.14, 2.5, 1.7, PORC, [x, 1.25, -.85])), box(2.38, .14, 1.7, PORC, [0, .07, -.85]), box(2.6, .24, 1.95, PORC, [0, 2.62, -.85], undefined, .1), box(.12, .12, .5, metal(), [-1.25, 2.1, -.2]), box(.5, .12, .12, metal(), [-1.42, 2.1, .02])); const tw = k.water(2.1, 1.5, [-1.05, .14, -.05], AQUA, .92), fball = ball(.26, '#ff7a3d', [.55, 0, -.3]), flap = cyl(.3, .12, '#d0343f', [-.5, .2, -.4]), chain = box(.04, 1.6, .04, metal('#e6b84a'), [-.5, 1.1, -.4]); tank.add(tw, fball, flap, chain); tank.position.set(1.35, 3.12, 0); bath.add(tank);
  const fall = stream(curve([[.85, 3.35, -.3], [.4, 3.15, -.25], [-.1, 3.0, -.25], [-.5, 2.3, -.3], [-.9, 1.5, -.3]]), 150, .12, flat('#2bb0e0'), .13); bath.add(fall);
  const air = [...Array(26)].map((_, i) => { const b = ball(.09 + rand(i) * .12, flat('#ffffff', .9)); b.castShadow = false; bath.add(b); return b; });
  const reset = () => { flow.visible = tric.visible = mug.visible = mugS.visible = pail.visible = dump.visible = tank.visible = fall.visible = T.front.visible = false; air.forEach(b => { b.visible = false; }); T.guide.show(0, 0); };

  // ---------- set 4: the throne ----------
  const loo = k.world({ bg: ['#ff8fb4', '#ffe1e8'], floor: '#f3a9c0', size: 15, key: '#fff4ea', keyPos: [6, 12, 13] }); tiles(loo, '#fff3f0', BLACK);
  const throne = group(shellOf(0, Math.PI * 2), handles()); throne.scale.setScalar(1.3); throne.position.set(0, 1.3, 0); const user = sitter('#27a06b'), seat = ring(1.75, .24, '#fff8f0', [0, 3.62, 0], [Math.PI / 2, 0, 0]); seat.scale.z = .6; user.position.set(0, 2.35, .7); const paper = group(box(1.7, 1.2, .05, '#fffdf3', [0, 0, 0], undefined, .01), ...[0, 1, 2, 3].map(i => box(1.3, .07, .06, '#9a8f8f', [0, .35 - i * .22, .01], undefined, .01))); const cis = group(box(2.8, 2.2, 1.1, PORC, [0, 0, 0], undefined, .15), box(3, .25, 1.3, PORC, [0, 1.2, 0], undefined, .1), box(.6, .14, .14, metal('#e6b84a'), [-1, .7, .65])); cis.position.set(0, 5.2, -2); const back = group(cis, box(.7, 4.2, .5, PORC, [0, 2, -2.1])); loo.add(throne, seat, user, paper, back);
  const drops = [...Array(24)].map((_, i) => { const b = ball(.1, flat(AQUA)); b.castShadow = false; loo.add(b); return b; });

  const mid = { fov: 37 };
  const shots = [
    { world: terr, sfx: [['fill', 'riser'], ['dumps', 'splash'], ['lap', 'down']],
      cam: (t, p) => ({ p: [4.5 - p * 3.5, 6.4 - p * .6, 18 - p * 1.8], look: [0, 3.3, 0], fov: 37 }),
      update: (t, p, { at }) => { const d = at('dumps') - .1, L = t < d ? lerp(.5, 1.6, ease(seg(t, 0, d))) : lerp(1.6, .1, ease(seg(t, d, 1.5))), cy = 2.62; whole.position.set(0, cy, 1.9); whole.rotation.z = Math.sin(t * 1.5) * .03; whole.scale.setScalar(.72); wtop.position.y = L; wtop.scale.setScalar(L < .35 ? .9 : 1);
        const pu = 1 - ease(seg(t, d - .1, .4)); amph.position.set(3.05 + (1 - pu) * 3, 3.75, 1.9); amph.rotation.z = 1.15; pour.visible = pu > .6; pour.flow(t, 1.3); const go = t > d + .1; gush.forEach((b, i) => { const v = ((t - d) * 1.5 + rand(i)) % 1; b.visible = go && t - d > rand(i) * .5; const a = rand(i + 4) * 6.28, r = v < .45 ? .12 : .12 + (v - .45) * 2.8 * rand(i + 9); b.position.set(Math.cos(a) * r, v < .45 ? lerp(cy - .7, 1.95, v / .45) : 1.95 + Math.sin((v - .45) / .55 * 3.14) * .5 - (v - .45) * 1.6, 1.9 + Math.sin(a) * r * .6); }); stain.forEach(s => { const v = seg(t, d + .25, .9); s.visible = v > 0; s.scale.set(1.02, Math.max(.01, v), 1.02); });
        guest.rotation.z = t > d ? Math.sin(t * 22) * .035 : 0; } },
    { world: lab, into: 'whip', sfx: [['cut', 'zap'], ['up', 'tick'], ['over', 'tick'], ['down', 'down']],
      cam: (t, p, at) => { const u = ease(seg(t, at('bent') - .6, 1.4)); return { p: [lerp(-5, .6, u) + p, lerp(6.4, 5.2, u), lerp(21, 17.5, u)], look: [0, lerp(3.4, 4.1, u), 0], ...mid }; },
      update: (t, p, { at, o }) => { const u = ease(seg(t, at('open') - .15, .9)); fh.visible = u < 1; fh.position.set(u * -9, CY + u * .5, u * 5); fh.rotation.y = -u * .8; cc.set(0); outP.visible = inP.visible = outTube.visible = puddle.visible = false; const a = at('up') - .1, b = at('over'), c = at('down'); const g = seg(t, a, b - a) * .3 + seg(t, b, c - b) * .15 + seg(t, c, .5) * .55; cc.guide.show(0, g); o.label('Hidden pipe', [.1, CY + 1.4 * CS, .1], { from: at('hidden') - .1, until: a - .1, dx: 220, dy: -300, color: '#ffd98a' }); } },
    { world: lab, into: 'glide', sfx: [['past', 'riser'], ['tips', 'pop'], ['dragging', 'splash']],
      cam: (t, p) => ({ p: [-1.6 + p * 2.6, 5.5, 21 - p * 1.2], look: [0, 3.7, 0], ...mid }),
      update: (t, p, { at, o }) => { fh.visible = false; cc.guide.show(0, 0); const h = at('pour') - .1, s = at('tips') - .05, L = t < h ? lerp(.15, .85, ease(seg(t, .1, 1.3))) : t < s ? lerp(.85, 1.3, seg(t, h, s - h)) : lerp(1.3, .85, seg(t, s + .2, 2)), si = seg(t, s, .4); cc.set(L, si); const po = (t < 1.4) || (t > h && t < s + .1); inP.visible = po; inP.flow(t, 1.4); outP.visible = outTube.visible = si >= 1; outP.flow(t, 1.5); const v = seg(t, s + .5, 2.5); puddle.visible = v > 0; puddle.scale.set(.3 + v * 1.8, 1, .3 + v * 1.2);
        o.label('Top of the bend', [0, CY + BEND * CS + .1, .1], { from: at('bend') - .15, dx: 230, dy: -190, color: '#ffd98a' }); o.big('SAFE', { from: at('nothing') - .1, until: h, y: 290, size: 190, color: '#fff' }); o.big('TOO HIGH', { from: at('past') - .1, y: 290, size: 190, color: SUN }); } },
    { world: lab, into: 'glide', sfx: [['siphon', 'ding'], ['empty', 'down']],
      cam: (t, p) => ({ p: [2.4 - p * 1.2, 5.2, 20 - p * 2], look: [0, 3.6, 0], ...mid }),
      update: (t, p, { at, o }) => { fh.visible = false; inP.visible = false; cc.guide.show(0, 0); const e = at('empty') + .1, L = lerp(.85, .05, seg(t, 0, e)); cc.set(L, t < e + .1 ? 1 : 0); outP.visible = outTube.visible = t < e + .1; outP.flow(t, 1.7); puddle.visible = true; puddle.scale.set(2.1 + p * .7, 1, 1.5 + p * .4); o.big('SIPHON', { from: at('siphon') - .15, y: 290, size: 220, color: SUN }); } },
    { world: bath, into: 'whip', sfx: [['cut', 'zap'], ['bent', 'ding']],
      cam: (t, p) => ({ p: [-6 + p * 6.4, 4.8 - p * .6, 20 - p * 2], look: [-.1, 2.7, 0], ...mid }),
      update: (t, p, { at, o }) => { reset(); tank.visible = true; tw.level(1.9, t, .05); fball.position.y = 2.05; flap.position.y = .2; const u = ease(seg(t, at('cut') + .1, .9)); T.front.visible = u < 1; T.front.position.set(-u * 9, u, .95 + u * 5); T.set(WEIR); T.guide.show(0, seg(t, at('same') - .1, .8)); o.label('Bent pipe', [1.35, 2.35, .1], { from: at('bent') - .1, dx: 60, dy: -420, color: '#ffd98a' }); } },
    { world: bath, into: 'glide', sfx: [['25', 'count'], ['never', 'down']],
      cam: (t, p) => ({ p: [-3 + p * 4.5, 4.6, 19.5 - p * 2], look: [-.2, 3.15, 0], ...mid }),
      update: (t, p, { at, o }) => { reset(); mug.visible = true; const c = (t * 1.6) % 1, tip = ease(seg(c, .1, .25)) * (1 - ease(seg(c, .75, .25))); mug.position.set(-1.05, 4.3 + (1 - tip) * .3, -.5); mug.rotation.z = tip * 1.75; mugW.visible = c < .3; mugS.visible = tip > .6; mugS.flow(t, 1.6); T.set(WEIR + .07 * tip); tric.visible = true; tric.flow(t, .9); o.count(0, 25, { from: at('25') - .6, len: 2.6, y: 290, size: 220, label: 'cups. No flush.' }); o.label('Just trickles', [1.75, 1.45, 0], { from: at('trickles') - .15, dx: -60, dy: 330, color: '#bff0ff' }); } },
    { world: bath, into: 'glide', sfx: [['dump', 'splash'], ['flushes', 'boom']],
      cam: (t, p, at) => ({ p: [2 - p * 3, 5, 20 - p * 2], look: [-.1, 3.35, 0], ...mid, shake: .06 * seg(t, at('dump'), .3) * (1 - seg(t, at('flushes') + 1, .8)) }),
      update: (t, p, { at, o }) => { reset(); const d = at('dump') - .1, f = at('once') + .1, u = ease(seg(t, d, .5)); pail.visible = true; pail.position.set(.35, 5.75 + (1 - u) * .4, -.5); pail.rotation.z = u * 1.75; pailW.visible = u < .5; dump.visible = t > d + .2 && t < f + .6; dump.flow(t, 1.5, 0, 1); const L = t < f ? lerp(WEIR, 2.55, seg(t, d + .3, f - d - .3)) : lerp(2.55, .82, ease(seg(t, f, 1.9))), full = seg(t, f - .45, .45), e = f + 1.8; T.set(L, t < e + .4 ? Math.max(.001, full) : 0, 0); flow.visible = full >= 1 && t < e + .3; flow.flow(t, 1.1); o.big('2 GALLONS', { from: at('2') - .1, until: at('flushes') - .15, y: 290, size: 190, color: '#fff' }); o.big('FLUSH', { from: at('flushes') - .1, y: 290, size: 230, color: SUN }); } },
    { world: bath, into: 'glide', sfx: [['tank', 'pop'], ['dropped', 'splash'], ['bend', 'ding']],
      cam: (t, p) => ({ p: [-2.5 + p * 4, 5.4, 20.5 - p * 2], look: [0, 3.2, 0], ...mid }),
      update: (t, p, { at, o }) => { reset(); const a = ease(seg(t, .05, .5)); tank.visible = true; tank.position.y = 3.12 + (1 - a) * 6; const d = at('dropped') - .15, u = ease(seg(t, d, 1.1)); tw.level(lerp(1.9, .12, u), t, .06); fball.position.y = lerp(2.05, .4, u); flap.position.y = .2 + .5 * ease(seg(t, d - .2, .2)); chain.position.y = 1.1 + .5 * ease(seg(t, d - .2, .2)); fall.visible = u > 0 && u < 1; fall.flow(t, 1.4); const full = seg(t, at('fills') - .3, .5), L = full < 1 ? lerp(WEIR, 2.35, seg(t, d + .2, at('fills') - d)) : lerp(2.35, 1.6, seg(t, at('fills') + .2, 1)); T.set(L, full); flow.visible = full >= 1; flow.flow(t, 1.1); T.guide.show(0, 0); o.big('1.6 GALLONS', { from: at('16') - .1, y: 270, size: 180, color: SUN }); } },
    { world: bath, into: 'glide', sfx: [['air', 'pop'], ['gurgle', 'count']],
      cam: (t, p) => ({ p: [.8 - p * .8, 3, 13.5 - p * 2], look: [.35, 1.75, 0], ...mid }),
      update: (t, p, { at, o }) => { reset(); tank.visible = true; tank.position.y = 3.12; tw.level(.12 + p * .5, t, .05); fball.position.y = .4 + p * .5; flap.position.y = .2; chain.position.y = 1.1; const b = at('breaks') + .1, s = ease(seg(t, at('air') - .2, b - at('air') + .2)); T.set(lerp(1.15, .8, s), t < b ? 1 : 0, 0); flow.visible = t < b; flow.flow(t, .7); air.forEach((q, i) => { const v = (t * .55 + rand(i)) % 1; q.visible = t > at('air') - .3 + rand(i) * .5 && v < .02 + .98 * seg(t, at('air') - .3, 1); const P = TRAP.getPointAt(v * .75); q.position.set(P.x + (rand(i + 5) - .5) * .35, P.y + (rand(i + 8) - .5) * .35, .05); q.scale.setScalar(.8 + .3 * Math.sin(t * 15 + i)); }); o.label('Air', [.1, .8, .1], { from: at('air') - .1, dx: -230, dy: -330, color: '#fff' }); } },
    { world: loo, into: 'whip', sfx: [['trick', 'pop'], ['sit', 'ding']],
      cam: (t, p) => ({ p: [6.5 - p * 6, 5.4, 20 + p * 1], look: [0, 3.7, 0], ...mid }),
      update: (t, p) => { user.rotation.z = Math.sin(t * 1.6) * .025; paper.position.set(0, 4.55 + Math.sin(t * 1.6) * .04, 2.6); paper.rotation.set(-.25, 0, Math.sin(t * 1.2) * .04); drops.forEach((b, i) => { const v = (t * 1.2 + rand(i)) % 1; b.position.set((rand(i + 3) - .5) * .5, lerp(.25, 0, v), 1 + v * 1.2 * rand(i + 6)); b.scale.setScalar(1 - v); }); } },
  ];
  shots.thumb = { shot: 6, t: 1.75 };
  return shots;
};
