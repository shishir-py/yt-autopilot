export default k => {
  const { box, cyl, ball, mat, metal, glow, glass, group, seg, out, ease, move, pop, rand } = k, T = k.THREE;
  // a real UPC-A pattern, so the stripes on screen are honest
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'], flip = s => [...s].map(c => 1 - c).join('');
  const CODE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 5];                          // valid: last digit is the check digit
  const bits = '101' + CODE.slice(0, 6).map(d => L[d]).join('') + '01010' + CODE.slice(6).map(d => flip(L[d])).join('') + '101';
  const barcode = (w = 3.8, h = 2, digits = true) => {                          // flat panel facing +z, centred
    const g = group(box(w * 1.16, h * 1.34, .05, '#ffffff', [0, -.1 * h, 0], undefined, .02)), u = w / 95; g.bars = [];
    for (let i = 0; i < 95;) { if (bits[i] === '0') { i++; continue; } let j = i; while (bits[j] === '1') j++; const guard = i < 3 || i > 91 || (i > 44 && i < 50), b = box(u * (j - i), guard ? h * 1.1 : h, .06, mat('#10131c'), [(i + j) / 2 * u - w / 2, guard ? -.05 * h : 0, .04], undefined, .001); b.u = i / 95; g.add(b); g.bars.push(b); i = j; }
    if (digits) CODE.forEach((d, i) => g.add(k.sign(String(d), { w: w * .07, h: h * .16, size: 1, color: '#10131c', pos: [(-.5 + (i < 6 ? 6.5 + i * 7 : 53.5 + (i - 6) * 7) / 95) * w, -.62 * h, .05] })));
    return g;
  };
  const cereal = () => { const g = group(box(4.6, 6.4, 1.6, '#ff7a2f', [0, 3.2, 0], undefined, .05), box(4.62, 1.5, 1.62, '#ffd23f', [0, 5.1, 0], undefined, .05), k.sign('CRUNCH-O', { w: 4, h: 1.2, size: .95, color: '#b3261e', pos: [0, 5.1, .83] })); g.code = barcode(3.5, 1.7); g.code.position.set(0, 1.9, .84); g.add(g.code); for (let i = 0; i < 5; i++) { const r = k.ring(.3, .13, '#ffe9b0', [-1.5 + i * .75, 3.75 + (i % 2) * .22, .85], [.3, .3, 0]); g.add(r); } return g; };

  // set 1: shop checkout
  const shop = k.world({ bg: ['#ffd9a0', '#c4573a'], floor: '#e98a5a', size: 14 });
  const boxA = cereal(); shop.add(boxA);
  const tag = group(box(2.1, 1.3, .1, '#ffffff', undefined, undefined, .1), k.sign('$ ?', { w: 1.8, h: 1.1, size: .9, color: '#d6293a', pos: [0, 0, .06] })); shop.add(tag);
  const laser = new T.Mesh(new T.PlaneGeometry(5.2, .09), glow('#ff2a2a', 5)); shop.add(laser);
  const fan = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false })); fan.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)); fan.frustumCulled = false; shop.add(fan);
  const gun = group(box(1, .8, 1.5, '#23304f', [0, 0, 0], undefined, .2), box(.55, 1.7, .6, '#23304f', [0, -1, .35], [.25, 0, 0], .15), box(.8, .5, .06, glow('#ff3a3a', 1), [0, .02, -.76])); shop.add(gun);
  const pc = group(box(4.4, 2.9, .3, '#23304f', [0, 3.2, 0], undefined, .12), cyl(.2, 1.7, metal(), [0, 1, 0]), cyl(1, .15, metal(), [0, .1, 0])), rows = [['0 12345 67890 5', '#4df0c0'], ['CRUNCH-O', '#ffffff'], ['$4.29', '#ffd23f']].map(([s, c], i) => { const q = k.sign(s, { w: 3.9, h: .8, size: .85, color: c, pos: [0, 4.05 - i * .85, .17] }); q.material.emissive = new T.Color('#ffffff'); q.material.emissiveMap = q.material.map; q.material.emissiveIntensity = .8; pc.add(q); return q; }); shop.add(pc);
  const scan = (t, on, y) => { laser.visible = fan.visible = on; laser.position.set(boxA.position.x, y, boxA.position.z + .95); const p = fan.geometry.attributes.position; p.setXYZ(0, gun.position.x, gun.position.y, gun.position.z - .8); p.setXYZ(1, boxA.position.x - 2.4, y, boxA.position.z + .95); p.setXYZ(2, boxA.position.x + 2.4, y, boxA.position.z + .95); p.needsUpdate = true; };

  // set 2: one digit blown up into seven strips, and the two halves compared
  const zoom = k.world({ bg: ['#2b5cff', '#0a1440'], floor: '#1a3bb8', size: 14 });
  const strips = (pat, y, z = 0) => { const g = new T.Group(); [...pat].forEach((c, i) => { const b = box(.92, 3, .9, mat(c === '1' ? '#141823' : '#f6f8ff', { roughness: .35 }), [(i - 3) * .98, 1.5, 0], undefined, .08); b.on = c === '1'; g.add(b); }); g.position.set(0, y, z); zoom.add(g); return g; };
  const upper = strips(L[2], 5.3), lower = strips(flip(L[9]), .3), solo = strips(L[7], 2.4);
  const raise = (g, t, t0, step = .12) => g.children.forEach((b, i) => { const u = seg(t, t0 + i * step, .35); b.visible = u > 0; b.scale.y = Math.max(.01, pop(u)); b.position.z = 0; });
  const count = (g, t, t0) => { let n = 0; g.children.forEach(b => { if (!b.on) return; const u = seg(t, t0 + n++ * .22, .3); b.position.z = .9 * out(u); b.material.emissive = new T.Color('#ff7a2f'); b.material.emissiveIntensity = 1.1 * Math.min(1, u * 2); b.material.color.set('#141823').lerp(new T.Color('#ff7a2f'), out(u)); }); };

  // set 3: upside down box, and the check digit
  const turn = k.world({ bg: ['#1fae8a', '#07322f'], floor: '#148a6d', size: 14 }), boxB = cereal(), pivot = group(boxB); boxB.position.set(0, -3.2, 0); pivot.position.set(0, 4, 0); turn.add(pivot);
  const read = new T.Mesh(new T.BoxGeometry(5.4, .08, .08), glow('#ff2a2a', 5)); turn.add(read);
  const sum = k.world({ bg: ['#7b2ff0', '#1a0a3d'], floor: '#5a1fc0', size: 14 });
  const tiles = CODE.map((d, i) => { const last = i === 11, c = i % 4, r = Math.floor(i / 4), m = mat(last ? '#ffc22e' : '#ffffff'), g = group(box(1.75, 1.75, .6, m, undefined, undefined, .2), k.sign(String(d), { w: 1.3, h: 1.5, size: .95, color: '#1a0a3d', pos: [0, 0, .32] })); g.home = [(c - 1.5) * 2.05, 6.7 - r * 2.2, 0]; g.m = m; g.last = last; sum.add(g); return g; });
  const wrong = k.sign('4', { w: 1.3, h: 1.5, size: .95, color: '#ffffff', pos: [0, 0, .34] }); tiles[6].add(wrong);

  // set 4: checkout belt, 1974
  const old = k.world({ bg: ['#e6b45c', '#6b3a1c'], floor: '#a8693a', size: 14 });
  old.add(box(7, 1.6, 16, '#7a4a2b', [0, .8, -3]), box(4.4, .12, 16, '#26221f', [0, 1.66, -3]), box(4.4, .14, .5, glass('#ff6a5a', .5), [0, 1.7, 0])); const ribs = [...Array(14)].map(() => { const b = box(4.4, .03, .08, '#4a433d'); old.add(b); return b; });
  const gum = group(box(3.4, 1.1, 1.5, '#ffe14d', [0, .55, 0]), box(3.42, .4, 1.52, '#d6293a', [0, .55, 0]), k.sign('GUM', { w: 2, h: .5, size: .9, color: '#d6293a', pos: [-.4, .9, .77] })); const gb = barcode(1.1, .62, false); gb.rotation.x = -Math.PI / 2; gb.position.set(.85, 1.12, 0); gum.add(gb); old.add(gum); const flash = ball(.3, glow('#ff2a2a', 4)); old.add(flash);
  const reg = group(box(3, 1.6, 2, '#6d7f73', [0, .8, 0], undefined, .2), box(2.6, 1, .5, '#4d5c52', [0, 2.1, -.3]), k.sign('67¢', { w: 2.2, h: .85, size: .95, color: '#ffe14d', bg: '#141a16', pos: [0, 2.1, -.03] })); reg.position.set(0, 2.9, -7); old.add(reg, box(3.4, 2.9, 2.4, '#5f3a22', [0, 1.45, -7]));

  const shots = [
    { world: shop, sfx: [['idea', 'pop']],
      cam: (t, p) => ({ p: [5 - p * 4, 6.5, 24 - p * 4], look: [0, 3.3, 0], fov: 38 }),
      update: (t, p) => { boxA.position.set(0, 0, 0); boxA.rotation.y = -.35 + p * .4; gun.position.set(0, -20, 0); pc.visible = false; scan(t, false, 0); tag.visible = true; tag.position.set(1.7, 2.6 + .12 * Math.sin(t * 3), 1.9); tag.rotation.z = .12 * Math.sin(t * 4); } },
    { world: shop, into: 'glide', sfx: [['12', 'count']],
      cam: (t, p) => ({ p: [1 - p * 1.4, 3, 15 - p * 1.6], look: [0, 1.5, .8], fov: 34 }),
      update: (t, p, { at, o }) => { boxA.position.set(0, 0, 0); boxA.rotation.y = 0; pc.visible = tag.visible = false; scan(t, false, 0); boxA.code.bars.forEach(b => { b.position.z = .04 + .35 * Math.max(0, Math.sin((p * 2.2 - b.u) * 5)) * (p * 2.2 > b.u ? 1 : 0); }); o.big('12 DIGITS', { from: at('12') - .1, y: 300, size: 190 }); } },
    { world: shop, into: 'whip', sfx: [['reads', 'ding'], ['computer', 'pop'], ['price', 'ding']],
      cam: (t, p) => ({ p: [7 - p * 5, 8.5, 27 - p], look: [0, 3, 0], fov: 41 }),
      update: (t, p, { at, o }) => { boxA.position.set(0, -1.2, 1); boxA.rotation.y = 0; tag.visible = false; boxA.scale.setScalar(1); boxA.code.bars.forEach(b => { b.position.z = .04; }); gun.position.set(1.6 + .1 * Math.sin(t * 2), 1.5, 6); const on = t > at('scanner') - .1 && t < at('store\'s'); scan(t, on, .7 + .5 * Math.sin(t * 9)); pc.visible = true; pc.position.set(0, 5.6, -2.5); rows.forEach((r, i) => { r.visible = t > [at('number'), at('looks'), at('price')][i] - .1; }); } },
    { world: zoom, into: 'punch', sfx: [['seven', 'count'], ['black', 'pop']],
      cam: (t, p) => ({ p: [5 - p * 6, 5.5, 25 - p * 2], look: [0, 2.9, 0], fov: 34 }),
      update: (t, p, { at, o }) => { upper.visible = lower.visible = false; solo.visible = true; solo.position.y = 1.4; raise(solo, t, .05, .16); o.big('1 DIGIT = 7 STRIPS', { from: at('digit'), y: 300, size: 150 }); } },
    { world: zoom, into: 'glide', sfx: [['odd', 'ding'], ['even', 'ding']],
      cam: (t, p) => ({ p: [-3 + p * 6, 7.5, 27 - p * 1.5], look: [0, 3.9, 0], fov: 36 }),
      update: (t, p, { at, o }) => { solo.visible = false; upper.visible = lower.visible = true; raise(upper, t, -1); raise(lower, t, -1); count(upper, t, at('odd') - .2); count(lower, t, at('even') - .5);
        o.label('Left half: 3 black (odd)', [-1.9, 8.4, .6], { from: at('odd'), dx: 230, dy: -120, size: 46 }); o.label('Right half: 4 black (even)', [-1.9, 3.5, .6], { from: at('even'), dx: 230, dy: -90, color: '#ffc22e', size: 46 }); } },
    { world: turn, into: 'whip', sfx: [['even', 'zap'], ['upside', 'whoosh'], ['down', 'ding']],
      cam: (t, p) => ({ p: [5 - p * 4, 5.5, 22 - p], look: [0, 3.4, 0], fov: 37 }),
      update: (t, p, { at, o }) => { pivot.rotation.z = Math.PI * (1 - pop(seg(t, at('upside'), .7))); pivot.rotation.y = .12 * Math.sin(t); const on = t < at('knows'); read.visible = on; read.position.set(0, 5.3 + .5 * Math.sin(t * 9), 1.1); o.big('EVEN SIDE FIRST?', { from: at('even') - .2, until: at('knows') - .1, y: 270, size: 150 }); o.big('FLIP IT', { from: at('upside'), y: 270, size: 200, color: '#ffc22e' }); } },
    { world: sum, into: 'whip', sfx: [['trap', 'boom'], ['misread', 'zap'], ['gives', 'down']],
      cam: (t, p) => ({ p: [4 - p * 5, 5.5, 28 - p * 2], look: [0, 3.9, 0], fov: 36 }),
      update: (t, p, { at, o }) => { const bad = seg(t, at('misread') - .1, .25), alarm = t > at('gives') - .1 ? .5 + .5 * Math.sin(t * 22) : 0; tiles.forEach((g, i) => { const w = seg(t, at('calculated') + i * .07, .5); g.position.set(g.home[0], g.home[1] + (g.last ? .15 * Math.sin(t * 4) : Math.sin(w * Math.PI) * .6), g.home[2] + (g.last ? 1 : 0)); g.rotation.y = i === 6 ? Math.PI * 2 * ease(bad) : 0; g.m.color.set(g.last ? '#ffc22e' : '#ffffff'); if (i === 6) g.m.color.lerp(new T.Color('#ff3b30'), bad); if (g.last) { g.m.emissive.set('#ff3b30'); g.m.emissiveIntensity = alarm * 1.3; } }); wrong.visible = bad > .5; tiles[6].children[1].visible = !wrong.visible;
        o.label('Check digit', [3.1, 2.8, 1.4], { from: at('last'), until: at('gives') - .1, dx: -230, dy: 150, color: '#ffc22e' }); o.big('ERROR CAUGHT', { from: at('gives'), y: 270, size: 180, color: '#ff5a48' }); } },
    { world: old, into: 'drop', sfx: [['scanned', 'ding'], ['67', 'ding']],
      cam: (t, p) => ({ p: [6 - p * 4, 9 - p * .5, 17 - p * 2], look: [0, 2.6, -2.5], fov: 41 }),
      update: (t, p, { at, o }) => { const z = move(t, 0, at('scanned') + .1, 5.5, .2); gum.position.set(0, 1.72, z); ribs.forEach((b, i) => { b.position.set(0, 1.74, 4.9 - ((i * 1.15 + (5.5 - z)) % 16)); }); flash.visible = Math.abs(t - at('scanned') - .15) < .22; flash.position.set(.85, 3, .2); reg.children[2].visible = t > at('67') - .1; o.big('OHIO, 1974', { from: at('Ohio') - .1, y: 270, size: 180, color: '#ffe14d' }); } },
    { world: shop, into: 'whip', sfx: [['never', 'pop']],
      cam: (t, p) => ({ p: [-1 + p * 5, 5 + p * 1.5, 19 + p * 4], look: [0, 2 + p * .4, 0], fov: 38 }),
      update: (t, p, { at }) => { boxA.position.set(0, 0, 0); boxA.rotation.y = .1 - p * .4; pc.visible = false; gun.position.set(0, -20, 0); scan(t, false, 0); const u = out(seg(t, at('They') - .1, .5)); tag.visible = u > 0; tag.position.set(1.7, 2.6 + (1 - u) * 6 + .12 * Math.sin(t * 3), 1.9); tag.rotation.z = .12 * Math.sin(t * 4); } },
  ];
  shots.thumb = { shot: 0, t: 2 }; return shots;
};
