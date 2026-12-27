// node render.js <job.json>  Job: {timeline, bundle, fonts, out, workers, frames?:[...], stills?:[[name,w,h],...]}
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const job = JSON.parse(fs.readFileSync(process.argv[2])), tl = job.timeline;
async function open() {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.setDefaultTimeout(0);
  const face = (n, f) => `@font-face{font-family:"${n}";src:url(data:font/ttf;base64,${fs.readFileSync(path.join(job.fonts, f)).toString('base64')})}`;
  await p.setContent(`<style>${face('Anton', 'Anton-Regular.ttf')}${face('Archivo Black', 'ArchivoBlack-Regular.ttf')}</style>`);
  await p.addScriptTag({ path: job.bundle });
  const info = await p.evaluate(t => studio.init(t), tl); return { b, p, info };
}
const save = (f, d) => fs.writeFileSync(f, Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
(async () => {
  const first = await open(); fs.writeFileSync(path.join(job.out, 'sfx.json'), JSON.stringify(first.info.sfx));
  for (const [n, w, h] of job.stills || []) save(path.join(job.out, n), await first.p.evaluate(([w, h]) => studio.still(w, h), [w, h]));
  if (job.frames) for (const i of job.frames) save(path.join(job.out, `frame${String(i).padStart(5, '0')}.jpg`), await first.p.evaluate(i => studio.frame(i), i));
  else {
    const n = Math.round(tl.total * tl.fps), k = job.workers || 3; let done = 0;
    await Promise.all(Array.from({ length: k }, async (_, j) => {
      const { b, p } = j ? await open() : first, a = Math.floor(n * j / k), z = Math.floor(n * (j + 1) / k);
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(tl.fps), '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-r', String(tl.fps), path.join(job.out, `part${j}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
      const end = new Promise((ok, no) => ff.on('close', c => (c ? no(new Error('ffmpeg failed')) : ok())));
      for (let i = a; i < z; i++) {
        const d = await p.evaluate(i => studio.frame(i), i);
        if (!ff.stdin.write(Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
        if (++done % 150 === 0) console.log(`  ${done}/${n} frames`);
      }
      ff.stdin.end(); await end; if (j) await b.close();
    }));
  }
  await first.b.close();
})().catch(e => { console.error(String(e.message || e)); process.exit(1); });
