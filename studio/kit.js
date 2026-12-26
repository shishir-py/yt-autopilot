// Building blocks for stages. A stage is a small 3D set written for one Short (see docs/STAGE_GUIDE.md).
// Rule: everything is a pure function of time. Never use Math.random(), Date or state carried between frames.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const seg = (t, from, len = 0.6) => clamp((t - from) / len);          // 0..1 progress of a move that starts at `from`
export const ease = x => { x = clamp(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
export const out = x => 1 - (1 - clamp(x)) ** 3;
export const pop = x => { x = clamp(x); return x === 0 ? 0 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; }; // overshoots, then settles
export const move = (t, from, len, a, b) => lerp(a, b, ease(seg(t, from, len)));
export const rand = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };  // repeatable noise

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, ...o });
export const metal = (color = '#b9c2cc', o = {}) => mat(color, { roughness: .28, metalness: .85, ...o });
export const glow = (color, power = 2) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, roughness: .5 });
export const glass = (color = '#bfe6ff', opacity = .22) => new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: .05, metalness: .1, depthWrite: false, side: THREE.DoubleSide });

const M = m => (typeof m === 'string' ? mat(m) : m);
export function mesh(geo, m, pos = [0, 0, 0], rot = [0, 0, 0], shadow = true) {
  const o = new THREE.Mesh(geo, M(m));
  o.position.set(...pos); o.rotation.set(...rot);
  o.castShadow = shadow && !o.material.transparent; o.receiveShadow = shadow;
  return o;
}
export const box = (w, h, d, m, pos, rot, r = .06) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, pos, rot);
export const cyl = (r, h, m, pos, rot, r2 = r) => mesh(new THREE.CylinderGeometry(r2, r, h, 48), m, pos, rot);
export const ball = (r, m, pos) => mesh(new THREE.SphereGeometry(r, 32, 20), m, pos);
export const ring = (r, tube, m, pos, rot) => mesh(new THREE.TorusGeometry(r, tube, 16, 64), m, pos, rot);
export const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
export const pipe = (c, r, m) => mesh(new THREE.TubeGeometry(c, 80, r, 20, false), m);
export const slab = (pts, depth, m, pos = [0, 0, 0]) => {                       // 2D outline [[x,y],..] pushed back along -z
  const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  return mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), m, [pos[0], pos[1], pos[2] - depth]);
};
export const group = (...kids) => { const g = new THREE.Group(); g.add(...kids.flat()); return g; };

/** Text painted on a flat card in the set. */
export function sign(text, { w = 2, h = 1, color = '#fff', bg = null, font = 'Anton', size = .7, pos = [0, 0, 0], rot = [0, 0, 0] } = {}) {
  const c = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * h / w);
  const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
  let px = c.height * size; x.font = `${px}px ${font}`;
  px *= Math.min(1, c.width * .9 / x.measureText(text).width); x.font = `${px}px ${font}`;
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, c.width / 2, c.height / 2 + px * .04);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const o = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, transparent: !bg, roughness: .7 }), pos, rot);
  o.castShadow = false; return o;
}

// ---- props ----
export const coin = (r = .5, pos, rot) => {
  const g = group(cyl(r, r * .2, metal('#ffb81c', { roughness: .35, metalness: .35 })), cyl(r * .8, r * .23, metal('#ffd75e', { roughness: .4, metalness: .3 })),
    sign('$', { w: r, h: r * 1.2, size: .9, color: '#a86f00', pos: [0, r * .125, 0], rot: [-Math.PI / 2, 0, 0] }));
  if (pos) g.position.set(...pos); if (rot) g.rotation.set(...rot); return g;
};
/** Stack of n coins. Call .grow(x) with x in 0..1 to drop them in one after another. */
export const coinStack = (n, r = .5, pos = [0, 0, 0]) => {
  const g = new THREE.Group(); g.position.set(...pos);
  for (let i = 0; i < n; i++) g.add(coin(r, [(rand(i) - .5) * r * .12, r * .11 + i * r * .22, (rand(i + 9) - .5) * r * .12], [0, rand(i) * .7 - .35, 0]));
  g.grow = x => g.children.forEach((c, i) => { const u = seg(x * (n + 3), i, 3); c.visible = u > 0; c.position.y = r * .11 + i * r * .22 + (1 - out(u)) * 3; });
  return g;
};
export const bill = (w = 2, pos, rot) => {
  const g = group(box(w, .04, w * .44, '#3fa66a', undefined, undefined, .02), box(w * .9, .05, w * .34, '#7fd19c', undefined, undefined, .02),
    cyl(w * .13, .06, '#3fa66a'), sign('$', { w: w * .2, h: w * .24, size: .9, color: '#eafff0', pos: [0, .04, 0], rot: [-Math.PI / 2, 0, 0] }));
  if (pos) g.position.set(...pos); if (rot) g.rotation.set(...rot); return g;
};
export const person = (color = '#4f8cff', pos = [0, 0, 0], s = 1) => {          // board-game figure, about 2 units tall
  const g = group(cyl(.42, 1.15, color, [0, .6, 0], undefined, .2), ball(.24, color, [0, 1.17, 0]), ball(.34, '#ffd2a8', [0, 1.65, 0]));
  g.position.set(...pos); g.scale.setScalar(s); return g;
};
export const house = (color = '#ffe3c2', roof = '#e4573d', pos = [0, 0, 0], s = 1) => {
  const g = group(box(2, 1.4, 1.8, color, [0, .7, 0]), slab([[-1.25, 0], [1.25, 0], [0, 1.05]], 2.1, roof, [0, 1.38, 1.05]),
    box(.45, .8, .1, '#7a4a2b', [-.45, .42, .9]), box(.5, .45, .1, glow('#ffd977', .6), [.45, .8, .9]), box(.28, .7, .28, '#a8503c', [.6, 2.05, -.2]));
  g.position.set(...pos); g.scale.setScalar(s); return g;
};
export const car = (color = '#ff5a4a', pos = [0, 0, 0], s = 1) => {
  const g = group(box(2.4, .55, 1.1, color, [0, .5, 0], undefined, .18), box(1.25, .5, .95, '#26334d', [-.1, .95, 0], undefined, .2));
  for (const x of [-.75, .75]) for (const z of [-.5, .5]) g.add(cyl(.26, .2, '#181b22', [x, .26, z], [Math.PI / 2, 0, 0]), cyl(.12, .22, metal(), [x, .26, z], [Math.PI / 2, 0, 0]));
  g.position.set(...pos); g.scale.setScalar(s); return g;
};
export const bank = (color = '#e9edf5', pos = [0, 0, 0], s = 1) => {
  const g = group(box(4.4, .3, 2.6, color, [0, .15, 0]), box(4, .3, 2.3, color, [0, .42, 0]), box(3.4, 1.8, 1.5, '#5c6b88', [0, 1.45, -.2]),
    box(4, .3, 2.2, color, [0, 2.5, 0]), slab([[-2.2, 0], [2.2, 0], [0, 1]], 2.2, color, [0, 2.65, 1.1]));
  for (let i = 0; i < 5; i++) g.add(cyl(.17, 1.8, color, [-1.6 + i * .8, 1.45, .85]));
  g.position.set(...pos); g.scale.setScalar(s); return g;
};
export const phone = (screen = '#2b6bff', pos = [0, 0, 0], s = 1) => {         // stands upright facing +z, 2 x 4
  const g = group(box(2, 4, .22, '#14171f', [0, 2, 0], undefined, .1), mesh(new THREE.PlaneGeometry(1.82, 3.8), glow(screen, .5), [0, 2, .115], [0, 0, 0], false));
  g.position.set(...pos); g.scale.setScalar(s); return g;
};
export const card = (color = '#5b4bff', pos = [0, 0, 0], s = 1) => {           // payment card, upright, facing +z
  const g = group(box(3.2, 2, .06, color, undefined, undefined, .03), box(.5, .38, .04, metal('#f3c84b'), [-1, .15, .03], undefined, .02), box(1.6, .14, .02, '#ffffff', [-.5, -.6, .035], undefined, .01));
  g.position.set(...pos); g.scale.setScalar(s); return g;
};
export const arrow = (len = 2, color = '#ffcf33', pos = [0, 0, 0], rot = [0, 0, 0]) => { // points up (+y)
  const m = glow(color, .7), g = group(cyl(.13, Math.max(.01, len - .5), m, [0, (len - .5) / 2, 0]), mesh(new THREE.ConeGeometry(.34, .6, 32), m, [0, len - .3, 0]));
  g.position.set(...pos); g.rotation.set(...rot); return g;
};
export const gear = (r = 1, teeth = 12, m = metal(), depth = .3) => {
  const s = new THREE.Shape(), n = teeth * 4;
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = i % 4 < 2 ? r : r * .82; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(q, 0); }
  const h = new THREE.Path(); h.absarc(0, 0, r * .25, 0, Math.PI * 2); s.holes.push(h);
  return mesh(new THREE.ExtrudeGeometry(s, { depth, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }), m);
};

/** Dots streaming along a curve (water, money, data, current). Call .flow(t, speed, from, to) each frame. */
export function stream(c, n = 60, r = .08, m = '#6fd0ff', spread = .25) {
  const o = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 8), M(m), n), q = new THREE.Object3D(); o.frustumCulled = false;
  o.flow = (t, speed = .3, from = 0, to = 1) => {
    for (let i = 0; i < n; i++) {
      const u = (((i / n + t * speed) % 1) + 1) % 1, on = u >= from && u <= to;
      c.getPointAt(u, q.position);
      q.position.x += (rand(i) - .5) * 2 * spread; q.position.y += (rand(i + 50) - .5) * 2 * spread; q.position.z += (rand(i + 99) - .5) * 2 * spread;
      q.scale.setScalar(on ? .6 + rand(i + 7) * .7 : 0); q.updateMatrix(); o.setMatrixAt(i, q.matrix);
    }
    o.instanceMatrix.needsUpdate = true;
  };
  o.flow(0); return o;
}
/** Block of water, w x d, with its front-bottom-left corner at pos. Call .level(height, t) each frame. */
export function water(w, d, pos = [0, 0, 0], color = '#1f8fe0', opacity = .86) {
  const nx = 40, nz = 14, top = new THREE.PlaneGeometry(w, d, nx, nz); top.rotateX(-Math.PI / 2);
  const base = top.attributes.position.array.slice();
  const surf = mesh(top, new THREE.MeshStandardMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), .3), roughness: .2, metalness: .05, transparent: true, opacity: .95 }));
  const body = mesh(new THREE.BoxGeometry(w, 1, d), new THREE.MeshStandardMaterial({ color, roughness: .2, transparent: true, opacity, depthWrite: false }));
  const g = group(body, surf); g.position.set(pos[0] + w / 2, pos[1], pos[2] - d / 2);
  g.level = (h, t = 0, wave = .06) => {
    h = Math.max(.01, h); body.scale.y = h; body.position.y = h / 2; surf.position.y = h;
    const a = top.attributes.position;
    for (let i = 0; i < a.count; i++) a.setY(i, wave * (Math.sin(base[i * 3] * 1.7 + t * 2.4) + Math.sin(base[i * 3 + 2] * 2.3 - t * 1.9)) * .5);
    a.needsUpdate = true; top.computeVertexNormals();
  };
  g.level(1); return g;
}

/** A set: background gradient, soft studio light, optional floor. Add props with world.add(...). */
export function world({ bg = ['#2a4a8f', '#0d1530'], floor = null, floorY = 0, key = '#fff3e0', keyPos = [8, 14, 10], size = 16, light = 1 } = {}) {
  const s = new THREE.Scene(), c = document.createElement('canvas'); c.width = 8; c.height = 512;
  const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); x.fillStyle = gr; x.fillRect(0, 0, 8, 512);
  s.background = new THREE.CanvasTexture(c); s.background.colorSpace = THREE.SRGBColorSpace; s.environmentIntensity = .3 * light;
  s.add(new THREE.HemisphereLight('#ffffff', bg[1], .45 * light));
  const d = new THREE.DirectionalLight(key, 2.1 * light); d.position.set(...keyPos); d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .1, far: 80 }); d.shadow.bias = -.0004; d.shadow.normalBias = .03;
  const rim = new THREE.DirectionalLight('#8fb4ff', .8 * light); rim.position.set(-10, 6, -8);
  s.add(d, rim);
  if (floor) {                                       // round floor that fades into the background, so there is no hard horizon
    const a = document.createElement('canvas'); a.width = a.height = 256; const y = a.getContext('2d'), r = y.createRadialGradient(128, 128, 20, 128, 128, 128);
    r.addColorStop(0, '#fff'); r.addColorStop(.45, '#aaa'); r.addColorStop(1, '#000'); y.fillStyle = r; y.fillRect(0, 0, 256, 256);
    const f = mesh(new THREE.CircleGeometry(size * 1.5, 64), mat(floor, { roughness: .9, transparent: true, alphaMap: new THREE.CanvasTexture(a), depthWrite: false }), [0, floorY, 0], [-Math.PI / 2, 0, 0]); f.renderOrder = -1; s.add(f);
  }
  return s;
}
