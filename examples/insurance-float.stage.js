// Example stage for an abstract money topic: turn the idea into objects (a town, a pool of gold, stacks, a road).
export default k => {
  const { box, cyl, ball, mat, metal, glow, glass, group, curve, pipe, stream, move, seg, out, ease, pop, rand } = k;

  // ---------- set 1: a town paying into one glass pool, owned by the insurer behind it ----------
  const town = k.world({ bg: ['#3fb8a5', '#0f3b4a'], floor: '#58c08a', size: 18, key: '#fff0cf' });
  const hq = k.bank('#eef2fa', [0, 0, -6.5], 1.35); hq.add(k.sign('INSURER', { w: 3, h: .42, size: .95, color: '#24324d', pos: [0, 2.51, 1.12] })); town.add(hq);
  const pool = group(box(5, .3, 5, '#eef2fa', [0, .15, 0]), box(.1, 4.4, 5, glass('#dff6ff', .22), [-2.45, 2.4, 0]), box(.1, 4.4, 5, glass('#dff6ff', .22), [2.45, 2.4, 0]), box(5, 4.4, .1, glass('#dff6ff', .16), [0, 2.4, 2.45]), box(5, 4.4, .1, glass('#dff6ff', .22), [0, 2.4, -2.45]));
  const gold = k.water(4.7, 4.7, [-2.35, .3, 2.35], '#f2a900', .93); pool.add(gold); town.add(pool);
  const homes = [[-5.2, -2, '#ffd9b0', '#e4573d'], [-5.6, 2, '#cfe3ff', '#3f6fd8'], [-3.4, 5.4, '#ffe9a8', '#c8553d'], [3.4, 5.4, '#ffd0d8', '#7a4fd0'], [5.6, 2, '#d8f5d0', '#2f8f6b'], [5.2, -2, '#ffe3c2', '#d8483a']];
  const feeds = homes.map(([hx, hz, a, b], i) => {
    const h = k.house(a, b, [hx, 0, hz], .95); h.rotation.y = Math.atan2(-hx, -hz) + Math.PI * (hz > 4 ? 1 : 0); town.add(h);
    const s = stream(curve([[hx * .9, 2.4, hz * .9], [hx * .6, 6, hz * .6], [hx * .15, 6, hz * .15], [0, 4, 0]]), 9, .24, mat('#ffc21f', { roughness: .3, emissive: '#b06a00', emissiveIntensity: .35 }), .05); town.add(s); return s;
  });
  const paid = stream(curve([[0, 4, 0], [2, 7.5, 1], [5.2, 8, 4], [8.5, 4, 8], [10, -2, 10]]), 46, .26, metal('#ff5a48', { emissive: '#7a1000', emissiveIntensity: .5 }), .35); town.add(paid);
  const profit = stream(curve([[0, 4.2, -1], [0, 7.4, -2.5], [0, 7, -5], [0, 4.4, -6.5]]), 34, .22, glow('#ffe06a', 1), .3); town.add(profit);
  const setTown = (t, level, { feed = 1, lose = 0, earn = 0 } = {}) => { gold.level(level, t, .1); feeds.forEach((f, i) => { f.visible = feed > 0; f.flow(t + i * .7, .32); }); paid.visible = lose > 0; paid.flow(t, .5, 0, lose); profit.visible = earn > 0; profit.flow(t, .45, 0, earn); };

  // ---------- set 2: money in, money out ----------
  const desk = k.world({ bg: ['#7257e0', '#1a1145'], floor: '#4a37a8' });
  const inn = k.coinStack(20, 1.05, [-2, .1, 0]), back = k.coinStack(20, 1.05, [2, .1, 0]);
  const extra = [0, 1].map(i => { const c = group(cyl(1.05, .21, metal('#ff4b3a', { roughness: .35 })), k.sign('$', { w: 1, h: 1.2, size: .9, color: '#fff', pos: [0, .12, 0], rot: [-Math.PI / 2, 0, 0] })); desk.add(c); return c; });
  desk.add(inn, back, cyl(1.6, .2, '#cfc6ff', [-2, 0, 0]), cyl(1.6, .2, '#ffc9c2', [2, 0, 0]));

  // ---------- set 3: the road of years ----------
  const road = k.world({ bg: ['#ffb56b', '#8a3f5e'], floor: null, size: 14 });
  road.add(box(9, .3, 90, '#6cbf7a', [0, -.3, -34]), box(4.2, .1, 90, '#3b3f52', [0, -.1, -34]));
  for (let i = 0; i < 24; i++) road.add(box(.16, .04, 1.4, '#fff', [0, -.03, 8 - i * 3.4]));
  ['TODAY', '2028', '2031', '2035'].forEach((y, i) => { const z = 1 - i * 11; road.add(box(.16, 6.4, .16, metal(), [-2.7, 3.2, z]), box(.16, 6.4, .16, metal(), [2.7, 3.2, z]), box(5.7, 1.5, .2, i ? '#2f6fe0' : '#1fae6a', [0, 5.8, z]), k.sign(y, { w: 5, h: 1.3, size: .85, pos: [0, 5.8, z + .12] })); });
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, z = 4 - i * 3.6; road.add(cyl(.14, 1, '#8a5a3c', [s * 3.7, .4, z]), ball(.75, ['#3fa66a', '#55b878'][i % 3 ? 1 : 0], [s * 3.7, 1.5, z])); }
  const ride = k.car('#ff4b3a', [0, 0, 0], 1.15); ride.rotation.y = Math.PI / 2; const buy = k.coin(.6); road.add(ride, buy);
  const drive = (t, at) => 4 - move(t, at('crash') - .5, 2.9, 0, 46) - t * .6;

  // ---------- set 4: loss against gain ----------
  const bars = k.world({ bg: ['#1d6f8c', '#071d2b'] });
  const ground = box(9, .16, 3.4, '#dff3ff', [0, 0, 0]), loss = box(2.2, 1, 2.2, metal('#ff4b3a', { metalness: .2 }), [-2.1, 0, 0], undefined, .02), gain = k.coinStack(21, 1.25, [2.1, .08, 0]);
  bars.add(ground, loss, gain);

  // ---------- set 5: scale ----------
  const huge = k.world({ bg: ['#f3a63b', '#5a2340'], floor: '#c9683a', size: 20 });
  const tower = group(box(6.4, .4, 6.4, '#fff3dc', [0, .2, 0]), box(6.2, 11, .1, glass('#fff', .14), [0, 5.7, 3.05]), box(.1, 11, 6.2, glass('#fff', .2), [-3.05, 5.7, 0]), box(.1, 11, 6.2, glass('#fff', .2), [3.05, 5.7, 0]));
  const lake = k.water(6, 6, [-3, .4, 3], '#f2a900', .95); tower.add(lake); huge.add(tower);
  const crowd = [...Array(14)].map((_, i) => { const q = k.person(['#4f8cff', '#ff5a7a', '#36c28e', '#ffffff'][i % 4], [-3.6 + (i % 7) * 1.2, 0, 5 + Math.floor(i / 7) * 1.1 + rand(i) * .4], .42); huge.add(q); return q; });

  const shots = [
    { world: town, sfx: [['lost', 'down'], ['still', 'ding']],
      cam: (t, p) => ({ p: [11 - p * 9, 15 - p * 2, 27 - p * 1], look: [0, 3.6, 0], fov: 39 }),
      update: (t, p, { at }) => { const a = at('lost') - .2, b = at('still') - .2; setTown(t, t < b ? move(t, a, 1.6, 3.6, 1.1) : move(t, b, 1, 1.1, 4.1), { lose: t < b ? out(seg(t, a, .5)) : 0, earn: t >= b ? 1 : 0 }); } },
    { world: desk, into: 'whip', sfx: [['100', 'count'], ['102', 'riser'], ['out', 'ding']],
      cam: (t, p, at) => ({ p: [4 - p * 3, 7.6 + p * 1.4, 19 - p * 1.5], look: [0, 2.1, 0], fov: 36 }),
      update: (t, p, { at, o }) => { inn.grow(seg(t, .1, 1.5)); back.grow(seg(t, at('102') - .7, 1.3));
        extra.forEach((c, i) => { const u = seg(t, at('went') + i * .2, .4); c.visible = u > 0; c.position.set(2, .21 + 4.62 + i * .24 + (1 - out(u)) * 3, 0); });
        o.label('$100 in', [-2, 4.6, 0], { from: at('100'), dx: -40, dy: -170 }); o.label('$102 out', [2, 5.1, 0], { from: at('went') + .3, dx: 40, dy: -170, color: '#ff8a7d' }); } },
    { world: road, into: 'punch', sfx: [['today', 'pop'], ['crash', 'whoosh'], ['never', 'ding']],
      cam: (t, p, at) => { const z = drive(t, at); return { p: [1.7, 4.9, z + 12.5], look: [0, 1.1, z - 4], fov: 46 }; },
      update: (t, p, { at, o }) => { const z = drive(t, at), u = seg(t, at('today') - .35, .7); ride.position.set(0, Math.abs(Math.sin(t * 9)) * .04, z); buy.visible = u > 0 && u < 1; buy.position.set(0, 1.6 + u * 5, z); buy.rotation.set(Math.PI / 2, 0, t * 9); buy.scale.setScalar(1.2);
        if (t > at('never') - .1) o.big('OR NEVER', { from: at('never') - .1, y: 270, size: 180, color: '#ffd23f' }); } },
    { world: town, into: 'whip', sfx: [['pool', 'splash'], ['float', 'boom'], ['invest', 'riser']],
      cam: (t, p) => ({ p: [-7 + p * 9, 9 + p * 3, 22 - p * 2], look: [0, 2.9 + p * .4, -1], fov: 36 }),
      update: (t, p, { at, o }) => { setTown(t, move(t, 0, at('pool') + .5, .6, 3.9), { earn: out(seg(t, at('invest') - .2, .7)) });
        o.big('"FLOAT"', { from: at('float') - .1, until: at('invest') - .1, y: 270, size: 210, color: '#ffd23f' }); } },
    { world: bars, into: 'drop', sfx: [['investments', 'count'], ['70', 'ding']],
      cam: (t, p) => ({ p: [5 - p * 4, 9, 27 - p * 2], look: [0, 1.4, 0], fov: 38 }),
      update: (t, p, { at, o }) => { const h = 1.65 * out(seg(t, .1, .5)); loss.scale.y = Math.max(.01, h); loss.position.y = -h / 2; gain.grow(seg(t, at('those') - .1, at('70') - at('those') + .2));
        o.label('-$20B insurance', [-2.1, -1, 1.1], { from: .3, dx: 0, dy: -330, color: '#ff8a7d', size: 42 }); o.count(0, 70, { from: at('those'), len: at('70') - at('those'), prefix: '+$', suffix: 'B', y: 270, label: 'from investing' }); } },
    { world: huge, into: 'whip', sfx: [['176', 'boom']],
      cam: (t, p) => ({ p: [7 - p * 9, 3 + ease(p) * 9, 20 + ease(p) * 14], look: [0, 1.2 + ease(p) * 2.6, 0], fov: 38 }),
      update: (t, p, { at, o }) => { lake.level(move(t, .3, at('176') + .3, .4, 9.6), t, .12); crowd.forEach((c, i) => { c.position.y = Math.abs(Math.sin(t * 4 + i)) * .12; });
        o.count(0, 176, { from: .6, len: at('176') - .3, prefix: '$', suffix: 'B', color: '#fff', y: 270, label: "Berkshire's float, end of 2025" }); } },
    { world: town, into: 'punch', sfx: [['second', 'pop'], ['until', 'whoosh']],
      cam: (t, p) => ({ p: [-3 + p * 14, 12 + p * 3, 24 + p * 3], look: [0, 2.6 - p * .4, 0], fov: 37 }),
      update: (t, p, { at, o }) => { const need = seg(t, at('until'), .6); setTown(t, move(t, at('until'), 1.6, 4.1, 3.6), { earn: 1, lose: out(need) }); o.big('YOUR MONEY WORKS FOR THEM', { from: at('works') - .1, until: at('until'), y: 270, size: 150, color: '#ffd23f' }); } },
  ];
  shots.thumb = { shot: 3, t: 5 };
  return shots;
};
