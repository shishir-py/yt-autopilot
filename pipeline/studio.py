"""Render a Short from its 3D stage (stages/<id>.js): voice, word timings, frames, sound, cover and thumbnail."""
import json, os, re, shutil, subprocess
import numpy as np
import soundfile as sf
from . import tts, graphics, sound
from .common import ROOT, FONTS, run, config, load_json, save_json, probe_duration

STUDIO = ROOT / "studio"
TAIL = 0.12


def _ts_srt(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def stage_path(script):
    return ROOT / script.get("stage", f"stages/{script['id']}.js")


def _word_times(cues):
    """Share each sentence's time between its words by spoken length (phonemes), with a pause at punctuation."""
    tok, out = tts._engine().tokenizer, []
    for start, end, text in cues:
        words = text.split()
        cost = [len(re.sub(r"[ˈˌː ]", "", tok.phonemize(re.sub(r"[.,!?:]+$", "", w), "en-us"))) + 1.2 for w in words]
        pause = [2.5 if re.search(r"[,:]$", w) and i < len(words) - 1 else 0 for i, w in enumerate(words)]
        unit, t = (end - start) / (sum(cost) + sum(pause)), start
        for w, c, p in zip(words, cost, pause):
            out.append({"w": w, "s": round(t, 3), "e": round(t + c * unit, 3)})
            t += (c + p) * unit
    return out


def narrate(script):
    shots, audio, t0 = [], [], 0.0
    for scene in script["scenes"]:
        a, cues = tts.synth_scene(scene["narration"])
        a = np.concatenate([a, np.zeros(int(tts.SR * TAIL), dtype=np.float32)])
        shots.append({"start": round(t0, 4), "dur": round(len(a) / tts.SR, 4), "words": _word_times(cues)})
        audio.append(a); t0 += len(a) / tts.SR
    return np.concatenate(audio), shots, t0


def _node(job, out):
    path = out / "job.json"; path.write_text(json.dumps(job))
    r = subprocess.run(["node", str(STUDIO / "render.js"), str(path)], text=True, stderr=subprocess.PIPE)
    if r.returncode:
        raise RuntimeError(f"studio render failed: {r.stderr[-1500:]}")


def render(script_path, preview=None):
    """preview: list of seconds. Writes only those frames (fast) to out/<id>/preview/ plus a contact sheet."""
    cfg = config(); v = cfg["video"]
    script = load_json(script_path)
    out = ROOT / "out" / script["id"]; work = out / "work"; work.mkdir(parents=True, exist_ok=True)
    cache, key = work / "voice.json", [[s["narration"] for s in script["scenes"]], cfg["voice"]]
    hit = load_json(cache, {})
    if hit.get("key") == key and (work / "voice.wav").exists():
        shots, total = hit["shots"], hit["total"]; voice, _ = sf.read(work / "voice.wav", dtype="float32")
    else:
        voice, shots, total = narrate(script)
        sf.write(work / "voice.wav", voice, tts.SR); save_json(cache, {"key": key, "shots": shots, "total": total})
    if total > v["max_seconds"]:
        raise RuntimeError(f"narration runs {total:.1f}s, over {v['max_seconds']}s: shorten the script")
    accent = cfg["pillars"][script["pillar"]]["accent"]
    tl = {"W": v["width"], "H": v["height"], "fps": v["fps"], "total": total, "shots": shots, "accent": accent, "hook": script["hook"], "cta": script["cta"],
          "disclaimer": "Educational only. Not financial advice." if cfg["pillars"][script["pillar"]].get("disclaimer") else None}
    bundle = work / "bundle.js"
    run([str(STUDIO / "node_modules/.bin/esbuild"), str(STUDIO / "engine.js"), "--bundle", "--log-level=error", f"--alias:STAGE={stage_path(script)}", f"--outfile={bundle}"])
    job = {"timeline": tl, "bundle": str(bundle), "fonts": str(FONTS)}
    if preview is not None:
        d = out / "preview"; shutil.rmtree(d, ignore_errors=True); d.mkdir()
        times = preview or [s["start"] + s["dur"] * f for s in shots for f in (.3, .85)]
        _node({**job, "out": str(d), "frames": sorted({min(int(t * v["fps"]), int(total * v["fps"]) - 1) for t in times})}, work)
        files = sorted(d.glob("frame*.jpg")); cols = min(6, len(files)); rows = -(-len(files) // cols)
        from PIL import Image
        sheet = Image.new("RGB", (cols * 360, rows * 640))
        for i, f in enumerate(files):
            sheet.paste(Image.open(f).resize((360, 640)), (i % cols * 360, i // cols * 640))
        sheet.save(d / "sheet.jpg", quality=88)
        print(f"{total:.1f}s; shots start at {[round(s['start'], 1) for s in shots]}; look at {d / 'sheet.jpg'}")
        return out
    workers = max(1, min(3, (os.cpu_count() or 2) - 1))
    _node({**job, "out": str(work), "workers": workers, "stills": [["still-tall.png", 1080, 1920], ["still-wide.png", 1280, 720]]}, work)
    (work / "parts.txt").write_text("".join(f"file 'part{j}.mp4'\n" for j in range(workers)))
    sf.write(work / "mix.wav", sound.mix(voice, tts.SR, load_json(work / "sfx.json"), script["id"]), sound.SR)
    final = out / "video.mp4"
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(work / "parts.txt"), "-i", str(work / "mix.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", str(final)])
    text = script.get("thumbnail_text") or script["hook"]
    graphics.scene_cover(text, work / "still-wide.png", out / "thumbnail.jpg", accent)
    graphics.scene_cover(text, work / "still-tall.png", out / "cover.jpg", accent)
    lines = [(s["start"] + g[0]["s"], s["start"] + g[-1]["e"], " ".join(w["w"] for w in g)) for s in shots for g in (s["words"][i:i + 7] for i in range(0, len(s["words"]), 7))]
    (out / "captions.srt").write_text("".join(f"{k + 1}\n{_ts_srt(a)} --> {_ts_srt(b)}\n{t}\n\n" for k, (a, b, t) in enumerate(lines)))
    shutil.copy(script_path, out / "script.json")
    print(f"done: {final} ({probe_duration(final):.1f} s)")
    return out
