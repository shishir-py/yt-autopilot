"""Kokoro (open-weight, Apache-2.0) text-to-speech running locally on CPU. No API, no cost."""
import numpy as np
from .common import ROOT, split_sentences, config

_k = None
SR = 24000


def _engine():
    global _k
    if _k is None:
        from kokoro_onnx import Kokoro
        _k = Kokoro(str(ROOT / "models" / "kokoro.onnx"), str(ROOT / "models" / "voices.bin"))
    return _k


def synth_scene(text, sentence_gap=0.18):
    """Return (audio float32 array, [(start, end, sentence), ...]) for one scene."""
    v = config()["voice"]
    k = _engine()
    chunks, cues, t = [], [], 0.0
    gap = np.zeros(int(SR * sentence_gap), dtype=np.float32)
    for s in split_sentences(text):
        audio, sr = k.create(s, voice=v["name"], speed=v.get("speed", 1.0), lang=v.get("lang", "en-us"))
        assert sr == SR
        audio = audio.astype(np.float32)
        d = len(audio) / SR
        cues.append((t, t + d, s))
        chunks += [audio, gap]
        t += d + sentence_gap
    return np.concatenate(chunks) if chunks else np.zeros(SR, dtype=np.float32), cues
