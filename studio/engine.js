// Runs in headless Chromium. Draws frame i of the Short: 3D set, on-screen text, captions, transitions.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as K from './kit.js';
import stage from 'STAGE';

const INK = '#0b0d14', CAPTION_Y = 1345;   // captions stay clear of the Shorts/Reels buttons and title
let TL, W, H, gl, cv, x, small, shots, cam;

const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Second (inside the shot) at which a word is spoken. nth picks a repeat; throws on a typo so mistakes surface. */
const at = shot => (word, nth = 1) => {
  const hit = shot.words.filter(w => norm(w.w) === norm(word))[nth - 1];
  if (!hit) throw new Error(`shot ${shot.i}: the narration has no word "${word}" (#${nth})`);
  return hit.s;
};

function fit(text, font, size, maxW) { x.font = `${size}px ${font}`; const w = x.measureText(text).width; if (w > maxW) { size *= maxW / w; x.font = `${size}px ${font}`; } return size; }
function wrap(text, font, size, maxW) {
  x.font = `${size}px ${font}`; const lines = []; let cur = '';
  for (const w of text.split(' ')) { const n = cur ? cur + ' ' + w : w; if (cur && x.measureText(n).width > maxW) { lines.push(cur); cur = w; } else cur = n; }
  return cur ? [...lines, cur] : lines;
}
function type(text, px, py, { size = 100, font = 'Anton', color = '#fff', scale = 1, alpha = 1, stroke = .16, align = 'center', maxW = 940 } = {}) {
  if (scale <= .01 || alpha <= .01) return;
  x.save(); x.globalAlpha = alpha; x.translate(px, py); x.scale(scale, scale); size = fit(text, font, size, maxW);
  x.textAlign = align; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (stroke) { x.lineWidth = size * stroke; x.strokeStyle = INK; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 18; x.shadowOffsetY = 6; x.strokeText(text, 0, 0); x.shadowColor = 'transparent'; }
  x.fillStyle = color; x.fillText(text, 0, 0); x.restore();
}
function pill(cx, cy, w, h, fill, r = h / 2) { x.fillStyle = fill; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, r); x.fill(); }

/** On-screen text tools handed to every shot as `o`. from = second it appears (use at('word')). */
const overlay = (t, camera) => ({
  /** Tag with a line pointing at a 3D point. dx, dy: where the tag sits relative to the point, in pixels. */
  label(text, p, { from = 0, until = 99, dx = 170, dy = -130, color = '#fff', size = 50 } = {}) {
    const a = K.pop(K.seg(t, from, .3)) * (1 - K.seg(t, until, .2)); if (a <= 0) return;
    const v = new THREE.Vector3(...(p.isVector3 ? p.toArray() : p)).project(camera), px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H;
    size = fit(text, '"Archivo Black"', size, 560); const w = x.measureText(text).width + 44;
    const lx = K.clamp(px + dx, w / 2 + 40, W - w / 2 - 40), ly = K.clamp(py + dy, 190, 1240), g = K.clamp(a);
    x.save(); x.lineWidth = 6; x.strokeStyle = color; x.beginPath(); x.moveTo(px, py); x.lineTo(K.lerp(px, lx, g), K.lerp(py, ly, g)); x.stroke();
    x.fillStyle = color; x.beginPath(); x.arc(px, py, 12 * a, 0, 7); x.fill();
    x.translate(lx, ly); x.scale(a, a); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 20; pill(0, 0, w, size * 1.6, color, 20); x.shadowColor = 'transparent';
    x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, 3); x.restore();
  },
  /** Big headline. */
  big(text, { from = 0, until = 99, y = 330, size = 170, color = '#fff', maxW = 940 } = {}) {
    const u = K.seg(t, from, .28); if (u <= 0) return;
    type(text, W / 2, y, { size, color, maxW, scale: .6 + .4 * K.pop(u), alpha: K.clamp(u * 3) * (1 - K.seg(t, until, .2)) });
  },
  /** Counting number: runs a to b, starting at `from`, over `len` seconds. */
  count(a, b, { from = 0, len = 1, y = 330, size = 210, prefix = '', suffix = '', decimals = 0, color = TL.accent, label = '' } = {}) {
    const n = K.move(t, from, len, a, b), hit = 1 + .12 * Math.sin(Math.PI * K.seg(t, from + len * .85, .25));
    type(prefix + n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix, W / 2, y, { size, color, scale: hit });
    if (label) type(label, W / 2, y + size * .72, { size: 52, font: '"Archivo Black"' });
  },
  text: type,
});

function captions(shot, t) {
  const ws = shot.words, groups = []; let g = [];
  for (const w of ws) {                       // up to 3 words, broken at punctuation
    if (g.length && (g.length === 3 || (g.map(q => q.w).join(' ') + w.w).length > 17)) { groups.push(g); g = []; }
    g.push(w); if (/[.,?!:]$/.test(w.w)) { groups.push(g); g = []; }
  }
  if (g.length) groups.push(g);
  let k = -1; groups.forEach((q, i) => { if (t >= q[0].s - .04) k = i; }); if (k < 0) return;
  const cur = groups[k], end = cur[cur.length - 1].e; if (t > end + .35) return;
  const font = '"Archivo Black"', words = cur.map(q => q.w.toUpperCase()), sp = 34;
  let size = 88; x.font = `${size}px ${font}`;
  let ws2 = words.map(w => x.measureText(w).width), tot = ws2.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  if (tot > 900) { size *= 900 / tot; x.font = `${size}px ${font}`; ws2 = words.map(w => x.measureText(w).width); tot = ws2.reduce((a, b) => a + b, 0) + sp * (words.length - 1); }
  const inn = .8 + .2 * K.pop(K.seg(t, cur[0].s - .04, .16)); let px = W / 2 - tot / 2 * inn;
  cur.forEach((q, i) => {
    const on = t >= q.s - .02 && (i === cur.length - 1 || t < cur[i + 1].s - .02), w = ws2[i] * inn;
    type(words[i], px + w / 2, CAPTION_Y, { size, font, color: on ? TL.accent : '#fff', scale: inn * (on ? 1.07 : 1), stroke: .24, maxW: 9999 }); px += w + sp * inn;
  });
}

function hook(t) {                             // readable from the very first frame: it is also what the feed preview shows
  if (!TL.hook) return; const end = shots[0].hookUntil ?? Math.min(shots[0].dur, 3.2), a = 1 - K.seg(t, end - .2, .2); if (a <= 0) return;
  const lines = wrap(TL.hook.toUpperCase(), 'Anton', 150, 900), s = 1 + .08 * (1 - K.out(K.seg(t, 0, .35)));
  lines.forEach((l, i) => type(l, W / 2, 285 + i * 168, { size: 150, color: i === lines.length - 1 ? TL.accent : '#fff', scale: s, alpha: a }));
}
function cta(T) {
  if (!TL.cta) return; const from = TL.total - 2.6, u = K.pop(K.seg(T, from, .35)); if (u <= 0) return;
  x.save(); x.translate(W / 2, 1190); x.scale(u, u); let size = fit(TL.cta, '"Archivo Black"', 46, 760); const w = x.measureText(TL.cta).width + 130;
  x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 24; pill(0, 0, w, 96, '#ff2d3f'); x.shadowColor = 'transparent';
  x.fillStyle = '#fff'; x.beginPath(); const b = 1 + .12 * Math.sin(T * 9); x.save(); x.translate(-w / 2 + 56, 0); x.scale(b, b); x.moveTo(-14, -19); x.lineTo(20, 0); x.lineTo(-14, 19); x.fill(); x.restore();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(TL.cta, 28, 3); x.restore();
}

/** Camera helper result: {p:[x,y,z], look:[x,y,z], fov}. */
function pose(shot, t) { const c = shot.cam(t, K.clamp(t / shot.dur), at(shot)); return { fov: 35, ...c }; }
function draw3d(shot, t, w = W, h = H) {
  let c = pose(shot, t);
  const prev = shots[shot.i - 1], gl8 = shot.into === 'glide' && prev && prev.world === shot.world;
  if (gl8 && t < .7) { const a = pose(prev, prev.dur + t), u = K.ease(t / .7), m = (q, r) => q.map((v, i) => K.lerp(v, r[i], u)); c = { p: m(a.p, c.p), look: m(a.look, c.look), fov: K.lerp(a.fov, c.fov, u) }; }
  const T = shot.start + t, sh = c.shake || 0;
  cam.fov = c.fov; cam.aspect = w / h; cam.position.set(c.p[0] + .05 * Math.sin(T * .9), c.p[1] + .04 * Math.sin(T * 1.3), c.p[2]);
  cam.lookAt(c.look[0] + sh * Math.sin(T * 71), c.look[1] + sh * Math.sin(T * 93), c.look[2]);
  cam.setViewOffset(w, h, 0, h > w ? h * .07 : 0, w, h);   // lift the subject above the captions
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  gl.render(shot.world, cam);
}
function paint(shot, t, clean) {
  let later = [];
  // text is recorded first (update may move props), then drawn over the picture
  const rec = new Proxy({}, { get: (_, k) => (...a) => later.push([k, a]) });
  shot.update?.(t, K.clamp(t / shot.dur), { at: at(shot), o: rec, dur: shot.dur });
  draw3d(shot, t); x.drawImage(gl.domElement, 0, 0);
  // bloom: a blurred, brightened copy at 1/6 size added on top
  small.filter = 'brightness(.62) contrast(2.6) blur(7px)'; small.drawImage(gl.domElement, 0, 0, W / 6, H / 6); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .3; x.drawImage(small.canvas, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  const v = x.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(5,8,20,.42)'); v.addColorStop(.28, 'rgba(5,8,20,0)'); v.addColorStop(.6, 'rgba(5,8,20,0)'); v.addColorStop(.8, 'rgba(5,8,20,.4)'); v.addColorStop(1, 'rgba(5,8,20,.6)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  if (!clean) { const o = overlay(t, cam); later.forEach(([k, a]) => o[k](...a)); }
}

const TR = .24;
function frame(i) {
  const T = i / TL.fps; let s = shots[0]; for (const q of shots) if (T >= q.start - 1e-6) s = q;
  const t = T - s.start, prev = shots[s.i - 1], u = t / TR;
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (prev && u < 1 && (s.into === 'whip' || s.into === 'drop')) {       // old picture is thrown out while the new one lands
    const e = K.ease(u), whip = s.into === 'whip', smear = Math.sin(Math.PI * u);
    const old = u < .5; paint(old ? prev : s, old ? prev.dur + t : t);
    const off = old ? -e * 1.1 : (1 - e) * 1.1, im = new OffscreenCanvas(W, H); im.getContext('2d').drawImage(cv, 0, 0);
    x.fillStyle = INK; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    for (let k = 0; k < 7; k++) { x.globalAlpha = 1 / (k + 1); const d = off + (k - 3) * .035 * smear; whip ? x.drawImage(im, d * W, 0) : x.drawImage(im, 0, -d * H); }
    x.globalAlpha = 1;
  } else {
    paint(s, t);
    if (prev && s.into === 'punch' && t < .22) {                          // quick zoom-out with a flash
      const z = 1 + .22 * (1 - K.out(t / .22)), im = new OffscreenCanvas(W, H); im.getContext('2d').drawImage(cv, 0, 0);
      x.drawImage(im, W / 2 * (1 - z), H / 2 * (1 - z), W * z, H * z); x.fillStyle = `rgba(255,255,255,${.55 * (1 - t / .22) ** 2})`; x.fillRect(0, 0, W, H);
    }
  }
  if (s.i === 0) hook(t);
  captions(s, t); cta(T);
  if (TL.disclaimer) type(TL.disclaimer, W / 2, 1500, { size: 30, font: '"Archivo Black"', alpha: .75, stroke: .2 });
  return cv.toDataURL('image/jpeg', .93);
}
/** Text-free picture for the cover and thumbnail. */
function still(w, h) {
  const th = shots.thumb || { shot: 0, t: 1 }, s = shots[th.shot]; s.update?.(th.t, th.t / s.dur, { at: at(s), o: new Proxy({}, { get: () => () => {} }), dur: s.dur });
  gl.setSize(w, h); draw3d(s, th.t, w, h); const d = gl.domElement.toDataURL('image/png'); gl.setSize(W, H); return d;
}

window.studio = {
  frame, still,
  async init(tl) {
    TL = tl; W = tl.W; H = tl.H; await Promise.all(['Anton', '"Archivo Black"'].map(f => document.fonts.load(`40px ${f}`)));
    gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.setSize(W, H);
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1;
    cv = document.createElement('canvas'); cv.width = W; cv.height = H; x = cv.getContext('2d');
    const sc = document.createElement('canvas'); sc.width = W / 6; sc.height = H / 6; small = sc.getContext('2d');
    cam = new THREE.PerspectiveCamera(35, W / H, .1, 200);
    const st = stage(K), env = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture;
    if (st.length !== tl.shots.length) throw new Error(`the stage has ${st.length} shots but the script has ${tl.shots.length} scenes`);
    shots = st.map((s, i) => ({ into: i ? 'cut' : null, ...s, ...tl.shots[i], i })); shots.thumb = st.thumb;
    const sfx = [{ t: 0, kind: 'boom' }];
    for (const s of shots) {
      s.world.environment = env; if (!s.cam) throw new Error(`shot ${s.i} has no cam`);
      if (s.into === 'whip' || s.into === 'drop' || s.into === 'glide') sfx.push({ t: s.start - .06, kind: 'whoosh' }); if (s.into === 'punch') sfx.push({ t: s.start, kind: 'boom' });
      for (const [when, kind] of s.sfx || []) sfx.push({ t: s.start + (typeof when === 'number' ? when : at(s)(when)), kind });
      s.update?.(s.dur / 2, .5, { at: at(s), o: new Proxy({}, { get: () => () => {} }), dur: s.dur });   // surface stage errors early
    }
    return { sfx };
  },
};
