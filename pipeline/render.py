"""Turn a script JSON into a finished 1080p video, captions (SRT) and a thumbnail."""
import math, shutil
from pathlib import Path
import numpy as np
import soundfile as sf
import subprocess
from . import tts, stock, graphics, anim
from .common import FONTS, ROOT, run, config, load_json, save_json, probe_duration

SCENE_TAIL = 0.12  # silence after each scene (Shorts need pace)


def _ts_ass(t):
    h, m = int(t // 3600), int(t % 3600 // 60)
    return f"{h}:{m:02d}:{t % 60:05.2f}"


def _ts_srt(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def _chunks(cues, max_words=3):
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
PlayResX: {W}
PlayResY: {H}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Archivo Black,{size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,{outline},3,2,80,80,{marginv},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def _write_ass(path, lines, W, H):
    import re
    hl = lambda t: re.sub(r"(\$?\d[\d,.]*%?)", r"{\\c&H00D7FF&}\1{\\c&HFFFFFF&}", t.replace(chr(10), " "))  # yellow numbers
    body = "".join(f"Dialogue: 0,{_ts_ass(a)},{_ts_ass(b)},Cap,,0,0,0,,{hl(t)}\n" for a, b, t in lines)
    v = H > W
    head = ASS_HEAD.replace("{W}", str(W)).replace("{H}", str(H)).replace("{size}", "92" if v else "62") \
        .replace("{outline}", "7" if v else "5").replace("{marginv}", "560" if v else "80")
    Path(path).write_text(head + body)


def _scene_visual(i, scene, dur, work, seed, vcfg, credits):
    """Return (ffmpeg input args, filter producing [v0], number of inputs, is_photo, frame generator or None)."""
    W, H, fps = vcfg["width"], vcfg["height"], vcfg["fps"]
    vis = scene.get("visual", {"type": "text", "text": scene.get("on_screen", "")})
    kind = vis.get("type", "text")
    if kind in ("photo", "stock"):
        path, credit = stock.find_photo(vis["query"], vertical=H > W)
        if path:
            credits.append(credit)
            _scene_visual.first_clip = _scene_visual.first_clip or path
            OW, OH = int(W * 1.12) // 2 * 2, int(H * 1.12) // 2 * 2
            x = f"(iw-{W})*t/{dur:.3f}" if i % 2 == 0 else f"(iw-{W})*(1-t/{dur:.3f})"
            y = f"(ih-{H})*t/{dur:.3f}" if i % 3 == 0 else f"(ih-{H})/2"
            args = ["-loop", "1", "-framerate", str(fps), "-t", f"{dur:.3f}", "-i", str(path)]
            f = (f"[0:v]scale={OW}:{OH}:force_original_aspect_ratio=increase,crop={OW}:{OH},"
                 f"crop={W}:{H}:x='{x}':y='{y}',eq=brightness=-0.07,fps={fps},setsar=1,format=yuv420p[v0]")
            return args, f, 1, True, None
        print(f"  scene {i}: no photo for {vis['query']!r}, using animated graphics")
        vis = {"type": "icon" if vis.get("fallback_emoji") else "text", "emoji": vis.get("fallback_emoji"),
               "text": vis.get("fallback_text") or scene.get("on_screen") or vis["query"].title()}
    if kind == "line":
        vis = dict(vis, type="chart")
    args = ["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-"]
    return args, "[0:v]setsar=1,format=yuv420p[v0]", 1, False, anim.frames(vis, dur, W, H, fps, seed)


def render(script_path, out_root=None):
    cfg = config(); vcfg = cfg["video"]
    script = load_json(script_path)
    vid = script["id"]
    out = Path(out_root or ROOT / "out") / vid
    work = out / "work"
    work.mkdir(parents=True, exist_ok=True)
    seed = vid
    _scene_visual.first_clip = None
    is_short = vcfg["height"] > vcfg["width"]
    footer = None
    if is_short and cfg["pillars"][script["pillar"]].get("disclaimer"):
        footer = graphics.footer_overlay("Educational only. Not financial advice.", work / "footer.png", vcfg["width"], vcfg["height"])
    audio_all, srt_lines, t0, scene_files = [], [], 0.0, []
    tail = np.zeros(int(tts.SR * SCENE_TAIL), dtype=np.float32)
    chapters, credits = [], []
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
        _write_ass(ass, lines, vcfg["width"], vcfg["height"])
        in_args, filt, n_in, is_stock, gen = _scene_visual(i, scene, dur, work, seed, vcfg, credits)
        chain = "[v0]"
        if is_stock and scene.get("on_screen"):
            lbl = graphics.label_overlay(scene["on_screen"], work / f"label{i:02d}.png", vcfg["width"], vcfg["height"], accent=graphics.palette(seed)[2])
            in_args += ["-i", str(lbl)]
            filt += f";[v0][{n_in}:v]overlay=0:0[v1]"; chain = "[v1]"; n_in += 1
        if footer:
            in_args += ["-i", str(footer)]
            filt += f";{chain}[{n_in}:v]overlay=0:0[v2]"; chain = "[v2]"
        fade_out = max(0, dur - 0.12)
        filt += f";{chain}ass={ass}:fontsdir={FONTS},fade=t=in:st=0:d=0.12,fade=t=out:st={fade_out:.3f}:d=0.12,format=yuv420p[vout]"
        sf_path = work / f"scene{i:02d}.mp4"
        cmd = ["ffmpeg", "-y", "-v", "error", *in_args, "-filter_complex", filt, "-map", "[vout]",
               "-t", f"{dur:.3f}", "-r", str(vcfg["fps"]), "-c:v", "libx264", "-preset", vcfg["preset"], "-crf", str(vcfg["crf"]),
               "-pix_fmt", "yuv420p", "-an", str(sf_path)]
        if gen is None:
            run(cmd)
        else:
            proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
            for fr in gen:
                proc.stdin.write(fr.convert("RGB").tobytes())
            proc.stdin.close()
            err = proc.stderr.read().decode()
            if proc.wait() != 0:
                raise RuntimeError(f"ffmpeg failed on scene {i}: {err[-1500:]}")
        scene_files.append(sf_path)
        t0 += dur
        print(f"  scene {i + 1}/{len(script['scenes'])}: {dur:.1f}s ({'photo' if is_stock else 'animated'})")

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
    dur = probe_duration(final)
    if is_short and dur > vcfg.get("max_seconds", 59):
        raise RuntimeError(f"Short is {dur:.1f}s, over {vcfg['max_seconds']}s: shorten the script")
    frame = None
    if not is_short and _scene_visual.first_clip:  # stock frame as thumbnail background; text cards would clash with the title
        frame = work / "thumb_bg.png"
        run(["ffmpeg", "-y", "-v", "error", "-ss", "1", "-i", str(_scene_visual.first_clip), "-frames:v", "1", str(frame)])
    if not is_short:  # Shorts don't use custom thumbnails
        graphics.thumbnail(script.get("thumbnail_text") or script["title"], out / "thumbnail.jpg", bg_image=frame, seed=seed)
    if not is_short and len(chapters) >= 3 and chapters[0]["time"] == "0:00":
        save_json(out / "chapters.json", chapters)
    save_json(out / "credits.json", credits)
    shutil.copy(script_path, out / "script.json")
    print(f"done: {final} ({dur:.1f} s)")
    return out
