// Login codes with no signal: a plane cabin at night, an opened phone, twin keys, two second-counters, a code grinder.
export default k => {
  const { box, cyl, ball, ring, mat, metal, glow, glass, group, curve, stream, move, seg, out, ease, pop, rand, sign, slab, THREE } = k;
  const VIO = '#7c4dff', CY = '#35e6ff', LIME = '#c6ff3d', PINK = '#ff4f8b';

  // ---------- digits: ten shared textures, so any display can show any number ----------
  const digitSet = (color, bg) => [...Array(10)].map((_, i) => sign(String(i), { w: .8, h: 1, size: .95, color, bg }).material);
  const lit = digitSet('#0c1030', '#c6ff3d'), dark = digitSet('#eaf2ff', '#1b2150'), plain = digitSet('#35e6ff', '#0d1236');
  [lit, dark, plain].forEach((s, i) => s.forEach(m => { m.emissive = new THREE.Color('#fff'); m.emissiveMap = m.map; m.emissiveIntensity = [.35, .3, .7][i]; }));
  const panel = (n, w, gap = 0, mats = lit) => {                 // row of n digits; .set('482913')
    const h = w * 1.25, step = w * 1.12, g = new THREE.Group();
    const cells = [...Array(n)].map((_, i) => { const x = (i - (n - 1) / 2) * step + (gap ? (i < n / 2 ? -gap : gap) : 0); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mats[0]); m.position.set(x, 0, .1); g.add(box(w * 1.06, h * 1.05, .16, '#0a0d24', [x, 0, 0], undefined, .05), m); return m; });
    g.set = (s, m = mats) => cells.forEach((c, i) => { c.material = m[+s[i]]; }); g.set('0'.repeat(n)); return g;
  };
  const code = step => { let s = ''; for (let i = 0; i < 6; i++) s += Math.floor(rand(step * 6.3 + i * 1.7 + 2) * 10); return s; };

  const keyProp = (color = '#ffc23d') => { const m = metal(color, { roughness: .3, metalness: .5, emissive: color, emissiveIntensity: .25 }); return group(ring(.42, .13, m, [0, .75, 0]), box(.18, 1.5, .16, m, [0, -.35, 0]), box(.42, .16, .15, m, [.24, -.95, 0]), box(.32, .16, .15, m, [.2, -.62, 0])); };
  const rack = (pos, s = 1) => {
    const g = group(box(2.6, 4.2, 1.8, '#20264f', [0, 2.1, 0], undefined, .1)); g.leds = [];
    for (let i = 0; i < 7; i++) { g.add(box(2.3, .42, .1, '#10142e', [0, .5 + i * .54, .9]), box(1.2, .05, .06, '#3b4488', [-.35, .5 + i * .54, .96])); for (let j = 0; j < 3; j++) { const l = ball(.055, glow([LIME, CY, PINK][(i + j) % 3], 2), [.55 + j * .2, .5 + i * .54, .97]); g.add(l); g.leds.push(l); } }
    g.blink = t => g.leds.forEach((l, i) => l.scale.setScalar(Math.sin(t * (4 + rand(i) * 6) + i) > -.2 ? 1 : .3)); g.position.set(...pos); g.scale.setScalar(s); return g;
  };
  const phoneCase = (screen = '#141a48') => k.phone(screen);

  // ---------- set 1: window seat, night flight ----------
  const cab = k.world({ bg: ['#2b2f6b', '#120f2b'], size: 14, key: '#d7dcff', keyPos: [5, 9, 14], light: .95 });
  const wall = new THREE.Shape(); wall.moveTo(-9, -8); wall.lineTo(9, -8); wall.lineTo(9, 14); wall.lineTo(-9, 14); wall.closePath();
  const hole = new THREE.Path(); { const w = 2.1, h = 3, r = 1.6, y = 5.4; hole.moveTo(-w + r, y - h); hole.lineTo(w - r, y - h); hole.absarc(w - r, y - h + r, r, -Math.PI / 2, 0); hole.lineTo(w, y + h - r); hole.absarc(w - r, y + h - r, r, 0, Math.PI / 2); hole.lineTo(-w + r, y + h); hole.absarc(-w + r, y + h - r, r, Math.PI / 2, Math.PI); hole.lineTo(-w, y - h + r); hole.absarc(-w + r, y - h + r, r, Math.PI, Math.PI * 1.5); } wall.holes.push(hole);
  const wm = k.mesh(new THREE.ExtrudeGeometry(wall, { depth: .7, bevelEnabled: true, bevelSize: .18, bevelThickness: .18, bevelSegments: 5 }), '#6f69a8', [0, 0, -3.4]);
  const sky = k.mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: '#16206b' }), [0, 6, -26], undefined, false);
  const moon = ball(1.5, glow('#fff2cf', 1), [2.4, 9.4, -22]);
  const stars = [...Array(40)].map((_, i) => ball(.05 + rand(i) * .06, glow('#fff', 1.6), [(rand(i) - .5) * 16, 4 + rand(i + 60) * 9, -24]));
  const clouds = [...Array(9)].map((_, i) => { const g = group(...[0, 1, 2, 3].map(j => ball(.8 + rand(i * 4 + j) * .7, mat('#8f9be8', { roughness: 1 }), [j * .95 - 1.4, rand(i + j) * .5, 0]))); g.position.set(0, 1.6 + rand(i) * 1.8, -10 - rand(i + 5) * 6); cab.add(g); return g; });
  const wing = group(slab([[-1, 0], [6, 1.5], [6.6, 1.5], [4, -.3]], .2, '#aab4e6', [0, 0, 0]), ball(.12, glow(PINK, 4), [6.4, 1.55, 0])); wing.position.set(-5.2, 3.2, -8);
  const tray = group(box(7.2, .3, 3.4, '#8d87bd', [0, -.15, .4], undefined, .14), box(6.4, .08, 2.8, '#7670a8', [0, .02, .4], undefined, .04), cyl(.5, 1.1, glass('#cfe9ff', .4), [2.3, .6, .9], undefined, .58), cyl(.46, .7, '#ff9d3d', [2.3, .42, .9], undefined, .5));
  const ph = phoneCase(); ph.position.set(-1.05, .1, .4); ph.rotation.x = -.12; ph.scale.setScalar(1.28);
  const phCode = panel(6, .25, .04); phCode.position.set(0, 2.15, .14); const bar = box(1.5, .07, .04, glow(CY, 1.5), [0, 1.6, .15]);
  const badge = group(cyl(.34, .05, glow('#ff8a1f', .7), [0, 0, 0], [Math.PI / 2, 0, 0]), slab([[-.05, .24], [.05, .24], [.06, .08], [.25, -.04], [.25, -.1], [.05, -.04], [.04, -.16], [.1, -.22], [-.1, -.22], [-.04, -.16], [-.05, -.04], [-.25, -.1], [-.25, -.04], [-.06, .08]], .03, '#fff', [0, 0, .06])); badge.position.set(0, 3.15, .16);
  const lockI = group(ring(.13, .035, metal('#fff'), [0, .14, 0]), box(.36, .3, .06, glow(LIME, .5), [0, 0, 0])); lockI.position.set(0, 1, .16);
  ph.add(phCode, bar, badge, lockI); cab.add(wm, sky, moon, ...stars, wing, tray, ph);
  const setCab = (t, step, frac) => { clouds.forEach((c, i) => { c.position.x = 11 - ((rand(i) * 22 + t * (2.4 + rand(i + 2) * 1.4)) % 22); }); phCode.set(code(step)); bar.scale.x = Math.max(.02, 1 - frac); bar.position.x = -.75 * frac; wing.position.y = 3.2 + Math.sin(t * 1.6) * .06; };

  // ---------- set 2: phone pulled apart ----------
  const lab = k.world({ bg: ['#e2536f', '#3a1048'], size: 14, key: '#fff0f0' });
  const back = box(3.6, 6.8, .25, '#232a5c', [0, 0, 0], undefined, .12), glassP = group(box(3.6, 6.8, .14, glass('#bfeaff', .3), [0, 0, 0], undefined, .1), box(3.62, .1, .2, '#0d1030', [0, 3.4, 0]), box(3.62, .1, .2, '#0d1030', [0, -3.4, 0]), box(.1, 6.8, .2, '#0d1030', [-1.8, 0, 0]), box(.1, 6.8, .2, '#0d1030', [1.8, 0, 0]));
  const board = group(box(3.2, 6.3, .14, '#0f7a5e', [0, 0, 0], undefined, .05), box(1.9, 2.4, .3, '#f0b429', [-.45, -1.7, .18], undefined, .1), sign('BATTERY', { w: 1.6, h: .5, size: .7, color: '#4a2e00', pos: [-.45, -1.7, .35] }));
  for (let i = 0; i < 26; i++) board.add(box(.14 + rand(i) * .3, .12 + rand(i + 4) * .2, .12, ['#c8d3e6', '#1c2030', '#e0a64a'][i % 3], [-1.35 + rand(i + 8) * 2.7, -.1 + rand(i + 20) * 3, .12], undefined, .02));
  for (let i = 0; i < 7; i++) board.add(box(.04, 2.6, .02, '#ffd36b', [.75 + i * .1, -1.6, .08]));
  const chip = group(box(1.3, 1.3, .3, '#11142b', [0, 0, 0], undefined, .06), box(.95, .95, .04, glow(LIME, .7), [0, 0, .16])); chip.position.set(.1, 1.1, .3); board.add(chip);
  const ant = group(cyl(.09, 1.5, metal('#dfe6f5'), [0, .75, 0]), ball(.18, '#8993ad', [0, 1.6, 0]), ...[.45, .75, 1.05].map(r => { const a = k.mesh(new THREE.TorusGeometry(r, .05, 10, 30, Math.PI / 2), '#6b718f', [0, 1.6, 0], [0, 0, Math.PI / 4]); return a; })); ant.position.set(1.1, 2.9, .1); board.add(ant);
  const cross = group(box(.16, 1.5, .1, glow('#ff2d3f', 1), [0, 0, 0], [0, 0, .8]), box(.16, 1.5, .1, glow('#ff2d3f', 1), [0, 0, 0], [0, 0, -.8])); cross.position.set(1.1, 5, .5); board.add(cross);
  const born = panel(6, .5, .08); lab.add(back, glassP, board, born);

  // ---------- set 3: the square, the secret key and its twin ----------
  const vault = k.world({ bg: ['#1ea7a0', '#0b2340'], floor: '#16606e', size: 14 });
  const N = 21, qr = new THREE.Group(), qm = mat('#101534'), finder = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a - 1 && x < a + 8 && y >= b - 1 && y < b + 8);
  const cells = []; for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if (!finder(x, y) && rand(x * 31 + y * 7) > .5) cells.push([x, y]);
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(.15, .15, .12), qm, cells.length), O = new THREE.Object3D(); inst.frustumCulled = false; qr.add(inst, box(3.7, 3.7, .16, '#fdfcff', [0, 0, -.1], undefined, .08));
  for (const [a, b] of [[0, 0], [14, 0], [0, 14]]) { const x = (a + 3 - 10) * .155, y = (10 - b - 3) * .155; qr.add(box(1.08, 1.08, .1, qm, [x, y, 0], undefined, .02), box(.78, .78, .1, '#fdfcff', [x, y, .03], undefined, .02), box(.46, .46, .1, qm, [x, y, .06], undefined, .02)); }
  const setQr = burst => { cells.forEach(([x, y], i) => { const e = burst * (.6 + rand(i)); O.position.set((x - 10) * .155 * (1 + e * 1.2), (10 - y) * .155 * (1 + e * 1.2), .03 + e * 3); O.scale.setScalar(Math.max(.001, 1 - burst)); O.updateMatrix(); inst.setMatrixAt(i, O.matrix); }); inst.instanceMatrix.needsUpdate = true; };
  const k1 = keyProp(), k2 = keyProp(), vp = phoneCase('#141a48'), vr = rack([2.1, 0, 0]); vp.position.set(-2.1, .1, 0); vault.add(qr, k1, k2, vp, vr);
  const scan = box(4, .07, .1, glow('#ff4f8b', 3)); vault.add(scan);

  // ---------- set 4: two counters running since 1970 ----------
  const time = k.world({ bg: ['#ff9d4d', '#5a1f5e'], floor: '#a8486a', size: 16, key: '#fff0d8' });
  const mono = group(box(5.4, 3.2, .8, '#fff4e2', [0, 1.6, 0], undefined, .12), box(5.4, .8, .86, '#e23d5b', [0, 2.85, 0], undefined, .1), sign('JANUARY 1', { w: 4, h: .7, size: .85, pos: [0, 2.86, .46] }), sign('1970', { w: 4.4, h: 2, size: .95, color: '#2a1240', pos: [0, 1.28, .42] }), ...[-1.7, 1.7].map(x => cyl(.12, .7, metal(), [x, 3.3, 0]))); mono.position.set(0, 6.1, -1);
  const c1 = panel(10, .56, 0, plain), c2 = panel(10, .56, 0, plain); c1.position.set(0, 4, .6); c2.position.set(0, 1.5, .6);
  time.add(mono, c1, c2, box(6.9, 1.1, .5, '#2a1240', [0, 4, .2], undefined, .14), box(6.9, 1.1, .5, '#2a1240', [0, 1.5, .2], undefined, .14));
  const cogs = [[-3, 7.4, 1.1, 12], [3.1, 6.7, 1.3, 14], [-3.3, 2.8, .8, 10], [3.4, 2.9, .9, 10]].map(([x, y, r, n], i) => { const g = k.gear(r, n, metal(['#ffd15c', '#e8eef5'][i % 2]), .3); g.position.set(x, y, -1.6); time.add(g); return g; });

  // ---------- set 5: the grinder ----------
  const mill = k.world({ bg: ['#3a6bff', '#0b1240'], floor: '#2443a8', size: 15 });
  const steel = metal('#dfe6f5', { metalness: .5 }), hopper = k.mesh(new THREE.CylinderGeometry(1.9, .7, 1.7, 40, 1, true), mat('#ffc23d', { side: THREE.DoubleSide, metalness: .3, roughness: .35 }), [0, 5.6, 0]);
  const bodyM = group(box(3.6, 2.9, 2.2, '#e23d8b', [0, 3.3, -.4], undefined, .25), box(3.7, .25, 2.3, '#fff', [0, 4.72, -.4], undefined, .08), box(3.7, .25, 2.3, '#fff', [0, 1.95, -.4], undefined, .08), box(4.4, 1.7, 2.6, '#6a1d8f', [0, .95, -.4], undefined, .2), cyl(1.12, .2, '#1a0f36', [0, 3.35, .72], [Math.PI / 2, 0, 0]));
  for (const x of [-1.5, 1.5]) for (const y of [2.4, 4.3]) bodyM.add(cyl(.12, .12, steel, [x, y, .73], [Math.PI / 2, 0, 0]));
  const g1 = k.gear(.66, 10, metal('#ffd15c'), .2), g2 = k.gear(.52, 8, steel, .2); g1.position.set(-.35, 3.55, .86); g2.position.set(.45, 2.85, .86);
  const crank = group(cyl(.14, .8, steel, [0, 0, 0], [0, 0, Math.PI / 2]), box(.18, 1.3, .2, steel, [.4, .6, 0]), cyl(.17, .7, '#ffc23d', [.75, 1.2, 0], [0, 0, Math.PI / 2])); crank.position.set(2.1, 3.4, -.3);
  const mk = keyProp(), clockB = group(cyl(.8, .3, '#fff', [0, 0, 0], [Math.PI / 2, 0, 0]), ring(.8, .1, glow(CY, .8), [0, 0, .12]), box(.08, .55, .05, '#1a0f36', [0, .22, .2]), box(.4, .08, .05, '#1a0f36', [.16, 0, .2]));
  const drop6 = panel(6, .62, .1); mill.add(hopper, bodyM, g1, g2, crank, mk, clockB, drop6);

  // ---------- set 6: phone above, website below, a wall between ----------
  const pair = k.world({ bg: ['#101a3f', '#3b1a6e'], floor: '#241a55', size: 16 });
  const station = (y, label, col) => { const g = group(box(6.6, .3, 3, col, [0, 0, 0], undefined, .1), sign(label, { w: 3, h: .5, size: .95, color: '#fff', pos: [1.4, 2.75, .2] })); const p = panel(6, .62, .1); p.position.set(1.3, 1.5, .5); g.p = p; g.add(p); g.position.y = y; pair.add(g); return g; };
  const top = station(5.6, 'YOUR PHONE', '#ff4f8b'), bot = station(.2, 'THE WEBSITE', '#35b6ff'); const pp = phoneCase('#7c4dff'); pp.scale.setScalar(.75); pp.position.set(-2.3, .15, 0); const pr = rack([-2.3, .15, 0], .72); top.add(pp); bot.add(pr);
  const divide = group(box(9, .3, 3.4, mat('#39406e'), [0, 0, 0], undefined, .08)); for (let i = 0; i < 9; i++) divide.add(box(.6, .06, .05, i % 2 ? '#ffd23f' : '#16182c', [-3.6 + i * .9, 0, 1.72])); divide.position.y = 4.55; pair.add(divide);
  const link = [0, 1].map(i => { const c = group(cyl(.62, .18, '#fff', [0, 0, 0], [Math.PI / 2, 0, 0]), ring(.62, .08, glow(CY, .8), [0, 0, .08])), h = group(box(.07, .46, .05, '#141a48', [0, .2, .14])), m = group(box(.09, .32, .05, '#141a48', [0, .13, .16])); c.add(h, m); c.h = h; c.m = m; c.position.set(-2.3, 2.1, .75); (i ? bot : top).add(c); return c; });
  const setPair = (t, stepT, slip = 0) => {
    const s = Math.floor(stepT); link.forEach((c, i) => { c.h.rotation.z = -(stepT * 6.28 - (i ? 0 : slip * 9)); c.m.rotation.z = -(stepT * .52 - (i ? 0 : slip * 1.4)); });
    const a = slip > .3 ? code(s + 40) : code(s); top.p.set(a, slip > .3 ? dark : lit); bot.p.set(code(s)); pr.blink(t); top.rotation.z = slip * .05 * Math.sin(t * 24) * (slip < 1 ? 1 : 0);
  };

  // ---------- set 7: fresh and stale codes ----------
  const scam = k.world({ bg: ['#54230f', '#14070f'], floor: '#5a2a1c', size: 15, key: '#ffd9b0' });
  const you = k.person('#35b6ff', [-2.3, 0, 0], 1.5), bad = group(k.person('#1b1b26', [0, 0, 0], 1.6), cyl(.95, .1, '#0d0d14', [0, 3.15, 0]), cyl(.55, .65, '#0d0d14', [0, 3.5, 0]), box(.9, .16, .3, '#0d0d14', [0, 2.75, .48]), ball(.07, glow('#ff2d3f', 5), [-.18, 2.75, .65]), ball(.07, glow('#ff2d3f', 5), [.18, 2.75, .65])); bad.position.set(2.3, 0, 0);
  const tile = panel(6, .6, .08), shards = [...Array(6)].map((_, i) => { const p = panel(1, .6); p.set(String(Math.floor(rand(i + 5) * 10)), dark); scam.add(p); return p; });
  const handset = x => group(box(.3, 1.1, .2, '#0d0d14', [x, 0, 0])); const h1 = handset(0), h2 = handset(0); h1.position.set(-1.6, 2.3, .4); h2.position.set(1.55, 2.5, .4); scam.add(you, bad, tile, h1, h2);

  const NOW = 1798416000;   // Unix time on Dec 28, 2026
  const shots = [
    { world: cab, sfx: [['right', 'ding'], ['no', 'pop']],
      cam: (t, p) => ({ p: [4.5 - p * 4, 6 - p * 1, 20 - p * 4], look: [0, 3.3, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const s = t / 1.4; setCab(t, Math.floor(s), s % 1); badge.scale.setScalar(1 + .12 * Math.sin(t * 6)); } },
    { world: lab, into: 'punch', sfx: [['open', 'whoosh'], ['nothing', 'down'], ['built', 'ding']],
      cam: (t, p) => ({ p: [9 - p * 3, 3 + p, 21 - p * 2], look: [0, .6, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const u = out(seg(t, 0, .7)); glassP.position.set(-u * .4, -.2, .3 + u * 4.2); back.position.z = -u * 2.2; board.position.z = 0; ant.children.slice(2).forEach((a, i) => a.scale.setScalar(.9 + .1 * Math.sin(t * 5 + i))); cross.scale.setScalar(Math.max(.01, pop(seg(t, at('nothing') - .1, .3))));
        const b = seg(t, at('built') - .3, .6); chip.children[1].material.emissiveIntensity = .5 + .5 * Math.sin(t * 14) * b + b; born.visible = b > 0; born.position.set(.1 + out(b) * .5, 1.1 + out(b) * -.6, .8 + out(b) * 2.2); born.scale.setScalar(Math.max(.01, pop(b))); born.set(code(b < 1 ? Math.floor(t * 18) : 7));
        glassP.visible = b < .2;
        o.label('No signal in', [1.1, 4.6, .3], { from: at('nothing') - .1, until: at('built') - .3, dx: -330, dy: -120, color: '#ff8a96' }); } },
    { world: vault, into: 'whip', sfx: [['square', 'tick'], ['secret', 'riser'], ['phone', 'ding'], ['website', 'ding']],
      cam: (t, p) => ({ p: [-4 + p * 6, 6, 21 - p * 1.5], look: [0, 3.3, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const b = ease(seg(t, at('hid') - .1, .6)), a1 = ease(seg(t, at('phone') - .5, .7)), a2 = ease(seg(t, at('website') - .6, .7)), side = ease(seg(t, at('key') + .15, .5)); setQr(b); qr.visible = b < .99; qr.position.set(0, 4 + Math.sin(t * 2) * .08, 1.5); qr.rotation.y = Math.sin(t) * .15; qr.children[1].scale.setScalar(1 - b); for (let i = 2; i < qr.children.length; i++) qr.children[i].visible = b < .3;
        scan.visible = b === 0; scan.position.set(0, 4 + Math.sin(t * 6) * 1.7, 1.9); vp.visible = vr.visible = side > 0; vp.scale.setScalar(Math.max(.01, side)); vr.scale.setScalar(Math.max(.01, side)); vr.blink(t);
        [[k1, a1, -2.1, 2.3], [k2, a2, 2.1, 2.3]].forEach(([q, a, x, y], i) => { const s = pop(b) * (1 - a * .3); q.visible = b > .1; q.scale.setScalar(Math.max(.01, s * 1.25)); q.position.set(k.lerp((i ? 1 : -1) * side * .75, x, a), k.lerp(5.6 - (1 - side) * 1.4, y, a), k.lerp(2.2, 1.25, a)); q.rotation.y = t * 3 * (1 - a) + a * .25 * Math.sin(t * 2); });
        o.big('ONE SECRET, TWICE', { from: at('website') + .05, y: 320, size: 165, color: '#ffd66b' }); } },
    { world: time, into: 'drop', sfx: [['time', 'tick'], ['count', 'count'], ['1970', 'boom']],
      cam: (t, p) => ({ p: [-5 + p * 7, 6.4, 27 - p * 3], look: [0, 4.6, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const run = ease(seg(t, at('count') - .4, at('1970') - at('count') + .3)), n = String(Math.floor(run < 1 ? NOW * run : NOW + (t - at('1970')) * 1)).padStart(10, '0'); c1.set(n); c2.set(n); cogs.forEach((g, i) => { g.rotation.z = t * (i % 2 ? -1.4 : 1.7); });
        mono.position.y = 6.1 + (1 - out(seg(t, at('january') - .3, .4))) * 9; 
        o.label('Your phone', [-2.6, 4.5, .8], { from: at('both') - .1, dx: 20, dy: -110 }); o.label('The website', [-2.6, 2, .8], { from: at('sides') - .1, dx: 20, dy: -90, color: '#8fdcff' }); } },
    { world: mill, into: 'whip', sfx: [['30', 'tick'], ['drop', 'splash'], ['grinder', 'boom'], ['six', 'ding']],
      cam: (t, p, at) => ({ p: [6 - p * 6, 6 - p * .6, 21 - p * 1.5], look: [0, 3.4 - p * .9, 0], fov: 38, shake: .05 * seg(t, at('grinder') - .2, .2) * (1 - seg(t, at('six'), .3)) }),
      update: (t, p, { at, o }) => { const d = seg(t, at('drop') - .1, .55), a = 7.9 + Math.sin(t * 3) * .1, f = ease(d); mk.position.set(-1.15 + f * .7, a - f * 3.2, 0); clockB.position.set(1.15 - f * .6, a - f * 3.2, 0); mk.rotation.z = f * .8 + Math.sin(t * 2) * .1; clockB.rotation.z = -f; mk.visible = clockB.visible = d < 1; mk.scale.setScalar(1 - f * .3); clockB.scale.setScalar(1 - f * .3); clockB.children[2].rotation.z = 0;
        const g = Math.max(0, t - at('drop')) * 7; g1.rotation.z = g; g2.rotation.z = -g * 1.25; crank.rotation.x = g * .9;
        const e = seg(t, at('out') - .1, .7); drop6.visible = e > 0; drop6.position.set(0, 1.05 + (1 - out(e)) * 1.2, 1 + out(e) * 1); drop6.scale.setScalar(Math.max(.01, out(e)) * 1.0); drop6.set(code(e < 1 ? Math.floor(t * 20) : 7));
        o.label('Secret key', [-1.15, 8, .2], { from: at('key') - .1, until: at('drop') + .1, dx: -60, dy: -170, color: '#ffd66b' }); o.label('The time', [1.15, 8, .2], { from: at('clock') - .1, until: at('drop') + .1, dx: 60, dy: -170, color: '#8ff2ff' });
        o.big('NEW CODE: 30 SEC', { from: at('out') + .3, y: 330, size: 165, color: '#c6ff3d' }); } },
    { world: pair, into: 'whip', sfx: [['weird', 'riser'], ['never', 'zap'], ['same', 'ding']],
      cam: (t, p) => ({ p: [7 - p * 9, 7, 27 - p * 2], look: [0, 4.2, 0], fov: 37 }),
      update: (t, p, { at, o }) => { setPair(t, t / 1.6); o.big('THEY NEVER TALK', { from: at('never') - .1, until: at('they') - .1, y: 240, size: 160, color: '#ff8fb8' }); o.big('SAME MATH, SAME MOMENT', { from: at('same') - .1, y: 240, size: 150, color: '#c6ff3d' }); } },
    { world: pair, into: 'glide', sfx: [['slips', 'down'], ['stop', 'zap']],
      cam: (t, p) => ({ p: [-3 + p * 3, 8, 25.5 - p * 2], look: [-.2, 4.2, 0], fov: 38 }),
      update: (t, p, { at, o }) => { setPair(t, 3.3 + t * .1, seg(t, at('slips') - .2, .9)); o.big('NO MATCH', { from: at('stop') - .1, y: 235, size: 170, color: '#ff5a6a' }); } },
    { world: scam, into: 'whip', sfx: [['stale', 'down'], ['fresh', 'pop'], ['scammer', 'boom']],
      cam: (t, p) => ({ p: [-4 + p * 5, 4.6, 21 - p * 2.4], look: [0, 3, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const s = at('stale') - .1, f = at('unless'), u = seg(t, s, 1.1), g = ease(seg(t, at('fresh') - .1, at('scammer') - at('fresh') + .1));
        shards.forEach((c, i) => { c.visible = t < f; c.position.set((i - 2.5) * .72 + u * (rand(i) - .5) * 1.4, 4.9 - u * u * (4.6 + rand(i)), .8 + u * rand(i + 3) * 1.5); c.rotation.set(u * 3 * rand(i), u * 2 * rand(i + 1), u * 4 * (rand(i + 2) - .5)); c.children[1].material = u > 0 ? dark[(i * 3) % 10] : lit[(i * 3) % 10]; });
        tile.visible = t >= f; tile.scale.setScalar(Math.max(.01, pop(seg(t, f, .3)) * .85)); tile.position.set(k.lerp(-1, 1, g), 4.35 + Math.sin(g * Math.PI) * .4, 1); tile.set('482913'); bad.rotation.z = -.12 * g; bad.position.x = 2.3 - .3 * g; you.position.y = Math.abs(Math.sin(t * 5)) * .08;
        if (t < f) o.big('EXPIRED', { from: s + .1, until: f - .1, y: 330, size: 200, color: '#ff8068' }); else o.big('DON\'T READ IT OUT', { from: at('read') - .1, y: 330, size: 170, color: '#ff5a6a' }); } },
    { world: cab, into: 'whip', sfx: [['telling', 'tick'], ['time', 'ding']],
      cam: (t, p) => ({ p: [-3 + p * 5, 5.4, 15.5 + p * 4], look: [0, 2.6, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const s = 3 + t / 1.4; setCab(t + 20, Math.floor(s), s % 1); o.big("IT'S A CLOCK", { from: at('telling') - .1, y: 330, size: 200, color: '#c6ff3d' }); } },
  ];
  shots.thumb = { shot: 0, t: 2.6 };
  return shots;
};
