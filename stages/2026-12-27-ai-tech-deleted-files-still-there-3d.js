export default k => {
  const { box, cyl, ball, mat, metal, glow, glass, group, seg, out, ease, move, pop, rand } = k, T = k.THREE;
  const mint = '#4df0c0', redC = new T.Color('#ff4b3a'), okC = new T.Color('#36e29a'), grey = new T.Color('#aeb8c9');

  // set 1: exactly 158 drives laid out on the floor
  const yard = k.world({ bg: ['#3a2a78', '#0e0a26'], floor: '#2b2066', size: 16 });
  const N = 158, cols = 11, caseM = new T.MeshStandardMaterial({ roughness: .35, metalness: .4 }), inst = new T.InstancedMesh(new T.BoxGeometry(.86, .24, 1.12), caseM, N), disc = new T.InstancedMesh(new T.CylinderGeometry(.34, .34, .05, 32), metal('#e8eef8'), N), hub = new T.InstancedMesh(new T.CylinderGeometry(.09, .09, .08, 16), mat('#20263a'), N);
  for (const m of [inst, disc, hub]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; yard.add(m); }
  const spot = i => [(i % cols - 5) * 1.02, 0, (Math.floor(i / cols) - 7) * 1.32], tmp = new T.Object3D(), clean = new Set([...Array(N).keys()].sort((a, b) => rand(a + 3) - rand(b + 3)).slice(0, 12));
  const cards = [...Array(26)].map((_, i) => { const c = k.card(['#ff5a7a', '#4f8cff', '#ffb52e', '#36c28e'][i % 4], [0, 0, 0], .5); yard.add(c); return c; });
  const setYard = (t, land, tint, fly) => {
    for (let i = 0; i < N; i++) {
      const [x, , z] = spot(i), u = seg(t, land + (i / N) * .9, .35), y = .14 + (1 - out(u)) * 5 + (clean.has(i) ? tint * .5 : 0);
      for (const [m, dy] of [[inst, 0], [disc, .13], [hub, .15]]) { tmp.position.set(x, y + dy, z - (dy ? .12 : 0)); tmp.scale.setScalar(u > 0 ? 1 : 0); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); m.instanceMatrix.needsUpdate = true; }
      inst.setColorAt(i, grey.clone().lerp(clean.has(i) ? okC : redC, tint)); 
    }
    inst.instanceColor.needsUpdate = true;
    cards.forEach((c, i) => { const u = seg(t, fly + i * .07, 1.1), [x, , z] = spot(Math.floor(rand(i + 20) * N)); c.visible = u > 0; c.position.set(x * (1 - .1 * u), .3 + out(u) * (3 + rand(i) * 4) + Math.sin(t * 2 + i) * .15, z * .8); c.rotation.set(-.35, t * .8 + i, .15); });
  };

  // set 2: the library inside a hard drive
  const lib = k.world({ bg: ['#8a4b2c', '#2a120f'], floor: '#5b2f1f', size: 14, key: '#ffe0b0' });
  const wood = mat('#8b5230', { roughness: .7 }), dark = mat('#5f351f');
  lib.add(box(9, 9.6, .3, dark, [0, 4.8, -1.4])); for (const x of [-4.5, 4.5]) lib.add(box(.35, 9.6, 2, wood, [x, 4.8, -.5])); for (let i = 0; i < 5; i++) lib.add(box(9, .28, 2, wood, [0, .2 + i * 2.32, -.5]));
  const books = []; const hue = ['#c8553d', '#3f6fd8', '#e0a030', '#2f8f6b', '#8a5ad0', '#d8d0c0', '#39465e'];
  for (let r = 0; r < 4; r++) { let x = -4.15, i = 0; while (x < 4) { const w = .32 + rand(r * 40 + i) * .26, h = 1.45 + rand(r * 40 + i + 9) * .45, isHero = r === 2 && x > -.5 && !books.hero; const b = group(box(w, h, 1.3, isHero ? glow(mint, .55) : hue[Math.floor(rand(r * 7 + i * 3) * 7)], [0, h / 2, 0]), box(w + .02, .08, 1.31, '#f4e2b8', [0, h * .78, 0]), box(w + .02, .08, 1.31, '#f4e2b8', [0, h * .2, 0])); b.position.set(x + w / 2, .34 + r * 2.32, -.35); lib.add(b); if (isHero) { books.hero = b; b.w = w; b.home = b.position.clone(); } books.push(b); x += w + .05; i++; } }
  const hero = books.hero, cab = group(box(3.4, 1.5, 1.7, '#b67a45', [0, .75, 0])); for (let i = 0; i < 3; i++) cab.add(box(.95, 1, .1, '#d79a5e', [-1.08 + i * 1.08, .8, .86]), ball(.09, metal('#f3c84b'), [-1.08 + i * 1.08, .75, .95])); cab.position.set(-1.2, 0, 3); lib.add(cab);
  const ix = group(box(2, 1.25, .06, '#fff6de', [0, 0, 0]), k.sign('FILE 7', { w: 1.7, h: .5, size: .85, color: '#33261c', pos: [0, .28, .04] }), box(1.5, .06, .02, '#c8553d', [0, -.12, .04]), box(1.5, .06, .02, '#a89878', [0, -.32, .04])); lib.add(ix);
  const bin = group(cyl(.62, 1.5, metal('#6b7690'), [0, .75, 0], undefined, .85), cyl(.72, .02, '#10131c', [0, 1.5, 0], undefined, .8)); bin.position.set(2.2, 0, 3); lib.add(bin);
  const intruder = group(box(.5, 1.8, 1.3, '#ff4b3a', [0, .9, 0]), box(.52, .1, 1.31, '#fff', [0, 1.4, 0])); lib.add(intruder);
  const lens = group(k.ring(.95, .13, metal('#f3c84b')), mat1()); function mat1() { const d = new T.Mesh(new T.CircleGeometry(.9, 40), glass('#c8fff0', .25)); return d; } lens.add(cyl(.12, 1.3, dark, [.95, -1.15, 0], [0, 0, .7])); lib.add(lens);
  const setLib = (t, { toss = 0, hit = 0, look = 0, show = 1 } = {}) => {
    const u = ease(toss); ix.visible = show > 0 && toss < 1; ix.position.set(k.lerp(-1.2, 2.2, u), k.lerp(2.35, 1.2, u) + Math.sin(Math.PI * u) * 2.6 - (1 - out(show)) * 1.4, 3); ix.rotation.set(-.1, 0, -u * 7); ix.scale.setScalar(1 - .45 * u);
    hero.position.z = hero.home.z + .35 + .12 * Math.sin(t * 3); hero.children[0].material.emissiveIntensity = .55 + .25 * Math.sin(t * 5);
    lens.visible = look > 0; lens.position.set(k.lerp(4, hero.home.x, out(look)) + .1 * Math.sin(t * 2.2), hero.home.y + 1 + .1 * Math.cos(t * 2.6), 1.6);
    const h = out(hit); intruder.visible = hit > 0; intruder.position.set(hero.home.x, k.lerp(hero.home.y + 5, hero.home.y, h), -.1 + 1.6 * (1 - h) + .25); hero.visible = hit < .9;
  };

  // set 3: hard drive beside a solid state drive
  const pair = k.world({ bg: ['#0f6f7a', '#04191f'], floor: '#0c3e47', size: 14 });
  const hdd = group(box(4, .7, 5.4, metal('#9aa6b8', { metalness: .5 }), [0, .35, 0], undefined, .15), box(3.6, .1, 5, '#2a3142', [0, .72, 0])), platter = group(cyl(1.6, .1, metal('#f1f5fb', { roughness: .12 }), [0, 0, 0]), cyl(.4, .2, metal('#6b7690'), [0, .05, 0]), box(.18, .02, 1.05, '#c4d2e8', [0, .06, .95])); platter.position.set(0, .86, -.6); const arm = group(box(.26, .1, 2.2, metal('#cfd6e2'), [0, 0, -1.1]), cyl(.35, .2, metal('#6b7690'))); arm.position.set(1.35, 1, 2); hdd.add(platter, arm); pair.add(hdd);
  const ssd = group(box(4, .3, 5.4, '#0f8a5f', [0, .15, 0], undefined, .08)), chips = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const m = glow(mint, 1), q = box(.95, .2, .95, m, [-1.2 + c * 1.2, .42, -1.9 + r * 1.2]); ssd.add(q); chips.push({ m, z: k.sign('0', { w: .7, h: .7, size: .95, color: '#5f7a86', pos: [-1.2 + c * 1.2, .54, -1.9 + r * 1.2], rot: [-Math.PI / 2, 0, 0] }) }); ssd.add(chips.at(-1).z); } for (let i = 0; i < 9; i++) ssd.add(box(.28, .05, .4, metal('#f3c84b'), [-1.6 + i * .4, .32, 2.55])); pair.add(ssd);
  const memo = [...Array(9)].map((_, i) => { const m = box(.7, .9, .1, glow(['#ffd977', '#ff9a8a', '#8fd0ff'][i % 3], .5)); pair.add(m); return m; });
  const setPair = (t, wipe, ghosts, spin = 1) => { platter.rotation.y = -t * 7 * spin; arm.rotation.y = .45 + .22 * Math.sin(t * 5) * spin;
    chips.forEach((c, i) => { const w = seg(wipe, i / 14, .12); c.m.emissiveIntensity = .4 * (1 - w); c.m.color.set(mint).lerp(new T.Color('#15222b'), w); c.z.visible = w > .8; });
    memo.forEach((m, i) => { const a = i / 9 * 6.283 + t * .5, u = seg(ghosts, i / 12, .3); m.visible = u > 0; m.position.set(hdd.position.x + Math.cos(a) * 1.5, hdd.position.y + 1.4 + pop(u) * (1 + rand(i) * 1.6) + .15 * Math.sin(t * 2 + i), hdd.position.z - .4 + Math.sin(a) * 1.3); m.rotation.set(-.2, Math.sin(a) * .4, .15 * Math.sin(t + i)); m.scale.setScalar(Math.max(.01, u)); }); };
  const place = (hx, hy, hz, sx, sy, sz) => { hdd.position.set(hx, hy, hz); ssd.position.set(sx, sy, sz); };

  const shots = [
    { world: yard, sfx: [['numbers', 'ding'], ['5000', 'pop']],
      cam: (t, p) => ({ p: [7 - p * 6, 23 - p * 3, 24 - p * 2], look: [0, 1.4, 1.6], fov: 34 }),
      update: (t, p, { at, o }) => { setYard(t, -.7, 0, at('5000') - .3); if (t > at('more')) o.count(0, 5000, { from: at('more'), len: at('5000') - at('more') + .3, suffix: '+', y: 270, label: 'card numbers found' }); }, hookUntil: 3 },
    { world: yard, into: 'glide', sfx: [['12', 'ding'], ['formatted', 'tick']],
      cam: (t, p) => ({ p: [1 - p * 3, 27 - p, 19], look: [0, .5, 2], fov: 36 }),
      update: (t, p, { at, o }) => { setYard(t + 20, 0, seg(t, at('Only') - .2, .5), 99); o.big('12 OF 158 WIPED', { from: at('12') - .1, y: 270, size: 165, color: mint }); } },
    { world: lib, into: 'whip', sfx: [['card', 'pop']],
      cam: (t, p) => ({ p: [5 - p * 4, 6.5, 27 - p * 6], look: [0, 4.2, 0], fov: 36 }),
      update: (t, p, { at, o }) => { setLib(t, { show: seg(t, at('index') - .2, .5) }); o.label('The file', [hero.home.x, hero.home.y + 1, .9], { from: at('library'), dx: 210, dy: -210, color: mint }); o.label('Its address', [-.4, 2.6, 3], { from: at('card'), dx: 190, dy: -150 }); } },
    { world: lib, into: 'glide', sfx: [['throws', 'whoosh'], ['card', 'pop'], ['stays', 'ding']],
      cam: (t, p, at) => { const a = move(t, at('card') + .2, 1, 0, 1); return { p: [2 - a * 1.5, 5 + a * 1.6, 18 - a * 3], look: [.4 - a * .2, 3 + a * 2.2, 0], fov: 36 }; },
      update: (t, p, { at, o }) => { setLib(t, { toss: seg(t, at('throws') - .1, .9) }); o.big('STILL THERE', { from: at('stays') - .1, y: 270, size: 180, color: mint }); } },
    { world: lib, into: 'glide', sfx: [['new', 'whoosh'], ['lands', 'boom'], ['read', 'ding']],
      cam: (t, p) => ({ p: [-3 + p * 5, 7, 15 - p * 1.5], look: [0, 5.4, 0], fov: 36 }),
      update: (t, p, { at, o }) => { const gone = t > at('lands') && t < at('recovery') - .25; setLib(t, { show: 0, toss: 1, hit: t < at('recovery') - .25 ? seg(t, at('new') - .1, at('lands') - at('new') + .1) : 0, look: seg(t, at('recovery') - .25, .5) });
        o.label('Marked free', [hero.home.x, hero.home.y + 1.7, .9], { from: at('marked'), until: at('Until') - .1, dx: -180, dy: -200 }); if (gone) o.big('OVERWRITTEN', { from: at('lands'), y: 270, size: 170, color: '#ff5a48' }); o.big('READABLE', { from: at('read') - .15, y: 270, size: 190, color: mint }); } },
    { world: pair, into: 'whip', sfx: [['solid', 'zap']],
      cam: (t, p) => ({ p: [7 - p * 5, 14, 25 - p * 1.5], look: [0, 1, 0], fov: 37 }),
      update: (t, p, { at, o }) => { place(0, 5.4, -3, k.lerp(9, 0, out(seg(t, at('Newer') - .2, .5))), 0, 1.6); setPair(t, 0, 0); o.label('Hard drive', [-1.4, 6.3, -3], { from: .2, dx: -60, dy: -200 }); o.label('Solid state drive', [1.2, .6, 1], { from: at('solid'), dx: 60, dy: -200, color: mint }); } },
    { world: pair, into: 'glide', sfx: [['dead', 'zap'], ['instantly', 'down'], ['zeros', 'boom']],
      cam: (t, p) => ({ p: [4 - p * 5, 13 - p, 12 + p * 1.5], look: [0, .4, 2], fov: 37 }),
      update: (t, p, { at, o }) => { place(0, 30, -30, 0, 0, 1.6); setPair(t, seg(t, at('blocks'), at('instantly') - at('blocks') + .3), 0); o.big('ONLY ZEROS', { from: at('only') - .1, y: 270, size: 190, color: mint }); } },
    { world: pair, into: 'punch', sfx: [['remembers', 'ding'], ['forget', 'down']],
      cam: (t, p) => ({ p: [-6 + p * 10, 13, 25], look: [0, 1.9, 0], fov: 40 }),
      update: (t, p, { at, o }) => { place(0, 4.4, -3, 0, 0, 1.4); setPair(t, seg(t, at('forget') - .4, .7), seg(t, at('remembers') - .5, .9), 1); } },
  ];
  shots.thumb = { shot: 3, t: 3.6 }; return shots;
};
