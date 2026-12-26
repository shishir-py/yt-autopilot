// Example stage: one diorama of the dam that stays on screen, plus three close-up sets.
export default k => {
  const { box, cyl, mat, metal, glow, glass, group, curve, pipe, stream, move, seg, out, ease, pop, rand } = k;
  const FULL = 8.3, LOW = 5.2;

  // ---------- set 1: the dam, sliced down the middle (cut face at z = 0, water left, valley right) ----------
  const dam = k.world({ bg: ['#ffb870', '#5a3550'], size: 20, key: '#ffe2b8', keyPos: [12, 16, 14] });
  const outline = [[0, 0], [.4, 9], [1.7, 9], [2.3, 6], [4.8, 0]];
  const rock = (z, d) => group(k.slab([[-9.5, 0], [11.5, 0], [11.5, -1.4], [-9.5, -1.4]], d, '#b5653a', [0, 0, z]), k.slab([[-9.5, -1.4], [11.5, -1.4], [11.5, -2.6], [-9.5, -2.6]], d, '#8f4a2d', [0, 0, z]), k.slab([[-9.5, -2.6], [11.5, -2.6], [11.5, -4.4], [-9.5, -4.4]], d, '#6d3524', [0, 0, z]));
  const cliffs = group();
  for (let i = 0; i < 7; i++) {
    const h = 9.6 + rand(i) * 4, w = 3.2;
    cliffs.add(box(w, h, 4, ['#c9743f', '#b9643a', '#d08650'][i % 3], [-8 + i * 3, h / 2, -10.5 - rand(i + 3) * 1.2], [0, rand(i) * .3 - .15, 0], .3));
    if (i < 4) cliffs.add(box(w + .05, FULL - 3.6, 4.05, '#e8d9c6', [-8 + i * 3, 3.6 + (FULL - 3.6) / 2, -10.42 - rand(i + 3) * 1.2], [0, rand(i) * .3 - .15, 0], .3)); // pale "bathtub ring"
  }
  const body = group(k.slab(outline, 8.6, '#d2c8b8'), box(1.7, .25, 8.6, '#efe6d6', [1.05, 9.1, -4.3]));
  const lake = k.water(9.7, 8.6, [-9.5, 0, 0]);
  const river = k.water(6.9, 8.6, [4.6, 0, 0], '#2aa3d8'); river.level(.5);
  const front = group(k.slab(outline, 6, '#d9cfbe', [0, 0, 6]), box(1.7, .25, 6, '#efe6d6', [1.05, 9.1, 3]), rock(6, 6));
  const lakeF = k.water(9.7, 6, [-9.5, 0, 6]), riverF = k.water(6.9, 6, [4.6, 0, 6], '#2aa3d8'); riverF.level(.5); front.add(lakeF, riverF);
  const towers = group(...[0, -5].map(z => group(cyl(.62, 8.8, '#c9bca6', [-2.6, 4.4, z - .7]), cyl(.8, .5, '#b5483a', [-2.6, 9, z - .7]))));
  const way = curve([[-5.5, 4.2, .1], [-2.7, 4, .1], [-2.4, 1.6, .1], [-.8, 1, .1], [3, .95, .1], [6, .95, .1], [7.4, .9, .1]]);
  const tube = pipe(curve([[-2.6, 4.4, 0], [-2.4, 1.6, 0], [-.8, 1, 0], [3, .95, 0], [6.1, .95, 0]]), .52, glass('#fff2c9', .3));
  const rush = stream(way, 240, .085, glow('#8fe9ff', .7), .3);
  const hall = group(box(3, 2.8, 5.5, '#d8cdba', [7.4, 1.4, -3.4]), box(3.2, .3, 5.7, '#b5483a', [7.4, 2.9, -3.4]));
  const wheel = group(cyl(.62, .3, metal('#ffb52e'), [0, 0, 0], [Math.PI / 2, 0, 0])); for (let i = 0; i < 8; i++) wheel.add(box(.2, .75, .3, metal('#ffd27a'), [Math.sin(i * .785) * .75, Math.cos(i * .785) * .75, 0], [0, 0, -i * .785 + .5]));
  wheel.position.set(7.4, 1.1, .1);
  const pylons = group(); for (let i = 0; i < 2; i++) for (const s of [-1, 1]) pylons.add(box(.12, 4.4, .12, metal(), [9.4 + i * .8, 2.2, -5 + s * .35], [s * -.13, 0, 0])), pylons.add(box(.1, .1, 2.2, metal(), [9.4 + i * .8, 3.6, -5]));
  const line = k.arrow(1, '#ff4b3a'); // height arrow, rescaled per shot
  dam.add(rock(0, 14), cliffs, body, lake, river, front, towers, tube, rush, hall, wheel, pylons, line);
  const setDam = (t, level, { cut = 1, speed = .35, arrow = 0 } = {}) => {
    lake.level(level, t); lakeF.level(level, t);
    front.position.y = -ease(cut) * 22; front.visible = cut < 1;
    tube.visible = rush.visible = wheel.visible = cut > .3;
    rush.flow(t, speed); wheel.rotation.z = -t * speed * 22;
    line.visible = arrow > 0; line.scale.set(1.5, Math.max(.01, (level - .9) * arrow), 1.5); line.position.set(-5.6, .9, .7);
  };

  // ---------- set 2: turbine and generator, opened up ----------
  const gen = k.world({ bg: ['#215a86', '#081425'], floor: '#12304a', floorY: -4.2 });
  const spin = group(cyl(.28, 6.6, metal('#dfe6ee'), [0, 0, 0]), cyl(1.35, 1.5, '#39424f', [0, 2, 0]));
  for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * Math.PI; spin.add(box(.55, 1.4, .4, i % 2 ? '#ff4b3a' : '#3b8bff', [Math.sin(a) * 1.5, 2, Math.cos(a) * 1.5], [0, a, 0])); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI; spin.add(box(.12, 1.1, 1.3, metal('#ffc24a'), [Math.sin(a) * .85, -2.6, Math.cos(a) * .85], [.35, a, .25])); }
  const coils = group(), copper = metal('#ff8a3d', { emissive: '#ff6a00', emissiveIntensity: 0 });
  for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * Math.PI; if (Math.cos(a - .35) > .55) continue; coils.add(box(.5, 1.9, .55, copper, [Math.sin(a) * 2.5, 2, Math.cos(a) * 2.5], [0, a, 0], .15)); }
  const casing = new k.THREE.Mesh(new k.THREE.TorusGeometry(2.1, .62, 20, 80), glass('#9fdcff', .3)); casing.rotation.x = Math.PI / 2; casing.position.y = -2.6;
  const swirl = curve([[-8, -2.6, 2.1], [-3, -2.6, 2.1], [0, -2.6, 2.1], [1.9, -2.6, .9], [1.9, -2.6, -.9], [0, -2.6, -2], [-1.8, -2.6, -.8], [-1.2, -2.7, .6], [0, -3, .5], [0, -4.4, 0]]);
  const jet = stream(swirl, 330, .09, glow('#6fd8ff', .6), .36);
  const wire = curve([[2.7, 2.6, 0], [4, 3.2, 0], [5, 5, -1], [8, 6, -2]]), juice = stream(wire, 40, .1, glow('#ffe14d', 4), .04);
  gen.add(spin, coils, casing, jet, pipe(wire, .09, '#20242c'), juice);

  // ---------- set 3: two tanks, same depth, different width, nozzles lined up so the jets can be compared ----------
  const lab = k.world({ bg: ['#5a46d6', '#150f3d'] });
  const TOP = 5.9, tank = (y, w) => {               // right wall stays at x = 1.6
    const g = new k.THREE.Group(), q = k.water(1, 2.4, [-1, .1, 1.2], '#1b93f5', .85), shell = group(box(1, 4.2, .06, glass('#d9d2ff', .2), [-.5, 2.1, -1.25]), box(.06, 4.2, 2.5, glass('#d9d2ff', .3), [-1, 2.1, 0]), box(.06, 4.2, 2.5, glass('#d9d2ff', .3), [0, 2.1, 0]), box(1.02, .25, 2.9, '#cfc6ff', [-.5, -.1, 0]), q);
    g.add(shell, cyl(.2, .5, metal('#ffc24a'), [.2, .55, .3], [0, 0, Math.PI / 2])); g.position.set(1.6, y, 0); shell.scale.x = w; lab.add(g); return { q, shell };
  };
  const thin = tank(TOP, 1.5), wide = tank(0, 1.5);
  const drops = [0, 1].map(() => { const m = new k.THREE.InstancedMesh(new k.THREE.SphereGeometry(.12, 12, 8), glow('#6fd8ff', .7), 60); m.frustumCulled = false; lab.add(m); return m; });
  const tmp = new k.THREE.Object3D();
  const spray = (t, i, depth) => { // jet speed follows Torricelli: the square root of depth, nothing else
    const v = 1.5 * Math.sqrt(depth), y0 = (i ? 0 : TOP) + .55;
    for (let j = 0; j < 60; j++) { const u = ((j / 60 + t * 1.3) % 1) * .68; tmp.position.set(2 + v * u * 1.25, y0 - 5.5 * u * u + (rand(j) - .5) * .08, .3 + (rand(j + 5) - .5) * .12); tmp.updateMatrix(); drops[i].setMatrixAt(j, tmp.matrix); }
    drops[i].instanceMatrix.needsUpdate = true;
  };

  // ---------- set 4: all 17 generators ----------
  const row = k.world({ bg: ['#1f3f66', '#070d1b'], floor: '#16263f', size: 14 });
  const units = [...Array(17)].map((_, i) => {
    const r = Math.min(3, i >> 2), n = r === 3 ? 5 : 4, c = i - r * 4;
    const ok = metal('#e8eef5', { metalness: .3 }), lamp = glow('#35e08a', 1.6), top = group(box(1.1, .16, .2, '#20304a', [0, 1.42, 0]), box(.2, .16, 1.1, '#20304a', [0, 1.42, 0]));
    const g = group(cyl(.82, 1.2, ok, [0, .6, 0]), cyl(.9, .2, lamp, [0, .22, 0]), cyl(.5, .25, metal('#aab6c4'), [0, 1.3, 0]), top);
    g.position.set((c - (n - 1) / 2) * 2.05, 0, (r - 1.5) * 2.5); row.add(g); return { g, ok, lamp, top };
  });
  const order = [...Array(17).keys()].sort((a, b) => rand(a + 2) - rand(b + 2)), white = new k.THREE.Color('#e8eef5'), red = new k.THREE.Color('#ff3b30'), green = new k.THREE.Color('#35e08a');

  const shots = [
    { world: dam, sfx: [['third', 'down']],
      cam: (t, p) => ({ p: [27 - p * 7, 21 - p * 3, 40 - p * 3], look: [.6, 3.4, 0], fov: 36 }),
      update: (t, p, { at }) => setDam(t, move(t, at('lost') - .2, 2.4, FULL, LOW), { cut: 0 }) },
    { world: dam, into: 'cut', sfx: [['open', 'boom'], ['open', 'whoosh']],
      cam: (t, p) => ({ p: [20 - ease(p) * 13, 18 - ease(p) * 9, 37 - ease(p) * 2], look: [.6, 3.6, -1], fov: 36 }),
      update: (t, p, { at }) => setDam(t, FULL, { cut: seg(t, at('cut'), 1) }) },
    { world: dam, into: 'glide', sfx: [['drops', 'splash'], ['slams', 'boom']],
      cam: (t, p, at) => { const a = move(t, at('rushes') - .2, 2.6, 0, 1); return { p: [-2 + a * 9.8, 7 - a * 4, 24 - a * 9], look: [-1.6 + a * 8.2, 4.8 - a * 3.2, 0], shake: .05 * (1 - seg(t, at('slams'), .4)) * (t > at('slams')) }; },
      update: (t, p, { at, o }) => { setDam(t, FULL, { speed: .3 });
        o.label('Intake tower', [-2.6, 7, 0], { from: at('towers') - .2, until: at('pipes') - .3, dx: 240, dy: -60 });
        o.label('30 ft wide', [1, 1.4, .5], { from: at('30'), until: at('slams') - .1, dx: 60, dy: -260, color: '#ffc22e' });
        o.label('Turbine', [7.4, 1.6, .4], { from: at('turbine'), dx: 130, dy: -330 }); } },
    { world: gen, into: 'whip', sfx: [['coils', 'zap'], ['electricity', 'ding']],
      cam: (t, p, at) => { const a = move(t, at('spins') - .1, 1.4, 0, 1); return { p: [6 - a * 3.5, 1 + a * 4.2, 19 + a * 1], look: [.2, -1.2 + a * 1.4, 0], fov: 38 }; },
      update: (t, p, { at, o }) => { spin.rotation.y = -t * 5; jet.flow(t, .3); const on = seg(t, at('copper'), .4); copper.emissiveIntensity = on * (.35 + .25 * Math.sin(t * 22)); juice.visible = on > 0; juice.flow(t, .9);
        o.label('Magnets', [-.6, 2.5, 1.5], { from: at('magnets'), dx: -230, dy: -330 });
        o.label('Copper coils', [1.9, 2.7, -1.6], { from: at('copper'), dx: 210, dy: -300, color: '#ff9a4d' }); } },
    { world: lab, into: 'whip', sfx: [['wider', 'pop'], ['harder', 'tick'], ['deeper', 'riser']],
      cam: (t, p, at) => ({ p: [2.5 - p * 2, 9, 30 - p * 2], look: [.1, 3.7, 0], fov: 37 }),
      update: (t, p, { at, o }) => {
        const d = move(t, at('deeper') - .35, .9, 1.6, 3.8); wide.shell.scale.x = move(t, at('ten') - .2, .7, 1.5, 6.4);
        thin.q.level(d, t); wide.q.level(d, t); spray(t, 0, d - .4); spray(t, 1, d - .4);
        o.big(t < at('deeper') - .3 ? 'WIDER: SAME PUSH' : 'DEEPER: MORE PUSH', { from: t < at('deeper') - .3 ? at('push') - .1 : at('deeper') - .3, y: 235, size: 130, color: t < at('deeper') - .3 ? '#fff' : '#ffc22e' }); } },
    { world: dam, into: 'punch', sfx: [['drops', 'down']],
      cam: (t, p) => ({ p: [-10 + p * 3, 11 - p * 1.5, 27 - p * 2], look: [-3, 4.6, -1], fov: 38 }),
      update: (t, p, { at, o }) => { setDam(t, move(t, at('Lake'), 1.7, FULL, LOW), { speed: .3 - .16 * seg(t, at('drops'), 1), arrow: 1 });
        o.label('Old waterline', [-5, FULL - .1, -8.3], { from: at('drops'), dx: 40, dy: -260 }); } },
    { world: dam, into: 'glide', sfx: [['2074', 'ding'], ['1035', 'count']],
      cam: (t, p) => ({ p: [6 + p * 3, 11, 38 - p * 2], look: [.6, 5.2, -1], fov: 37 }),
      update: (t, p, { at, o }) => { setDam(t, t < at('With') - .2 ? move(t, 0, .8, LOW, FULL) : move(t, at('With') - .1, 1.8, FULL, LOW), { speed: .2 });
        const late = t > at('With'); o.count(late ? 2074 : 0, late ? 1274 : 2074, late ? { from: at('1035'), len: 1.3, color: '#ff5a48', label: 'megawatts, lake near 1,035 ft' } : { from: .3, len: at('2074') - .2, label: 'megawatts at its best' }); } },
    { world: row, into: 'whip', sfx: [['12', 'zap'], ['damage', 'down']],
      cam: (t, p) => ({ p: [6 - p * 6, 24, 21 - p * 1.5], look: [0, .6, 1.2], fov: 36 }),
      update: (t, p, { at, o }) => {
        units.forEach((u, i) => { const n = order.indexOf(i), hit = n < 12 ? seg(t, at('12') + n * .07, .2) : 0; u.ok.color.copy(white).lerp(red, hit * .85); u.lamp.color.copy(green).lerp(red, hit); u.lamp.emissive.copy(u.lamp.color);
          u.top.rotation.y = t * 6 * (1 - hit) ; u.g.position.x = u.g.userData.x ??= u.g.position.x; u.g.rotation.z = hit * .05 * Math.sin(t * 60 + i); });
        if (t < at('Below')) o.big('2 FT TO GO', { from: at('two'), y: 330, size: 190 }); else o.big('12 OF 17 AT RISK', { from: at('12'), y: 330, size: 160, color: '#ff5a48' }); } },
    { world: dam, into: 'whip', sfx: [['382', 'boom'], ['height', 'riser']],
      cam: (t, p, at) => { const a = move(t, at('really') - .3, 2.2, 0, 1); return { p: [-7 + a * 24, 8 + a * 8, 26 + a * 13], look: [-3 + a * 3.6, 5 - a * 1.2, -1], fov: 37 - a }; },
      update: (t, p, { at, o }) => { setDam(t, t < at('really') ? LOW - .7 : move(t, at('runs') - .2, 2.2, LOW - .7, LOW), { speed: .12, arrow: out(seg(t, 0, .5)) });
        if (t < at('dam') - .3) o.count(1274, 382, { from: .1, len: at('382'), color: '#ff5a48', label: 'megawatts left' }); else o.big('IT RUNS ON HEIGHT', { from: at('height') - .15, y: 330, size: 165, color: '#ffc22e' }); } },
  ];
  shots.thumb = { shot: 5, t: 2.4 };
  return shots;
};
