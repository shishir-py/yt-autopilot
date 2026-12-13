"""Turn a script JSON into a finished 1080p video, captions (SRT) and a thumbnail."""
import math, shutil
from pathlib import Path
import numpy as np
import soundfile as sf
from . import tts, stock, graphics
from .common import FONTS, ROOT, run, config, load_json, save_json, probe_duration

SCENE_TAIL = 0.35  # silence after each scene


def _ts_ass(t):
    h, m = int(t // 3600), int(t % 3600 // 60)
    return f"{h}:{m:02d}:{t % 60:05.2f}"


def _ts_srt(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def _chunks(cues, max_words=6):
    """Split sentence cues into short caption lines, timed by character share."""
    out = []
    for start, end, text in cues:
        words = text.split()
        groups = [words[i:i + max_words] for i in range(0, len(words), max_words)]
        if len(groups) > 1 and len(groups[-1]) <= 2:
            last = groups.pop(); groups[-1] += last
        total = sum(len(" ".join(g)) for g in groups) or 1
        t = start
        for g in groups:
            s = " ".join(g)
            d = (end - start) * len(s) / total
            out.append((t, t + d, s))
            t += d
    return out


ASS_HEAD = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Archivo Black,62,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,5,2,2,120,120,80,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def _write_ass(path, lines):
    body = "".join(f"Dialogue: 0,{_ts_ass(a)},{_ts_ass(b)},Cap,,0,0,0,,{t.replace(chr(10), ' ')}\n" for a, b, t in lines)
    Path(path).write_text(ASS_HEAD + body)


def _scene_visual(i, scene, dur, work, seed, vcfg):
    """Return (list of inputs args, filter producing [v0]) for this scene's background."""
    W, H, fps = vcfg["width"], vcfg["height"], vcfg["fps"]
    vis = scene.get("visual", {"type": "text", "text": scene.get("on_screen", "")})
    kind = vis.get("type", "text")
    clips = []
    if kind == "stock":
        n = min(3, max(1, math.ceil(dur / 7)))
        clips = stock.find_clips(vis["query"], n)
        if not clips:
            print(f"  scene {i}: no stock for {vis['query']!r}, using a text card")
            kind, vis = "text", {"type": "text", "text": vis.get("fallback_text") or scene.get("on_screen") or vis["query"].title()}
    cover = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={fps},setsar=1"
    if clips:
        seg = dur / len(clips)
        args, parts = [], []
        for j, c in enumerate(clips):
            args += ["-stream_loop", "-1", "-t", f"{seg:.3f}", "-i", str(c)]
            parts.append(f"[{j}:v]{cover},trim=duration={seg:.3f},setpts=PTS-STARTPTS[c{j}]")
        f = ";".join(parts) + ";" + "".join(f"[c{j}]" for j in range(len(clips))) + f"concat=n={len(clips)}:v=1:a=0[v0]"
        _scene_visual.first_clip = _scene_visual.first_clip or clips[0]
        return args, f, len(clips), True
    img = work / f"scene{i:02d}.png"
    if kind == "chart":
        graphics.chart(vis, img, seed)
    else:
        graphics.text_card(vis.get("text") or scene.get("on_screen") or "", img, seed, sub=vis.get("sub"))
    # slow pan across the oversized image; direction alternates per scene
    x = f"(iw-{W})*t/{dur:.3f}" if i % 2 == 0 else f"(iw-{W})*(1-t/{dur:.3f})"
    args = ["-loop", "1", "-framerate", str(fps), "-t", f"{dur:.3f}", "-i", str(img)]
    f = f"[0:v]crop={W}:{H}:x='{x}':y='(ih-{H})/2',fps={fps},setsar=1,format=yuv420p[v0]"
    return args, f, 1, False


def render(script_path, out_root=None):
    cfg = config(); vcfg = cfg["video"]
    script = load_json(script_path)
    vid = script["id"]
    out = Path(out_root or ROOT / "out") / vid
    work = out / "work"
    work.mkdir(parents=True, exist_ok=True)
    seed = vid
    _scene_visual.first_clip = None
    audio_all, srt_lines, t0, scene_files = [], [], 0.0, []
    tail = np.zeros(int(tts.SR * SCENE_TAIL), dtype=np.float32)
    chapters = []
    for i, scene in enumerate(script["scenes"]):
        if scene.get("chapter"):
            chapters.append({"time": f"{int(t0 // 60)}:{int(t0 % 60):02d}", "title": scene["chapter"]})
        audio, cues = tts.synth_scene(scene["narration"])
        audio = np.concatenate([audio, tail])
        dur = len(audio) / tts.SR
        audio_all.append(audio)
        lines = _chunks(cues)
        srt_lines += [(a + t0, b + t0, s) for a, b, s in lines]
        ass = work / f"scene{i:02d}.ass"
        _write_ass(ass, lines)
        in_args, filt, n_in, is_stock = _scene_visual(i, scene, dur, work, seed, vcfg)
        chain = "[v0]"
        if is_stock and scene.get("on_screen"):
            lbl = graphics.label_overlay(scene["on_screen"], work / f"label{i:02d}.png", accent=graphics.palette(seed)[2])
            in_args += ["-i", str(lbl)]
            filt += f";[v0][{n_in}:v]overlay=0:0[v1]"; chain = "[v1]"
        fade_out = max(0, dur - 0.25)
        filt += f";{chain}ass={ass}:fontsdir={FONTS},fade=t=in:st=0:d=0.25,fade=t=out:st={fade_out:.3f}:d=0.25,format=yuv420p[vout]"
        sf_path = work / f"scene{i:02d}.mp4"
        run(["ffmpeg", "-y", "-v", "error", *in_args, "-filter_complex", filt, "-map", "[vout]",
             "-t", f"{dur:.3f}", "-r", str(vcfg["fps"]), "-c:v", "libx264", "-preset", vcfg["preset"], "-crf", str(vcfg["crf"]),
             "-pix_fmt", "yuv420p", "-an", str(sf_path)])
        scene_files.append(sf_path)
        t0 += dur
        print(f"  scene {i + 1}/{len(script['scenes'])}: {dur:.1f}s ({'stock' if is_stock else 'generated'})")

    wav = work / "narration.wav"
    sf.write(wav, np.concatenate(audio_all), tts.SR)
    lst = work / "scenes.txt"
    lst.write_text("".join(f"file '{p.name}'\n" for p in scene_files))
    silent = work / "video_silent.mp4"
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(silent)])

    music = sorted((ROOT / "assets" / "music").glob("*.mp3"))
    final = out / "video.mp4"
    if music:
        track = music[hash(vid) % len(music)]
        af = "[1:a]volume=1.0[n];[2:a]volume=0.08,afade=t=in:d=2[m];[n][m]amix=inputs=2:duration=first:dropout_transition=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
        run(["ffmpeg", "-y", "-v", "error", "-i", str(silent), "-i", str(wav), "-stream_loop", "-1", "-i", str(track),
             "-filter_complex", af, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(final)])
    else:
        run(["ffmpeg", "-y", "-v", "error", "-i", str(silent), "-i", str(wav), "-map", "0:v", "-map", "1:a",
             "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(final)])

    (out / "captions.srt").write_text("".join(f"{k + 1}\n{_ts_srt(a)} --> {_ts_srt(b)}\n{s}\n\n" for k, (a, b, s) in enumerate(srt_lines)))
    # thumbnail background: a frame from the most visual scene
    frame = None
    if _scene_visual.first_clip:  # stock frame as thumbnail background; text cards would clash with the title
        frame = work / "thumb_bg.png"
        run(["ffmpeg", "-y", "-v", "error", "-ss", "1", "-i", str(_scene_visual.first_clip), "-frames:v", "1", str(frame)])
    graphics.thumbnail(script.get("thumbnail_text") or script["title"], out / "thumbnail.jpg", bg_image=frame, seed=seed)
    if len(chapters) >= 3 and chapters[0]["time"] == "0:00":
        save_json(out / "chapters.json", chapters)
    shutil.copy(script_path, out / "script.json")
    dur = probe_duration(final)
    print(f"done: {final} ({dur / 60:.1f} min)")
    return out
