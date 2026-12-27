export default k => {
  const { box, cyl, ball, mat, metal, glow, glass, group, curve, stream, seg, out, ease, move, pop, rand } = k, T = k.THREE;
  const ticket = (s = 1) => { const g = group(box(2.2, 1.3, .1, '#fffdf2', undefined, undefined, .08), box(2.2, .34, .12, '#1fae6a', [0, .48, 0], undefined, .04), k.sign('BUY ORDER', { w: 1.9, h: .32, size: .85, pos: [0, .48, .07] }), k.sign('10 SHARES', { w: 1.7, h: .5, size: .85, color: '#20304a', pos: [0, -.1, .06] }), box(1.5, .06, .11, '#c9d2de', [0, -.48, .01])); g.scale.setScalar(s); return g; };
  const tower = (h, w, color, lit) => { const g = group(box(w, h, w, color, [0, h / 2, 0], undefined, .08)); for (let y = .9; y < h - .5; y += .8) for (let i = 0; i < 4; i++) { if (rand(y * 7 + i) < .25) continue; for (const f of [0, 1]) { const q = box(w * .15, .42, .05, lit, f ? [w / 2, y, (i - 1.5) * w * .22] : [(i - 1.5) * w * .22, y, w / 2], [0, f * Math.PI / 2, 0], .01); q.castShadow = false; g.add(q); } } return g; };

  // set 1: the phone and the trading firm, joined by a conveyor over the city at night
  const city = k.world({ bg: ['#e8587a', '#2a1150'], floor: '#4a1f78', size: 18, key: '#ffd9c2' });
  const lit = glow('#ffd77a', 1.1), firm = tower(11, 4.6, '#2a2f5e', lit); firm.position.set(0, 0, -9); firm.add(box(5, .5, 5, '#ffd23f', [0, 11.2, 0]), k.sign('TRADING FIRM', { w: 4.2, h: .9, size: .9, color: '#2a1150', bg: '#ffd23f', pos: [0, 10, 2.36] }), box(2, 2, .3, '#0f1230', [0, 2.6, 2.35])); city.add(firm);
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, b = tower(3 + rand(i) * 5, 2 + rand(i + 5), ['#3b2a78', '#54308c', '#2e2a6a'][i % 3], glow('#ff9ac0', .5)); b.position.set(s * (4.6 + rand(i + 2) * 5), 0, -5 - i * 1.3); city.add(b); }
  const ph = k.phone('#101a3a', [0, 0, 5.4], 1.25); ph.rotation.x = -.1; const btn = group(box(1.5, .62, .16, glow('#1fd07a', .7), undefined, undefined, .15), k.sign('BUY', { w: 1.1, h: .5, size: .95, pos: [0, 0, .1] })); btn.position.set(0, 1, .2);
  const chart = new T.Group(); [.5, .8, .6, 1.1, .9, 1.4, 1.7].forEach((h, i) => chart.add(box(.14, h, .05, glow(i % 3 === 2 ? '#ff5a6a' : '#3fe0a0', .7), [-.66 + i * .22, 1.9 + h / 2, .15], undefined, .02))); ph.add(btn, chart, k.sign('$0 FEES', { w: 1.4, h: .4, size: .9, color: '#ffd23f', pos: [0, 1.6, .14] })); city.add(ph);
  const belt = box(2.6, .2, 9.6, '#1c1238', [0, 2.2, -1.6]); city.add(belt, ...[-5, -1.5, 2].map(z => cyl(.12, 2.2, metal(), [0, 1.1, z]))); const ribs = [...Array(10)].map(() => { const b = box(2.6, .04, .1, '#ff7aa0'); city.add(b); return b; });
  const orders = [...Array(5)].map(() => { const o = ticket(.95); city.add(o); return o; }); const penny = [...Array(12)].map(() => { const c = k.coin(.26); city.add(c); return c; });
  const setCity = (t, press, run, pay) => { btn.position.z = .2 - .12 * Math.sin(Math.PI * seg(t, press, .3)); ribs.forEach((b, i) => { b.position.set(0, 2.32, 3 - ((i * .96 + t * 1.6) % 9.6)); });
    orders.forEach((o, i) => { const u = seg(t, run + i * 1.05, 2.6); o.visible = u > 0 && u < 1; const f = seg(u, 0, .2); o.position.set(0, k.lerp(3.6, 3.05, ease(f)) + Math.sin(f * Math.PI) * .9, k.lerp(5.4, 3.2, f) - seg(u, .2, .8) * 9.4); o.rotation.set(-.3, 0, .05 * Math.sin(t * 5 + i)); });
    penny.forEach((c, i) => { const u = (seg(t, pay, 99) * 99 / 2.4 - i / 12); const q = ((u % 1) + 1) % 1; c.visible = pay < 50 && t > pay && u > 0; c.position.set(2.4 - Math.sin(q * 3.14) * .3, 3.4 + Math.sin(q * Math.PI) * 3, k.lerp(-6.4, 5.2, q)); c.rotation.set(t * 5 + i, 0, t * 3); }); };

  // set 2: buy low, sell a hair higher, keep the gap
  const gap = k.world({ bg: ['#15a3a0', '#05303a'], floor: '#0e6f74', size: 14 });
  const plate = (txt, sub, c, y) => { const g = group(box(5.6, 1.7, 1.4, c, undefined, undefined, .15), k.sign(txt, { w: 4.6, h: 1.15, size: .95, pos: [0, .12, .72] }), k.sign(sub, { w: 3, h: .38, size: .9, font: '"Archivo Black"', pos: [0, -.58, .72] })); g.position.y = y; gap.add(g); return g; };
  const lo = plate('$10.00', 'FIRM BUYS', '#2f6fe0', 1.4), hi = plate('$10.01', 'FIRM SELLS', '#e0503a', 3.2), mid = [...Array(5)].map((_, i) => { const c = k.coin(.5); gap.add(c); return c; });

  // set 3: small trader against big fund, on a table
  const room = k.world({ bg: ['#7a5cff', '#1b1050'], floor: '#4b35c4', size: 14 });
  const small = k.person('#36c28e', [-2.5, 0, 1], 1.25), big = k.person('#26304f', [1.7, 0, -1], 3.3); big.add(box(.12, .42, .06, '#ff4b3a', [0, .82, .31], [-.2, 0, 0]), box(.62, .05, .5, '#11162a', [0, 1.93, 0]), cyl(.24, .32, '#11162a', [0, 2.08, 0])); const caseB = group(box(1.6, 1.1, .5, '#7a4a2b'), box(.5, .16, .12, '#4d2d18', [0, .62, 0])); room.add(small, big, caseB);
  const know = group(ball(.85, glow('#ffe06a', 1.3), [0, 0, 0]), cyl(.42, .55, metal(), [0, -.95, 0])); room.add(know); const shield = k.ring(1.7, .1, glow('#4df0a0', 1.4), [-2.5, .1, 1], [Math.PI / 2, 0, 0]); room.add(shield);

  // set 4: two coin towers, 399 and 121, true to scale
  const vault = k.world({ bg: ['#f2a93b', '#6a2a1c'], floor: '#c9693a', size: 14 }); const sA = k.coinStack(33, .95, [-1.9, .1, 0]), sB = k.coinStack(10, .95, [1.9, .1, 0]); vault.add(sA, sB, cyl(1.5, .2, '#fff3dc', [-1.9, 0, 0]), cyl(1.5, .2, '#fff3dc', [1.9, 0, 0]));

  // set 5: the regulator's desk
  const court = k.world({ bg: ['#3b5f8f', '#0a1428'], floor: '#24406a', size: 14 });
  const block = group(cyl(1.7, .5, '#7a4a2b', [0, .25, 0]), cyl(1.45, .2, '#a86a3f', [0, .6, 0])); block.position.set(-.2, 0, 0); const head = group(cyl(.85, 2.6, '#8a5230', [0, 0, 0], [0, 0, Math.PI / 2]), cyl(.92, .25, metal('#f3c84b'), [-.8, 0, 0], [0, 0, Math.PI / 2]), cyl(.92, .25, metal('#f3c84b'), [.8, 0, 0], [0, 0, Math.PI / 2]), cyl(.2, 5, '#a86a3f', [0, 0, 2.6], [Math.PI / 2, 0, 0])); const gavel = group(head); head.position.z = -5; gavel.position.set(-.2, 1.6, 5); court.add(block, gavel);
  const users = [...Array(9)].map((_, i) => { const p = k.person(['#36c28e', '#ff5a7a', '#ffb52e', '#4f8cff'][i % 4], [(i % 3 - 1) * 1.9, 0, -4 - Math.floor(i / 3) * 1.8], 1); court.add(p); return p; });
  const loss = [...Array(18)].map((_, i) => { const c = k.coin(.3); court.add(c); return c; }); const fine = [...Array(10)].map((_, i) => { const b = k.bill(2.6); court.add(b); return b; });
  const setCourt = (t, hit, drain, pay) => { const a = t < hit ? .75 * ease(seg(t, hit - .6, .35)) * (1 - ease(seg(t, hit - .2, .2))) : .1 * Math.abs(Math.sin((t - hit) * 14)) * Math.exp(-(t - hit) * 7); gavel.rotation.x = a + .12 * (t < hit - .6 ? 1 : 0);
    loss.forEach((c, i) => { const p = users[i % 9].position, u = seg(t, drain + i * .1, 1.2); c.visible = u > 0 && u < 1; c.position.set(p.x, 2 + out(u) * 4.5, p.z + .4); c.rotation.set(t * 5 + i, 0, t * 3); }); fine.forEach((b, i) => { const u = seg(t, pay + i * .11, .45); b.visible = u > 0; b.position.set(2.7 + (rand(i) - .5) * .25, .1 + i * .13 + (1 - out(u)) * 6, 1.6); b.rotation.y = (rand(i + 4) - .5) * .5 + .4; }); };

  // set 6: the border, then the order on a shop shelf
  const gate = k.world({ bg: ['#8fc7e8', '#2a5a8a'], floor: '#4d8a5c', size: 14 }); gate.add(box(4.4, .1, 30, '#3b3f52', [0, .02, -4]));
  const post = group(box(.9, 2.2, .9, '#e9edf5', [0, 1.1, 0]), box(1, .3, 1, '#d6293a', [0, 2.3, 0])); post.position.set(-3, 0, 1); const bar = group(); for (let i = 0; i < 8; i++) bar.add(box(.82, .42, .3, i % 2 ? '#ffffff' : '#d6293a', [.4 + i * .82, 0, 0], undefined, .03)); bar.position.set(-3, 1.9, 1.5); const stop = group(cyl(1.35, .15, '#d6293a', [0, 0, 0], [Math.PI / 2, 0, 0]), k.sign('BANNED', { w: 2.4, h: .8, size: .9, pos: [0, 0, .09] })); stop.position.set(3.3, 1.9, 1.9); const walk = ticket(1.5); gate.add(post, bar, walk);
  const store = k.world({ bg: ['#ffcf6b', '#a8402f'], floor: '#d9793f', size: 14 }); store.add(box(7.6, 9.6, .3, '#8a3b2a', [0, 4.8, -1.6])); for (let i = 0; i < 4; i++) store.add(box(7.6, .28, 2.2, '#c9583f', [0, .2 + i * 3, -.5])); const items = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const q = ticket(.92), y = 1.1 + r * 3, x = (c - 1) * 2.35; q.position.set(x, y, 0); const tg = group(box(1, .5, .08, '#ffd23f', undefined, undefined, .04), k.sign('FOR SALE', { w: .9, h: .36, size: .85, color: '#6a1c14', pos: [0, 0, .05] })); tg.position.set(x, .22 + r * 3, .68); store.add(q, tg); items.push(q); }

  const shots = [
    { world: city, sfx: [['buy', 'pop'], ['sold', 'ding']],
      cam: (t, p) => ({ p: [6 - p * 2.4, 6.5 + p * 1.6, 22.5 + p * 1.5], look: [0, 2.3 + p * .3, 0], fov: 39 }), update: (t, p, { at }) => setCity(t, at('buy') - .05, at('buy') + .1, 99) },
    { world: city, into: 'glide', sfx: [['pays', 'ding'], ['penny', 'tick']],
      cam: (t, p) => ({ p: [8 - p * 2, 9, 17 - p * 1], look: [-.3, 3.4, -3], fov: 45 }), update: (t, p, { at, o }) => { setCity(t + 6, 0, 4.2, at('pays') + 5.9); o.big('LESS THAN 1¢ A SHARE', { from: at('fraction') - .1, y: 255, size: 140, color: '#ffd23f' }); } },
    { world: gap, into: 'whip', sfx: [['buys', 'pop'], ['sells', 'pop'], ['keeps', 'ding']],
      cam: (t, p) => ({ p: [5 - p * 5, 5.5, 23 - p * 2], look: [0, 3.2, 0], fov: 35 }),
      update: (t, p, { at, o }) => { const a = pop(seg(t, .05, .4)), b = pop(seg(t, at('sells') - .2, .4)), g = ease(seg(t, at('keeps') - .5, .6)); lo.scale.setScalar(Math.max(.01, a)); hi.scale.setScalar(Math.max(.01, b)); hi.position.y = 3.2 + g * 1.9; mid.forEach((c, i) => { const u = seg(t, at('keeps') - .1 + i * .08, .35); c.visible = u > 0; c.scale.setScalar(Math.max(.01, pop(u))); c.position.set((i - 2) * 1.05, 3.25 + .1 * Math.sin(t * 4 + i), .2); c.rotation.set(Math.PI / 2, 0, 0); }); o.label('The spread', [2.6, 3.25, .4], { from: at('gap') - .2, dx: 60, dy: 300, color: '#ffd23f' }); } },
    { world: room, into: 'whip', sfx: [['safer', 'ding'], ['big', 'boom'], ['know', 'riser']],
      cam: (t, p, at) => { const a = move(t, at('than') - .1, 1, 0, 1); return { p: [-4 + a * 5, 4 + a * 2.5, 16 + a * 9], look: [-1.8 + a * 1.7, 1.4 + a * 1.9, 0], fov: 36 }; },
      update: (t, p, { at, o }) => { const s = seg(t, at('safer') - .2, .5); shield.visible = s > 0; shield.scale.setScalar(Math.max(.01, pop(s))); shield.position.y = .15 + 1.1 * (1 + Math.sin(t * 3)); small.position.y = Math.abs(Math.sin(t * 4)) * .15; big.position.y = (1 - out(seg(t, at('big') - .4, .4))) * 14; caseB.position.set(3.6, .7 + big.position.y, 1); const n = seg(t, at('know') - .5, .4); know.visible = n > 0; know.position.set(-1.7, 6.6 + .15 * Math.sin(t * 4), -1); know.scale.setScalar(Math.max(.01, pop(n))); } },
    { world: vault, into: 'drop', sfx: [['399', 'count'], ['options', 'ding'], ['121', 'ding']],
      cam: (t, p) => ({ p: [5 - p * 6, 7, 26 - p * 2], look: [0, 3, 0], fov: 34 }),
      update: (t, p, { at, o }) => { sA.grow(seg(t, at('quarter'), at('399') - at('quarter') + 1.2)); sB.grow(seg(t, at('121') - .4, 1.1)); o.label('$399M options', [-1.9, 7.2, .5], { from: at('399'), dx: 60, dy: -130 }); o.label('$121M stocks', [1.9, 2.5, .5], { from: at('121'), dx: 0, dy: -180, color: '#ffd23f' }); } },
    { world: court, into: 'whip', sfx: [['regulators', 'boom'], ['cost', 'down'], ['34', 'ding']],
      cam: (t, p) => ({ p: [6 - p * 4, 8.5 + p, 19 + p * 1.5], look: [0, 1.9, -2], fov: 38 }),
      update: (t, p, { at, o }) => { setCourt(t, at('regulators'), at('cost') - .3, 99); if (t > at('cost') - .2) o.count(0, 34, { from: at('cost') - .2, len: at('34') - at('cost') + .4, prefix: '$', suffix: 'M', y: 270, color: '#ff6a5a', label: 'lost by customers' }); } },
    { world: court, into: 'glide', sfx: [['65', 'boom']],
      cam: (t, p) => ({ p: [3 + p * 3, 7, 18 - p * 1.5], look: [.8, 1.2, -.6], fov: 38 }),
      update: (t, p, { at, o }) => { setCourt(t, at('65'), 99, at('paid') - .2); o.count(0, 65, { from: .1, len: at('65'), prefix: '$', suffix: 'M', y: 270, label: 'settlement, Dec 2020' }); } },
    { world: gate, into: 'whip', sfx: [['banned', 'boom']], split: 1,
      cam: (t, p) => ({ p: [5 - p * 6, 6.5, 21 - p * 2], look: [0, 2, 0], fov: 37 }),
      update: (t, p, { at, o }) => { bar.rotation.z = 1.25 * (1 - ease(seg(t, at('banned') - .35, .4))); const u = ease(seg(t, .1, at('banned'))); walk.position.set(0, 1.9 + Math.abs(Math.sin(t * 7)) * .15 * (1 - u), k.lerp(-12, -.4, u)); walk.rotation.y = Math.PI * 0; o.big('UK: EFFECTIVELY BANNED', { from: at('banned') - .1, y: 270, size: 165, color: '#ffffff' }); } },
    { world: store, into: 'whip', sfx: [['order', 'pop'], ['product', 'ding']],
      cam: (t, p) => ({ p: [4 - p * 4, 6, 24 - p * 7], look: [0, 2.7 + p * .7, 0], fov: 36 }),
      update: (t, p, { at }) => { items.forEach((q, i) => { q.rotation.z = .05 * Math.sin(t * 4 + i); q.position.z = i === 4 ? .9 * out(seg(t, at('product') - .4, .4)) : 0; q.scale.setScalar(.92 * (i === 4 ? 1 + .25 * out(seg(t, at('product') - .4, .4)) : 1)); }); } },
  ];
  shots.forEach(s => delete s.split); shots.thumb = { shot: 8, t: 2.4 }; return shots;
};
