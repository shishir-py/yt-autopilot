// Zero shutter lag: a dog's leap seen through a phone, the loop of saved frames, light falling into two lenses, grain averaging away, a five-second night shot.
export default k => {
  const { box, cyl, ball, ring, mat, metal, glow, glass, group, curve, stream, move, seg, out, ease, pop, rand, lerp, clamp, THREE } = k;
  const TAN = '#c98246', CREAM = '#fff1dc', INK = '#1b1d26', YEL = '#ffd23f';

  // ---------- props ----------
  const dog = () => {
    const leg = (x, z) => { const g = group(box(.17, .62, .17, TAN, [0, -.26, 0], undefined, .06), box(.21, .13, .23, CREAM, [.03, -.55, 0], undefined, .05)); g.position.set(x, -.18, z); return g; };
    const legs = [leg(.5, .17), leg(.5, -.17), leg(-.5, .17), leg(-.5, -.17)], tail = group(box(.5, .13, .13, TAN, [-.22, 0, 0], undefined, .05)); tail.position.set(-.68, .16, 0);
    const head = group(box(.56, .52, .5, TAN, [.12, .08, 0], undefined, .14), box(.36, .25, .32, CREAM, [.46, -.04, 0], undefined, .09), ball(.075, INK, [.66, .05, 0]), ball(.055, INK, [.34, .19, .2]), ball(.055, INK, [.34, .19, -.2]), box(.2, .4, .1, '#7d4a22', [-.04, .12, .28], [0, 0, .2], .05), box(.2, .4, .1, '#7d4a22', [-.04, .12, -.28], [0, 0, .2], .05), box(.2, .05, .14, '#ff6f8f', [.5, -.2, 0], undefined, .02));
    head.position.set(.72, .4, 0); const g = group(box(1.45, .56, .52, TAN, [0, 0, 0], undefined, .2), box(.6, .3, .54, CREAM, [.35, -.16, 0], undefined, .12), box(.1, .5, .56, '#2fb5c9', [.58, .2, 0], [0, 0, -.5], .04), head, tail, ...legs);
    g.leap = u => { const a = Math.sin(Math.PI * clamp(u)); legs[0].rotation.z = legs[1].rotation.z = .25 + a * 1.05; legs[2].rotation.z = legs[3].rotation.z = -.25 - a * 1.05; tail.rotation.z = -.5 - a * .4 + Math.sin(u * 30) * .15; g.rotation.z = .55 - 1.1 * clamp(u); };
    return g;
  };
  const arc = u => [-2.5 + 4.6 * u, .95 + Math.sin(Math.PI * clamp(u)) * 2.5];
  const disc = () => group(cyl(.42, .09, '#ff3d6e'), cyl(.28, .12, '#ffd0dc'));
  const finger = () => { const g = group(cyl(.36, 2.6, '#f0b48a', [0, 1.55, 0]), ball(.36, '#f0b48a', [0, .3, 0]), box(.4, .42, .1, '#ffdcc6', [0, .42, .31], undefined, .08), cyl(.55, 1.3, '#2fb5c9', [0, 3.2, 0])); return g; };
  const handset = (W = 5.7, H = 3.7) => { const m = mat(INK, { roughness: .3, metalness: .4 }), g = group(box(W, .24, .3, m, [0, H / 2, 0], undefined, .1), box(W, .24, .3, m, [0, -H / 2, 0], undefined, .1), box(.3, H + .24, .3, m, [-W / 2, 0, 0], undefined, .1), box(1.1, H + .24, .3, m, [W / 2 - .4, 0, 0], undefined, .1), ring(.33, .05, '#fff', [W / 2 - .42, 0, .18]));
    const b = cyl(.25, .1, '#fff', [W / 2 - .42, 0, .19], [Math.PI / 2, 0, 0]); g.add(b); g.btn = b; const c = '#ffffff'; for (const x of [-1, 1]) for (const y of [-1, 1]) g.add(box(.5, .05, .04, c, [-.4 + x * 1.75, y * 1.35, .05], undefined, .01), box(.05, .5, .04, c, [-.4 + x * 1.98, y * 1.13, .05], undefined, .01)); return g; };
  const photo = (u, sky = '#ee5f94') => { const d = dog(); d.leap(u); const [x, y] = arc(u); d.position.set(x * .27, -.32 + y * .25, .1); d.scale.set(.42, .42, .12); const f = disc(); f.position.set(.62, .3, .1); f.scale.set(.42, .42, .1); f.rotation.z = -.2; const rim = mat('#ffffff', { emissive: '#ffd23f', emissiveIntensity: 0 });
    const g = group(box(1.95, 1.5, .08, rim, [0, 0, 0], undefined, .04), box(1.76, 1.3, .1, mat(sky, { emissive: sky, emissiveIntensity: .1 }), [0, 0, 0], undefined, .02), box(1.76, .3, .11, '#2fae8c', [0, -.5, 0], undefined, .02), d, f); g.rim = rim; return g; };

  // ---------- set 1: park at dusk ----------
  const park = k.world({ bg: ['#e8558f', '#ffd9a8'], floor: '#2fae8c', size: 17, key: '#fff0d8', keyPos: [6, 12, 13] });
  const rex = dog(), fris = disc(), ph = handset(), tip = finger(), snap = photo(.52), flash = box(4.4, 3.4, .02, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0 })); flash.castShadow = false;
  const bush = (x, z, s, c) => { const g = group(ball(1, c, [0, .7, 0]), ball(.75, c, [.9, .5, .1]), ball(.7, c, [-.85, .5, .1])); g.position.set(x, 0, z); g.scale.setScalar(s); return g; };
  const tree = (x, z, s) => { const g = group(cyl(.18, 2, '#6b3f3a', [0, 1, 0]), ball(1, '#1f8f7a', [0, 2.6, 0]), ball(.75, '#27a386', [.7, 2.2, .2]), ball(.75, '#1f8f7a', [-.7, 2.2, .1])); g.position.set(x, 0, z); g.scale.setScalar(s); return g; };
  const ghosts = [...Array(7)].map((_, i) => { const p = photo(.08 + i * .14, ['#ee5f94', '#f58a5e'][i % 2]); park.add(p); return p; });
  park.add(rex, fris, ph, tip, snap, flash, tree(-4.6, -7, 1.6), tree(4.4, -8, 2), bush(-1.5, -9, 1.2, '#24957d'), bush(2, -10, 1.4, '#1f8f7a'), ball(1.5, new THREE.MeshBasicMaterial({ color: '#ffe27a' }), [1.2, 8.2, -16]));
  const setDog = u => { const [x, y] = arc(u); rex.position.set(x - .3, y + .9, -2); rex.leap(u); fris.position.set(lerp(-.4, 1.75, clamp(u * 1.6)), 5 - clamp(u * 1.6) * .6, -2); fris.rotation.set(.3, u * 20, .15); };

  // ---------- set 2: the memory loop ----------
  const loop = k.world({ bg: ['#c4243f', '#2a0713'], size: 15, key: '#ffe3d8' });
  const N = 9, pool = [...Array(N + 1)].map((_, i) => { const p = photo((i % 10) / 9.5); loop.add(p); return p; }), RR = 2.65, CY = 4.4;
  const hub = group(ring(RR, .07, metal('#ffb3a8')), ring(.95, .1, metal('#ffd15c')), ...[...Array(N)].map((_, i) => box(.05, RR - .9, .05, metal('#ffb3a8'), [Math.sin(i * 2 * Math.PI / N) * 1.8, Math.cos(i * 2 * Math.PI / N) * 1.8, -.1], [0, 0, -i * 2 * Math.PI / N]))); hub.position.set(0, CY, -.3);
  const lens = group(cyl(.8, .5, INK, [0, 0, 0], [Math.PI / 2, 0, 0]), ring(.62, .08, metal('#dfe6ee'), [0, 0, .26]), cyl(.5, .12, metal('#31518f', { roughness: .1 }), [0, 0, .24], [Math.PI / 2, 0, 0]), ball(.12, glow('#dff2ff', 1), [-.18, .2, .34])); lens.position.set(0, CY, 0);
  const tip2 = finger(), pad = group(cyl(.85, .2, '#ffffff', [0, 0, 0], [Math.PI / 2, 0, 0]), ring(.95, .07, metal('#dfe6ee'))); loop.add(hub, lens, tip2, pad);
  const setLoop = (T, freeze = 0, pick = -1, fly = 0) => { hub.rotation.z = -T * .7;      // T counts frames saved
    pool.forEach((p, i) => { let age = ((T - i) % (N + 1) + N + 1) % (N + 1); const born = out(clamp(age / .6)), dead = clamp(age - N + .25); const a = Math.PI + Math.max(0, age - .6) * 2 * Math.PI / N, x = Math.sin(a) * RR, y = CY + Math.cos(a) * RR;
      p.position.set(lerp(0, x, born), lerp(CY, y, born) - dead * dead * 5, .3 + (1 - born) * .3); p.rotation.set(0, 0, dead * 1.2); p.scale.setScalar(Math.max(.01, (.15 + .72 * born) * (1 - dead * .4))); const sel = pick >= 0 && Math.abs(age - pick) < .5; p.rim.emissiveIntensity = sel ? 1.2 : age < 1 ? .7 * (1 - age) : 0;
      if (sel) { p.position.lerp(new THREE.Vector3(0, CY + .15, 4), fly); p.scale.setScalar(.87 + fly * 1.1); p.rotation.z = Math.sin(Math.PI * fly) * .15; } p.visible = p.position.y > .2; }); };

  // ---------- set 3: two lenses in the rain of light (radius 10 to 1, so area 100 to 1) ----------
  const rain = k.world({ bg: ['#176b4d', '#06201a'], floor: '#1a5a46', size: 15, key: '#fff4c8' });
  const big = group(cyl(1.75, 2.1, INK, [0, 0, 0], undefined, 1.95), ring(1.9, .13, metal('#dfe6ee'), [0, 1.08, 0], [Math.PI / 2, 0, 0]), cyl(1.8, .1, metal('#3a66b8', { roughness: .1, emissive: '#29509a', emissiveIntensity: .4 }), [0, 1.02, 0]), ring(1.85, .09, '#2c303c', [0, .3, 0], [Math.PI / 2, 0, 0]), ring(1.82, .09, '#2c303c', [0, -.2, 0], [Math.PI / 2, 0, 0]), ring(1.8, .05, YEL, [0, -.6, 0], [Math.PI / 2, 0, 0])); big.position.set(-1.05, 3.1, 0); big.rotation.x = .28;
  const tiny = group(box(1.35, 2.7, .26, INK, [0, 0, 0], undefined, .12), box(.62, .62, .14, '#3b404e', [-.25, .9, .16], undefined, .1), cyl(.18, .1, metal('#3a66b8', { emissive: '#29509a', emissiveIntensity: .5 }), [-.25, .9, .25], [Math.PI / 2, 0, 0]), ring(.2, .035, metal('#fff'), [-.25, .9, .29])); tiny.position.set(2.15, 2.1, 1.2); tiny.rotation.x = -1.0;
  const jar = (x, w) => { const f = cyl(w * .93, 1, glow(YEL, 1.1)); rain.add(cyl(w, 1.9, glass('#eafff5', .3), [x, .98, .4]), cyl(w + .06, .1, metal(), [x, .03, .4]), f); f.fill = h => { f.scale.y = Math.max(.01, h * 1.8); f.position.set(x, .08 + h * .9, .4); }; return f; };
  const jb = jar(-1.05, 1.1), jt = jar(2.15, .5);
  const phot = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd94a' }), 260), O = new THREE.Object3D(); phot.frustumCulled = false; rain.add(big, tiny, phot);
  const setRain = t => { for (let i = 0; i < 260; i++) { const x = (rand(i) - .5) * 7.4, z = rand(i + 300) * 3 - 1.5, u = (rand(i + 600) + t * (.55 + rand(i + 5) * .15)) % 1, stop = Math.abs(x + 1.05) < 1.9 ? 4.2 : 2.6; O.position.set(x, 9.5 - u * 7.5, z); O.scale.set(1, 2.2, 1); if (O.position.y < stop) O.scale.setScalar(0); O.updateMatrix(); phot.setMatrixAt(i, O.matrix); } phot.instanceMatrix.needsUpdate = true; };

  // ---------- set 4: a picture made of pixels, with grain ----------
  const pix = k.world({ bg: ['#3a4150', '#0d0f14'], size: 14, key: '#ffffff', keyPos: [4, 9, 14] });
  const ART = ['ssssssssssssssss', 'sssssssssssyysss', 'ssdssssssdsyysss', 'sddsttttsddsssss', 'sdddttttdddsssss', 'sdddttttdddsssss', 'ssdtkttktdssssss', 'sssttttttsssssss', 'sssttcctttssssss', 'sssttkkcttssssss', 'sssttccctsssssss', 'ssssttpttsssssss', 'gggbbbbbbggggggg', 'ggttttttttgggggg', 'gtttcccctttggggg', 'gtttccccttttgggg'];
  const PAL = { s: '#d9447c', y: '#fff2b0', d: '#7d4a22', t: '#d08a4c', k: '#1b1d26', c: '#fff1dc', p: '#ff5f86', g: '#2fae8c', b: '#2fb5c9' }, PX = 16;
  const cell = new THREE.BoxGeometry(.3, .3, .1), sheets = [...Array(15)].map((_, s) => { const m = new THREE.InstancedMesh(cell, new THREE.MeshStandardMaterial({ color: '#fff', roughness: .6 }), 256); m.frustumCulled = false; pix.add(m); return m; }), C = new THREE.Color();
  const setSheet = (m, seed, noise, x, y, z, s = 1, relief = 0) => { for (let j = 0; j < PX; j++) for (let i = 0; i < PX; i++) { const n = j * PX + i, q = (rand(n + seed * 257) - .5) * 2 * noise, q2 = (rand(n + seed * 257 + 7777) - .5) * noise; C.set(PAL[ART[j][i]]); C.r = clamp(C.r + q * .55 + q2 * .4, 0, 1); C.g = clamp(C.g + q * .55, 0, 1); C.b = clamp(C.b + q * .55 - q2 * .4, 0, 1); m.setColorAt(n, C); O.position.set(x + (i - 7.5) * .31 * s, y + (7.5 - j) * .31 * s, z + q * relief); O.rotation.set(0, 0, 0); O.scale.set(s, s, 1 + relief * 3); O.updateMatrix(); m.setMatrixAt(n, O.matrix); } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; };
  const back = box(5.4, 5.4, .1, '#0f1117', [0, 3.9, -.6], undefined, .08), meter = box(.5, 1, .5, glow('#ff4a5e', .9), [0, 0, 0], undefined, .04), meterBox = box(.6, 5.1, .4, glass('#ffffff', .16), [3.05, 3.9, 0]); pix.add(back, meter, meterBox);

  // ---------- set 5: camp at night ----------
  const camp = k.world({ bg: ['#0a1440', '#03050f'], floor: '#24407a', size: 15, light: .35, key: '#a9c4ff' });
  const amb = new THREE.HemisphereLight('#cfe0ff', '#4a5f9a', 0), lamp = new THREE.PointLight('#ffb45c', 0, 14, 1.4); lamp.position.set(-.8, 1.4, -.5); camp.add(amb, lamp);
  const tent = group(k.slab([[-1.9, 0], [1.9, 0], [0, 2.5]], 2.8, '#ff7a4d', [0, 0, 0]), k.slab([[-.6, 0], [.6, 0], [0, 1.7]], .05, glow('#ffd98a', .8), [0, 0, .06])); tent.position.set(-.8, 0, -1.4); const kid = k.person('#3fc1d9', [1.5, 0, -.8], .85);
  const pines = [[-3.6, -5, 1.7], [3.2, -5.5, 2], [1.2, -7, 1.7], [-1.6, -8, 1.9]].map(([x, z, s]) => { const g = group(cyl(.15, .6, '#5a3b30', [0, .3, 0]), ...[0, 1, 2].map(i => cyl(1 - i * .28, 1.1, '#2f8a63', [0, 1 + i * .75, 0], undefined, .05))); g.position.set(x, 0, z); g.scale.setScalar(s); camp.add(g); return g; });
  const stars = [...Array(46)].map((_, i) => { const b = ball(.05 + rand(i) * .06, glow('#ffffff', 1.5), [(rand(i) - .5) * 16, 6 + rand(i + 9) * 7, -11]); camp.add(b); return b; }); camp.add(ball(.8, new THREE.MeshBasicMaterial({ color: '#fff3c4' }), [2.6, 8.3, -10]));
  const ph5 = handset(), tip5 = finger(), beams = [0, 1, 2, 3].map(i => { const s = stream(curve([[-3 + i * 1.8, 3.4 + (i % 2) * 1.6, -5], [-1.8 + i * 1.1, 3.6, -1], [-.6 + i * .3, 3.3, 3], [0, 3.1, 4.3]]), 26, .07, new THREE.MeshBasicMaterial({ color: '#ffd94a' }), .25); camp.add(s); return s; }); camp.add(tent, kid, ph5, tip5);

  const press = (f, x, y, z, u) => { f.position.set(x + (1 - u) * 1.8, y - (1 - u) * 1.5, z + (1 - u) * 1.8); f.rotation.set(2.25, 0, .35); };
  const shots = [
    { world: park, sfx: [['before', 'tick'], ['press', 'pop']],
      cam: (t, p) => ({ p: [-2.2 + p * 3, 4.4, 21.8 - p * 1.3], look: [0, 3.75, 0], fov: 38 }),
      update: (t, p, { at, o, dur }) => { setDog(.1 + p * .75); ghosts.forEach(g => { g.visible = false; }); ph.position.set(0, 3.5, 4); ph.rotation.z = Math.sin(t * 2) * .015; const b = at('before') - .35, u = ease(seg(t, at('press') - .4, .45)); press(tip, 2.43, 3.5, 4.3, u); ph.btn.position.z = .19 - u * .08;
        const f = seg(t, b, .45); flash.visible = f > 0 && f < 1; flash.material.opacity = .8 * (1 - f); flash.position.set(-.4, 3.5, 3.9); const v = seg(t, b + .1, .5); snap.visible = v > 0; snap.position.set(lerp(-.4, -1.1, out(v)), lerp(3.5, 6.35, out(v)) * 1, 4.4); snap.position.y = lerp(3.5, 3.9, out(v)); snap.scale.setScalar(Math.max(.01, .4 + pop(v) * .75)); snap.rotation.z = .12 * pop(v); snap.rim.emissiveIntensity = .5; } },
    { world: loop, into: 'whip', sfx: [['saving', 'count'], ['oldest', 'down']],
      cam: (t, p) => ({ p: [4.5 - p * 6, 5.4, 21.5 - p * 1.5], look: [0, 4, 0], fov: 38 }),
      update: (t, p, { at, o }) => { setLoop(6 + t * 1.9); tip2.visible = pad.visible = false; o.label('Newest', [0, 1.8, .6], { from: at('each') - .1, dx: 250, dy: -10, color: YEL }); o.label('Oldest: gone', [1, 1.4, .6], { from: at('oldest') - .1, dx: -400, dy: -150, color: '#ffb3a8' }); if (t < at('each') - .2) o.big('ALREADY SAVING', { from: at('saving') - .1, y: 290, size: 165, color: '#fff' }); } },
    { world: loop, into: 'glide', sfx: [['tap', 'pop'], ['back', 'riser'], ['frame', 'ding']],
      cam: (t, p) => ({ p: [-1.5 + p * 2, 5, 20 - p * .8], look: [0, 4, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const a = at('tap') + .1, T0 = 6 + 6.4427 * 1.9, b = at('back') - .1, fly = ease(seg(t, at('frame') - .2, .7)); const T = Math.floor(T0) + 1.95; setLoop(Math.min(T0 + t * 1.9, T), 1, t < b ? -1 : Math.min(2, .95 + Math.floor((t - b) / .3)) - 0, fly); const u = ease(seg(t, 0, a)) * (1 - ease(seg(t, b, .4))); tip2.visible = u > .01; press(tip2, 0, CY, .55, u); pad.visible = false; o.big('REACHES BACK', { from: b, y: 260, size: 170, color: YEL }); } },
    { world: rain, into: 'whip', sfx: [['weird', 'zap'], ['small', 'pop'], ['100', 'boom']],
      cam: (t, p) => ({ p: [5 - p * 6, 6.6, 20.5 - p * 1], look: [.1, 2.9, 0], fov: 38 }),
      update: (t, p, { at, o }) => { setRain(t); jb.fill(clamp(.08 + t / 8.8 * .95)); jt.fill(.012 + p * .012); big.rotation.z = Math.sin(t * .8) * .03; o.label('Phone lens', [1.9, 3.1, 1.6], { from: at('lens') - .2, dx: 20, dy: -330 }); o.label('Big camera', [-1.6, 4.2, 1], { from: at('big') - .1, dx: -40, dy: -300, color: '#ffe9a0' }); o.big('100x MORE LIGHT', { from: at('100') - .1, y: 270, size: 165, color: YEL }); } },
    { world: pix, into: 'whip', sfx: [['grain', 'zap'], ['15', 'count'], ['blends', 'riser']],
      cam: (t, p, at) => { const f = ease(seg(t, at('grabs') - .3, .8)) * (1 - ease(seg(t, at('blends') - .2, .6))); return { p: [1 + f * 9, 4.6 + f * 2, 20.5 + f * 1.5], look: [0, 3.7, -f * 2.2], fov: 38 }; },
      update: (t, p, { at, o }) => { const g = at('grabs') - .2, l = ease(seg(t, at('lines') - .1, .6)), b = ease(seg(t, at('blends') - .2, .5)); meter.visible = meterBox.visible = false; back.visible = b >= 1 || t < g; sheets.forEach((m, i) => { const v = i ? seg(t, g + i * .06, .2) : 1; m.visible = v > 0 && (i === 0 || b < 1); if (!m.visible) return; const n = i ? .9 : lerp(.95, .22, b); setSheet(m, i * 3 + (i ? 0 : Math.floor(t * 10) * (1 - b) | 0), n, (rand(i + 40) - .5) * .9 * (1 - l) * v * (i ? 1 : 0), 3.9 + (rand(i + 60) - .5) * .9 * (1 - l) * (i ? 1 : 0), -i * .55 * (1 - b)); });
        o.label('Grain', [1.4, 5.4, .1], { from: at('grain') - .1, until: g, dx: 120, dy: -260, color: '#ff9a9a' }); if (t > g && t < at('blends') - .2) o.count(1, 15, { from: g, len: .95, y: 265, size: 190, suffix: ' FRAMES' }); o.big('ONE CLEAN SHOT', { from: at('blends'), y: 265, size: 165, color: '#8ff0b0' }); } },
    { world: pix, into: 'glide', sfx: [['jumps', 'zap'], ['nine', 'count'], ['third', 'ding']],
      cam: (t, p) => ({ p: [-3.4 + p * 5, 4.8, 21 - p * .8], look: [.3, 3.6, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const s = at('nine') - .3, N1 = Math.round(1 + 8 * seg(t, s, 1.6)), n = .95 / Math.sqrt(N1); sheets.forEach((m, i) => { m.visible = i === 0; }); back.visible = meter.visible = meterBox.visible = true; setSheet(sheets[0], 1 + Math.floor(t * 9), n, -.25, 3.9, 0, 1, .55 * n); back.position.x = -.25; const h = 4.9 / Math.sqrt(1 + 8 * seg(t, s, 1.6)); meter.scale.y = h; meter.position.set(3.05, 1.42 + h / 2, 0);
        o.label('Grain', [3.05, 1.42 + h, .3], { from: at('grain') - .1, dx: -60, dy: -90, color: '#ff9a9a' }); if (t > s) o.big(N1 + (N1 > 1 ? ' FRAMES' : ' FRAME'), { from: s, y: 255, size: 180, color: YEL }); } },
    { world: camp, into: 'drop', sfx: [['tap', 'pop'], ['collects', 'riser'], ['five', 'ding']],
      cam: (t, p) => ({ p: [2.5 - p * 3.5, 4.3, 22 - p * 1.2], look: [0, 3.55, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const a = at('tap') - .05, c = at('collects') - .15, x = seg(t, c, 2.4), u = ease(seg(t, a - .5, .5)) * (1 - ease(seg(t, a + .4, .5))); ph5.position.set(0, 3.4, 4); press(tip5, 2.43, 3.4, 4.3, u); tip5.visible = u > .02; amb.intensity = 2.4 * x; lamp.intensity = 6 + 40 * x; kid.position.y = 0; stars.forEach((s, i) => { s.material.emissiveIntensity = .6 + 1.6 * x + .4 * Math.sin(t * 3 + i); }); beams.forEach((b, i) => { b.visible = x > 0 && x < 1; b.flow(t + i * .2, .35, 0, 1); });
        if (t > c) o.count(0, 5, { from: c, len: 2.3, decimals: 1, suffix: ' s', y: 280, size: 210, color: YEL }); else o.big('NIGHT MODE', { from: at('dark') - .1, y: 280, size: 180, color: '#9fc0ff' }); } },
    { world: park, into: 'whip', sfx: [['stack', 'count'], ['tapped', 'pop']],
      cam: (t, p) => ({ p: [4 - p * 5, 4.8, 22.4 - p * .8], look: [0, 3.75, 0], fov: 38 }),
      update: (t, p, { at }) => { const s = at('stack') - .2, m = ease(seg(t, at('some') - .3, .9)), u = ease(seg(t, at('tapped') - .4, .45)); setDog(.1 + p * .6); ph.position.set(0, 3.5, 4); ph.rotation.z = Math.sin(t * 2) * .015; flash.visible = false; press(tip, 2.43, 3.5, 4.3, u); ph.btn.position.z = .19 - u * .08; snap.visible = false;
        ghosts.forEach((g, i) => { const v = pop(seg(t, .5 + i * .1, .3)), st = ease(seg(t, s + i * .05, .5)); g.visible = v > .02; g.position.set(lerp(-1.95 + (i % 3) * 1.6, -1 + i * .16, st), lerp(5.6 - Math.floor(i / 3) * 1.5, 3.2 + i * .2, st), 4.6 + i * .14); g.scale.setScalar(Math.max(.01, v * lerp(.74, 1.25, st))); g.rotation.z = lerp((rand(i) - .5) * .3, 0, st); g.rim.emissiveIntensity = i < 4 ? m * .9 : 0; }); } },
  ];
  shots.thumb = { shot: 0, t: 2.5 };
  return shots;
};
