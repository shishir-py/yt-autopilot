// Einstein and Szilard's fridge: a 1920s kitchen, the cut-open cycle, a leaking seal, the liquid metal pump, a Berlin lab, a reactor pool.
export default k => {
  const { box, cyl, ball, ring, mat, metal, glow, glass, group, curve, pipe, stream, move, seg, out, ease, pop, rand, sign, slab, THREE } = k;
  const MINT = '#a9dcc3', CREAM = '#fff3d9', RED = '#e2382f';

  // ---------- props ----------
  const compressor = () => { const g = group(cyl(1.05, 1.1, '#e9eef0', [0, .55, 0]), cyl(1.05, .35, '#d5dde0', [0, 1.25, 0], undefined, .6), cyl(.3, .22, metal(), [0, 1.52, 0])); for (let i = 0; i < 9; i++) g.add(cyl(1.13, .05, metal('#c2ccd4'), [0, .14 + i * .11, 0])); g.add(box(.5, .3, .12, RED, [0, .6, 1.12], undefined, .04)); return g; };
  const fridge = (color = '#dccba2') => {
    const g = group(box(3.2, 4.6, 2.3, color, [0, 3.1, 0], undefined, .22), box(2.7, 3.9, .16, '#e9dcbc', [0, 3.1, 1.17], undefined, .12), box(.16, .95, .22, metal('#e6ebef'), [1.08, 3.3, 1.3], undefined, .06));
    for (const y of [1.7, 4.5]) g.add(box(.42, .22, .14, metal('#e6ebef'), [-1.28, y, 1.24], undefined, .04));
    for (const x of [-1.25, 1.25]) for (const z of [-.85, .85]) g.add(cyl(.1, .85, metal('#dfe5ea'), [x, .42, z], undefined, .15)); return g;
  };
  const tiles = (w, a, b, n = 10, m = 8, z0 = -4) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) g.add(box(1.36, .1, 1.36, (i + j) % 2 ? a : b, [(i - (n - 1) / 2) * 1.4, -.06, z0 + j * 1.4], undefined, .02)); return g; };
  const milk = pos => group(cyl(.3, .85, '#fff', pos), cyl(.3, .4, '#fff', [pos[0], pos[1] + .62, pos[2]], undefined, .14), cyl(.17, .1, '#2f6fe0', [pos[0], pos[1] + .86, pos[2]]));
  const food = () => group(milk([-.75, .46, 0]), milk([-.05, .46, -.2]), slab([[0, 0], [1.05, 0], [1.05, .62]], .7, '#ffc83d', [.35, .05, .4]), ball(.27, '#e2382f', [-.8, 1.9, .1]), ball(.27, '#e2382f', [-.3, 1.9, -.1]), ball(.27, '#6cbf4a', [.25, 1.9, .15]), cyl(.42, .5, '#ff8f3d', [.85, 1.92, 0]));

  // ---------- set 1: kitchen ----------
  const kit = k.world({ bg: ['#7fcdb8', '#2d6a68'], size: 15, key: '#fff1d2', keyPos: [7, 12, 13] });
  kit.add(tiles(1, '#fbf6e9', '#20303a'), box(16, 12, .3, MINT, [0, 6, -4.6]), box(16, .25, .5, '#fffaf0', [0, 4.3, -4.4]));
  for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) kit.add(box(1.3, 1.3, .12, j % 2 ? '#d5f0e4' : '#c5e8d8', [(i - 5) * 1.38, .7 + j * 1.38, -4.4], undefined, .04));
  kit.add(box(3.6, 3.2, .2, CREAM, [-3.3, 7.2, -4.4]), box(3.1, 2.7, .24, glow('#ffe7a3', .7), [-3.3, 7.2, -4.38]), box(.14, 2.7, .3, CREAM, [-3.3, 7.2, -4.36]), box(3.1, .14, .3, CREAM, [-3.3, 7.2, -4.36]));
  kit.add(box(2.6, 2.6, 2, '#3c8f86', [4.1, 1.3, -2.6]), box(2.9, .2, 2.3, CREAM, [4.1, 2.7, -2.6]), cyl(.42, .5, RED, [3.7, 3.05, -2.4]), cyl(.1, 1.2, '#4aa35a', [3.7, 3.7, -2.4]), ball(.42, '#ffcf3d', [3.7, 4.4, -2.4]));
  const fr = fridge(), motor = compressor(), scrap = [...Array(12)].map((_, i) => { const g = i % 3 === 0 ? k.gear(.42, 9, metal(['#ffd15c', '#c8d3dc'][i % 2]), .18) : i % 3 === 1 ? cyl(.2, .7, metal('#c8d3dc')) : ring(.3, .09, metal('#ff8a3d')); kit.add(g); return g; }); kit.add(fr, motor);

  // ---------- set 2: cycle, cut open ----------
  const cyc = k.world({ bg: ['#2c7fa3', '#0c1f38'], floor: '#1d4f73', size: 15 });
  const glassCase = group(box(3.6, 4.8, .12, '#e9eef0', [0, 3.2, -1.3]), box(.16, 4.8, 2.6, '#dfe6ea', [-1.8, 3.2, 0]), box(.16, 4.8, 2.6, glass('#e6f7ff', .3), [1.8, 3.2, 0]), box(3.76, .18, 2.6, '#dfe6ea', [0, .8, 0]), box(3.76, .18, 2.6, '#dfe6ea', [0, 5.6, 0]), box(3.4, .07, 2.2, glass('#d9f3ff', .5), [0, 2.55, 0]));
  const fd = food(); fd.position.set(-.1, .9, .2); fd.scale.setScalar(1); 
  const zig = (x, z, y0, y1, w, n) => { const p = []; for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n, s = i % 2 ? 1 : -1; p.push([x - s * w, y, z], [x + s * w, y, z]); } return p; };
  const hotC = curve([[.9, 6.6, 0], [2.3, 6.7, 0], ...zig(3.05, 0, 5.8, 1.6, .55, 6), [2.6, 1.1, 0]]), coldC = curve([[2.6, 1.1, 0], [1.9, 3.6, -.6], [1.3, 5.2, -.8], ...zig(0, -.9, 5.1, 3.6, 1.2, 4), [-1.4, 5.2, -.6], [-1.3, 6.1, 0], [-.7, 6.6, 0]]);
  const hotP = pipe(hotC, .15, glass('#ffb08a', .45)), coldP = pipe(coldC, .13, glass('#b8ecff', .5)), hotS = stream(hotC, 90, .1, glow('#ff4a1c', 1.6), .04), coldS = stream(coldC, 90, .1, glow('#3fd0ff', 1.4), .04);
  const barrel = group(cyl(.85, 1.5, glass('#e6eef5', .35), [0, 6.65, 0], [0, 0, Math.PI / 2]), box(2.2, .16, 1.6, '#4b5563', [0, 5.8, 0])), piston = group(cyl(.78, .28, metal('#ffd15c'), [0, 0, 0], [0, 0, Math.PI / 2]), cyl(.12, 1.7, metal(), [-.85, 0, 0], [0, 0, Math.PI / 2])), wheel = group(k.gear(.75, 14, metal('#4b5563'), .22), ball(.13, RED, [.5, 0, .26])); piston.position.set(0, 6.65, 0); wheel.position.set(-2.4, 6.65, 0);
  const heat = [0, 1, 2, 3].map(i => { const s = stream(curve([[3.7, 1.9 + i, .3], [4.3, 2.4 + i, .6], [4.5, 3.3 + i, .7], [5.2, 4 + i, .8]]), 9, .12, glow('#ff7a2b', 1.5), .12); cyc.add(s); return s; });
  const soak = [0, 1, 2].map(i => { const s = stream(curve([[-.75 + i * .8, 1.6, .7], [-.6 + i * .6, 2.9, .6], [-.4 + i * .5, 3.8, .1], [0, 4.5, -.7]]), 9, .11, glow('#ff7a2b', 1.3), .1); cyc.add(s); return s; });
  const frost = [...Array(22)].map((_, i) => { const f = box(.13, .13, .13, glow('#e6fbff', .7), [(rand(i) - .5) * 2.7, 3.4 + rand(i + 9) * 1.9, -.65 + rand(i + 3) * .3], [rand(i), rand(i + 1), 0]); cyc.add(f); return f; });
  cyc.add(glassCase, fd, hotP, coldP, hotS, coldS, barrel, piston, wheel, box(1.7, .2, 1.8, '#4b5563', [-2.4, 5.75, 0]), box(3.8, .3, 2.8, '#7c8794', [0, .55, 0]));
  const setCyc = (t, { hot = 1, cold = 1, out: ex = 0, inn = 0 } = {}) => { const a = t * 6; wheel.rotation.z = a; piston.position.x = .1 + Math.cos(a) * .4; hotS.flow(t, .22, 0, hot); coldS.flow(t, .22, 0, cold); hotS.visible = hot > 0; coldS.visible = cold > 0; heat.forEach((s, i) => { s.visible = ex > 0; s.flow(t + i * .3, .5, 0, ex); }); soak.forEach((s, i) => { s.visible = inn > 0; s.flow(t + i * .3, .5, 0, inn); }); frost.forEach((f, i) => { f.scale.setScalar(Math.max(.01, pop(seg(cold, .4 + rand(i) * .5, .15)))); }); };

  // ---------- set 3: the seal ----------
  const seal = k.world({ bg: ['#5b6f3a', '#12180f'], size: 13, key: '#fff7cf' });
  const iron = metal('#8995a1', { roughness: .45, metalness: .55 }), housing = group(box(5.2, 7, 3, mat('#46505c', { roughness: .5 }), [-3.7, 3.6, -.3], undefined, .3), cyl(1.75, .7, iron, [-.9, 3.6, 0], [0, 0, Math.PI / 2]));
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; housing.add(cyl(.17, .25, metal('#dfe6ec'), [-.45, 3.6 + Math.sin(a) * 1.4, Math.cos(a) * 1.4], [0, 0, Math.PI / 2])); }
  const shaft = group(cyl(.62, 7, metal('#e6ebf0'), [1.6, 0, 0], [0, 0, Math.PI / 2]), box(6, .1, .1, '#e2382f', [2, .6, 0])), rubber = [...Array(12)].map((_, i) => { const m = k.mesh(new THREE.TorusGeometry(.86, .25, 14, 8, Math.PI / 6 + .02), mat('#d8342b', { roughness: .8 }), [0, 0, 0]); const g = group(m); m.rotation.z = i * Math.PI / 6; g.rotation.y = Math.PI / 2; g.position.set(-.3, 3.6, 0); seal.add(g); return g; }); shaft.position.set(0, 3.6, 0);
  const gas = [...Array(4)].map((_, i) => { const a = -.4 + i * .8, s = stream(curve([[-.2, 3.6 + Math.sin(a) * .8, Math.cos(a) * .9], [.7, 3.8 + Math.sin(a) * 1.5, Math.cos(a) * 1.6], [1.6, 4.9 + Math.sin(a) * 1.8, 2], [1.2 + i * .5, 7.4, 2.4]]), 34, .2, new THREE.MeshStandardMaterial({ color: '#b6ff3a', emissive: '#7fd400', emissiveIntensity: .9, transparent: true, opacity: .6 }), .3); seal.add(s); return s; });
  seal.add(housing, shaft);

  // ---------- set 4: the newspaper and two desks ----------
  const desk = k.world({ bg: ['#33415c', '#0e1220'], size: 13, key: '#ffd08a', keyPos: [4, 12, 8] });
  desk.add(box(11, .4, 8, '#7a4a2b', [0, -.2, 0], undefined, .1)); for (let i = 0; i < 7; i++) desk.add(box(11, .02, .04, '#5a331b', [0, .01, -3.4 + i * 1.1]));
  const paper = group(box(4.2, .06, 5.4, '#f3ead4', [0, 0, 0], undefined, .02), sign('BERLIN', { w: 3.7, h: 1.1, size: .95, color: '#1b1a17', pos: [0, .04, -1.95], rot: [-Math.PI / 2, 0, 0] }), box(3.8, .02, .05, '#1b1a17', [0, .04, -1.3]), sign('1926', { w: 1.5, h: .6, size: .95, color: RED, pos: [1.1, .04, -.85], rot: [-Math.PI / 2, 0, 0] }), box(1.7, .02, 1.7, '#b9ae96', [-.95, .04, -.2]), box(.62, .03, 1.1, '#4b473e', [-.95, .06, -.15]), box(.4, .035, .25, '#6d675a', [-.95, .065, -.85]));
  for (let i = 0; i < 9; i++) paper.add(box(1.7, .02, .08, '#8d8573', [1.05, .04, -.35 + i * .2])); for (let i = 0; i < 6; i++) paper.add(box(3.8 - rand(i) * .5, .02, .08, '#8d8573', [0, .04, 1.45 + i * .2]));
  desk.add(paper, cyl(.6, .15, '#24443c', [-4, .1, -2.4]), cyl(.06, 3, metal('#caa24a'), [-4, 1.6, -2.4]), cyl(1, .75, '#2f7f63', [-4, 3.2, -2.4], undefined, .5));
  const draw = group(box(4.4, .05, 3.4, '#2a5aa8', [0, 0, 0], undefined, .02), sign('NO MOTOR', { w: 3.4, h: .6, size: .9, color: '#e9f3ff', pos: [0, .04, 1.1], rot: [-Math.PI / 2, 0, 0] })); for (let i = 0; i < 9; i++) draw.add(box(4.2, .01, .015, '#5f8bd0', [0, .035, -1.5 + i * .37])), draw.add(box(.015, .01, 3.2, '#5f8bd0', [-1.9 + i * .47, .035, 0]));
  draw.add(box(.05, .02, 1.9, '#fff', [-.45, .04, -.45]), box(.05, .02, 1.9, '#fff', [.45, .04, -.45])); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) draw.add(box(.32, .02, .28, '#ffd15c', [s * .72, .045, -1.15 + i * .46])); desk.add(draw);
  const ein = k.person('#c9b79a', [-1.9, 0, 0], 1.15), szi = k.person('#3f6fd8', [1.9, 0, 0], 1.15); szi.add(cyl(.34, .1, '#20242c', [0, 1.95, 0])); desk.add(ein, szi);

  // ---------- set 5: the pump ----------
  const pump = k.world({ bg: ['#7a38d6', '#190b38'], floor: '#40207d', size: 16 });
  const tube = group(cyl(1.02, 9, glass('#dff1ff', .24), [0, 4.6, 0]), cyl(1.25, .35, metal('#dfe6ec'), [0, .2, 0]), cyl(1.25, .35, metal('#dfe6ec'), [0, 9.1, 0])), slug = group(cyl(.92, 2.2, metal('#eef4fa', { roughness: .08, metalness: .95, emissive: '#7f97b8', emissiveIntensity: .35 }), [0, 0, 0]), ball(.92, metal('#eef4fa', { roughness: .08, metalness: .95, emissive: '#7f97b8', emissiveIntensity: .35 }), [0, 1.0, 0]), ball(.92, metal('#eef4fa', { roughness: .08, metalness: .95, emissive: '#7f97b8', emissiveIntensity: .35 }), [0, -1.0, 0])); slug.children[1].scale.y = .35; slug.children[2].scale.y = .35;
  const coils = [...Array(6)].map((_, i) => { const m = metal('#c96a2e', { roughness: .35, metalness: .4, emissive: '#ff9a1f', emissiveIntensity: 0 }), g = group(...[0, 1, 2, 3].map(j => k.mesh(new THREE.TorusGeometry(1.42 + (j % 2) * .16, .13, 12, 40, Math.PI * 1.35), m, [0, j * .2, 0], [Math.PI / 2, 0, 0]))); g.children.forEach(c => { c.rotation.z = Math.PI * .83 - Math.PI * 0; }); g.position.y = 1.1 + i * 1.12; g.m = m; pump.add(g); return g; });
  const squeeze = new THREE.InstancedMesh(new THREE.SphereGeometry(.12, 10, 8), glow('#6fe8ff', 1), 70), O = new THREE.Object3D(); squeeze.frustumCulled = false; pump.add(tube, slug, squeeze);
  for (const s of [-1, 1]) pump.add(box(.35, 9.4, .5, '#2b1657', [s * 2.35, 4.7, -.9], undefined, .1), box(5, .35, .6, '#2b1657', [0, s > 0 ? 9.4 : .1, -1], undefined, .1));
  const setPump = (t, on, amp = 1) => { const ph = t * 2.6, y = 3.6 - Math.cos(ph) * 1.9 * amp * on; slug.position.y = y; slug.scale.set(1 + Math.sin(t * 9) * .012, 1, 1 - Math.sin(t * 9) * .012);
    coils.forEach((c, i) => { const d = Math.abs(c.position.y + .3 - (y + Math.sign(Math.sin(ph)) * .9)); c.m.emissiveIntensity = on * Math.max(0, 1.6 - d * 1.1); });
    const lo = y + 1.35, hi = 8.8; for (let i = 0; i < 70; i++) { const a = rand(i) * 6.28 + t * .6, r = Math.sqrt(rand(i + 7)) * .78; O.position.set(Math.cos(a) * r, lo + (hi - lo) * ((rand(i + 31) + Math.sin(t * 2 + i) * .03 + 1) % 1), Math.sin(a) * r); O.updateMatrix(); squeeze.setMatrixAt(i, O.matrix); } squeeze.instanceMatrix.needsUpdate = true; };

  // ---------- set 6: Berlin lab ----------
  const lab = k.world({ bg: ['#d8b45a', '#4a2f1c'], size: 14, key: '#fff0c8' });
  lab.add(tiles(1, '#b7925c', '#a37d49', 10, 7), box(16, 12, .3, '#7d8f7a', [0, 6, -5]), box(3.4, 3.8, .2, CREAM, [3, 6.2, -4.8]), box(3, 3.4, .24, glow('#cfe8ff', .55), [3, 6.2, -4.78]), box(.12, 3.4, .3, CREAM, [3, 6.2, -4.74]), box(4.2, 2.8, .16, '#24443c', [-2.9, 6.3, -4.75]), box(4.5, .16, .3, '#7a4a2b', [-2.9, 4.85, -4.7]), sign('BERLIN 1931', { w: 3.8, h: 1, size: .9, color: '#eafff2', pos: [-2.9, 6.5, -4.64] }));
  const lf = fridge('#e6ecee'), mini = group(cyl(.42, 1.7, glass('#dff1ff', .5), [0, .95, 0]), ...[0, 1, 2, 3, 4].map(i => ring(.56, .12, metal('#d9772f', { emissive: '#ff9a1f', emissiveIntensity: .4 }), [0, .3 + i * .3, 0], [Math.PI / 2, 0, 0])), cyl(.62, .18, metal(), [0, 1.9, 0]), cyl(.8, .16, metal(), [0, .08, 0]));
  const shaker = group(lf, mini); mini.position.y = 5.4; lab.add(shaker); const men = [k.person('#f4f7f8', [-3.2, 0, 1.6], 1.25), k.person('#f4f7f8', [3.2, 0, 1.8], 1.2)]; men.forEach(m => lab.add(m));
  const waves = [...Array(5)].map(() => { const r = ring(1, .05, glow('#ff5a2b', 1.3), [0, 6.4, .4]); r.material.transparent = true; r.castShadow = false; lab.add(r); return r; });

  // ---------- set 7: ordinary fridges win ----------
  const shop = k.world({ bg: ['#e4574f', '#4a1020'], floor: '#a3303a', size: 18 });
  const army = [...Array(9)].map((_, i) => { const g = group(fridge(['#e2d3ae', '#cfeadd', '#cfe0f5'][i % 3]), (() => { const c = compressor(); c.position.y = 5.4; c.scale.setScalar(.85); return c; })()); g.scale.setScalar(.62); shop.add(g); return g; });
  const loser = group(fridge('#aab4b8'), (() => { const m = mini.clone(); m.position.set(0, 5.4, 0); return m; })()); loser.scale.setScalar(.62); shop.add(loser);
  const tank = group(cyl(.75, 2.3, '#35b6ff', [0, 1.2, 0]), ball(.75, '#35b6ff', [0, 2.3, 0]), cyl(.2, .5, metal(), [0, 3.1, 0]), sign('FREON', { w: 1.35, h: .55, size: .9, color: '#fff', pos: [0, 1.35, .8] })); tank.scale.setScalar(1.25); shop.add(tank);

  // ---------- set 8: the reactor ----------
  const rx = k.world({ bg: ['#0c3a55', '#030a14'], size: 15, light: .8 });
  const poolG = group(k.mesh(new THREE.CylinderGeometry(3.4, 3.4, 6.4, 48, 1, true, Math.PI * .5 + .35, Math.PI * 2 - Math.PI - .7), mat('#93a3b0', { side: THREE.DoubleSide }), [0, 3.2, 0]), cyl(3.5, .3, '#6d7d8a', [0, 0, 0]));
  const rods = []; for (let i = 0; i < 19; i++) { const r = i === 0 ? 0 : i < 7 ? .62 : 1.24, a = i < 7 ? i * Math.PI / 3 : i * Math.PI / 6, rod = cyl(.2, 3.6, glow('#ff8a2b', 1.1), [Math.sin(a) * r, 2.4, Math.cos(a) * r]); rods.push(rod); rx.add(rod, cyl(.23, .16, metal(), [Math.sin(a) * r, 4.25, Math.cos(a) * r])); }
  const loop = curve([[0, 4.6, 0], [0, 6.2, 0], [1.6, 7.2, .6], [3.1, 6.6, 1.2], [3.1, 4, 1.4], [3.1, 1.6, 1.4], [1.9, .7, 1], [0, .5, 0], [0, 2, 0], [0, 4.6, 0]]), sodium = stream(loop, 170, .15, metal('#f0f5fa', { emissive: '#9fc4e8', emissiveIntensity: .7 }), .1);
  const rxCoils = [0, 1, 2, 3, 4].map(i => { const m = metal('#d9772f', { emissive: '#ff9a1f', emissiveIntensity: .4 }), r = ring(.62, .17, m, [3.1, 2.7 + i * .55, 1.4], [Math.PI / 2, 0, 0]); r.m = m; rx.add(r); return r; });
  rx.add(poolG, pipe(loop, .34, glass('#cfe9ff', .28)), sodium);

  const jolt = (t, a) => [Math.sin(t * 61) * a, Math.sin(t * 47) * a];
  const shots = [
    { world: kit, sfx: [['no', 'whoosh'], ['moving', 'pop']],
      cam: (t, p) => ({ p: [6 - p * 5, 6.4 - p, 23 - p * 4], look: [0, 3.9, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const m = at('no') - .1, u = seg(t, m, .7), [jx] = jolt(t, .035 * (1 - u)); motor.position.set(jx + u * 1.5, 5.4 + u * u * 9 + (1 - u) * .28 * Math.abs(Math.sin(t * 8)), 0); motor.rotation.z = -u * 1.4 + (1 - u) * .07 * Math.sin(t * 8); motor.visible = u < 1; fr.position.x = jx * .5; fr.rotation.z = 0;
        scrap.forEach((g, i) => { const v = seg(t, at('no', 2) - .15 + (i % 6) * .09, 1.1); g.visible = v > 0 && v < 1; const a = (rand(i) - .5) * 9; g.position.set(a * v, 5.3 + v * 7 - v * v * 9, 1.2 + v * (1 + rand(i + 3) * 2)); g.rotation.set(t * 5 + i, t * 4, i); });
        } },
    { world: cyc, into: 'punch', sfx: [['open', 'whoosh'], ['squeezes', 'tick'], ['outside', 'riser']],
      cam: (t, p) => ({ p: [5 - p * 3, 6.6, 25 - p * 1.5], look: [.7, 4.1, 0], fov: 38 }),
      update: (t, p, { at, o }) => { setCyc(t, { hot: .02 + out(seg(t, at('squeezes') - .2, 1.6)), cold: 0, ex: out(seg(t, at('dump') - .2, .8)) }); o.label('Motor', [-2.4, 7, .3], { from: at('motor') - .1, until: at('coils') - .1, dx: 60, dy: -210 }); o.label('Hot gas', [2.6, 6.2, .2], { from: at('hot') - .1, until: at('dump') - .2, dx: 0, dy: -200, color: '#ffb08a' }); o.label('Heat out', [4.2, 4.3, .4], { from: at('dump') - .1, dx: -80, dy: -330, color: '#ff9a5a' }); } },
    { world: cyc, into: 'glide', sfx: [['freezing', 'pop'], ['soaks', 'riser']],
      cam: (t, p) => ({ p: [-3 + p * 2, 5, 21.5 - p * 1], look: [.75, 3.7, 0], fov: 38 }),
      update: (t, p, { at, o }) => { setCyc(t + 7, { hot: 1, cold: out(seg(t, at('expands') - .4, 1.4)), ex: 1, inn: out(seg(t, at('soaks') - .1, .8)) }); o.label('Freezing cold', [-.6, 4.9, -.7], { from: at('freezing') - .1, until: at('soaks') + .1, dx: 60, dy: -420, color: '#a8ecff' }); o.label('Heat from food', [.3, 2.8, .6], { from: at('soaks') + .2, dx: 60, dy: -560, color: '#ff9a5a' }); } },
    { world: seal, into: 'whip', sfx: [['poison', 'down'], ['leaked', 'zap']],
      cam: (t, p) => ({ p: [8 - p * 3, 5.4, 17 - p * 2], look: [.2, 4, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const l = seg(t, at('leaked') - .7, .7), g = seg(t, at('poison') - .3, .6); shaft.rotation.x = t * 7; rubber.forEach((r, i) => { const c = i === 2 || i === 5 || i === 9 ? l : 0; r.position.set(-.3 + c * .5, 3.6 + (i === 2 ? c * .3 : -c * .1), c * .25); r.children[0].material.color.set(c ? '#6e1712' : '#d8342b'); });
        gas.forEach((s, i) => { s.visible = l > 0; s.flow(t + i, .3, 0, out(l)); }); o.label('Rubbing seal', [-.2, 4.5, .7], { from: at('seals') - .1, dx: 180, dy: -330 }); if (g > 0) o.big('POISON GAS', { from: at('poison') - .1, until: at('seals') - .2, y: 330, size: 190, color: '#c8ff5a' }); } },
    { world: desk, into: 'whip', sfx: [['1926', 'boom'], ['teamed', 'pop']],
      cam: (t, p, at) => { const a = ease(seg(t, at('teamed') - .5, .9)); return { p: [2.5 - p * 2, 14 - a * 6, 9 + a * 9], look: [0, .4 + a * 1.4, a * -.2], fov: 38 }; },
      update: (t, p, { at, o }) => { const u = out(seg(t, 0, .6)), a = ease(seg(t, at('teamed') - .5, .7)); paper.position.set(0, .1 + (1 - u) * 6, -.2 - a * 9); paper.rotation.set(0, (1 - u) * 5 + .08, 0); paper.visible = a < 1; draw.visible = ein.visible = szi.visible = a > 0; draw.position.set(0, 2.6, -1.8 + (1 - a) * 9); draw.rotation.x = 1.1; draw.scale.setScalar(1.25); ein.position.set(-2.1 - (1 - a) * 5, 0, 1.6); szi.position.set(2.1 + (1 - a) * 5, 0, 1.6); ein.position.y = Math.abs(Math.sin(t * 4)) * .1; szi.position.y = Math.abs(Math.sin(t * 4 + 1)) * .1;
        const e = at('teamed'); o.label('Einstein', [-2.1, 2.3, 1.6], { from: e, dx: -20, dy: -330 }); o.label('Szilard', [2.1, 2.3, 1.6], { from: at('Leo') - .1, dx: 20, dy: -330, color: '#9fc4ff' }); } },
    { world: pump, into: 'whip', sfx: [['liquid', 'splash'], ['magnetic', 'riser'], ['wear', 'ding']],
      cam: (t, p) => ({ p: [7 - p * 9, 6.5 - p, 28.5 - p * 1.5], look: [0, 4.3, 0], fov: 38 }),
      update: (t, p, { at, o }) => { setPump(Math.max(0, t - at('coils') + .3), seg(t, at('magnetic') - .1, .5)); o.label('Liquid metal', slug.position.clone().add(new THREE.Vector3(0, 0, 1)), { from: at('liquid') - .1, until: at('magnetic') - .1, dx: 200, dy: -380 }); o.label('Magnetic coils', [1.5, 5.2, .4], { from: at('magnetic'), until: at('sealed'), dx: 120, dy: -400, color: '#ffb35c' }); o.big('NOTHING TO WEAR OUT', { from: at('nothing') - .1, y: 225, size: 145, color: '#8ff2ff' }); } },
    { world: lab, into: 'drop', sfx: [['worked', 'ding'], ['howled', 'zap'], ['jackal', 'boom']],
      cam: (t, p, at) => ({ p: [-5 + p * 6, 6, 24 - p * 3], look: [0, 3.5, 0], fov: 38, shake: .1 * seg(t, at('howled') - .1, .2) }),
      update: (t, p, { at, o }) => { const h = seg(t, at('howled') - .15, .25), [a, b] = jolt(t, .02 + h * .07); shaker.position.set(a, Math.abs(b), 0); shaker.rotation.z = b * .3; waves.forEach((w, i) => { const u = (t * 1.1 + i / 5) % 1; w.visible = h > 0; w.scale.setScalar(.7 + u * 4.2); w.material.opacity = (1 - u) * h; }); men.forEach((m, i) => { const s = i ? 1 : -1; m.position.x = s * (3 + h * .5); m.rotation.z = -s * h * .28; });
        if (t < at('also') - .1) o.big('IT WORKED', { from: at('worked') - .1, y: 245, size: 190 }); else o.big('AWOOOOO', { from: at('howled') - .05, y: 330, size: 220 + 14 * Math.sin(t * 20), color: '#ff8a4d' }); } },
    { world: shop, into: 'whip', sfx: [['freon', 'boom'], ['ordinary', 'count']],
      cam: (t, p) => ({ p: [5 - p * 6, 8, 23.5 - p * .5], look: [0, 2.6, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const f = at('freon') - .3, u = out(seg(t, f, .4)), w = at('ordinary') - .3; tank.position.set(-1.9, (1 - u) * 11, 3.2); tank.visible = u > 0; loser.position.set(1.9 + ease(seg(t, w, .8)) * 7, 0, 2.6); loser.rotation.z = -.25 * seg(t, w, .4); army.forEach((g, i) => { const r = Math.floor(i / 3), v = seg(t, w + i * .07, .4); g.visible = v > 0; g.position.set((i % 3 - 1) * 2.7, (1 - out(v)) * 8 + r * 0, .4 - r * 3.4); });
        o.big('ORDINARY WINS', { from: at('won') - .2, y: 300, size: 170, color: '#ffe08a' }); } },
    { world: rx, into: 'whip', sfx: [['pump', 'pop'], ['nuclear', 'riser'], ['reactors', 'boom']],
      cam: (t, p, at) => { const a = ease(seg(t, at('job') - .8, 1.6)); return { p: [5 - a * 3, 4.6 + a * 2.6, 15 + a * 10], look: [2.2 - a * 1.6, 3.4 - a * .8, 0], fov: 38 }; },
      update: (t, p, { at, o }) => { sodium.flow(t, .16); rods.forEach((r, i) => { r.material.emissiveIntensity = .9 + .35 * Math.sin(t * 3 + i); }); rxCoils.forEach((c, i) => { c.m.emissiveIntensity = .3 + 1.1 * Math.max(0, Math.sin(t * 7 + i * 1.2)); });
        o.label('His pump', [3.4, 4.6, 1.8], { from: at('pump') - .1, until: at('nuclear') - .1, dx: -260, dy: -330, color: '#ffb35c' }); o.big('REACTOR COOLER', { from: at('nuclear') - .1, y: 300, size: 175, color: '#8ff2ff' }); } },
  ];
  shots.thumb = { shot: 6, t: 1.5 };
  return shots;
};
