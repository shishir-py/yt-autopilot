"""Sound effects and a quiet music bed, synthesised here so there is nothing to license."""
import zlib
import numpy as np

SR = 48000


def _t(d):
    return np.arange(int(SR * d)) / SR


def _noise(n, lo, hi, seed):
    """Band-limited noise."""
    f = np.fft.rfft(np.random.default_rng(seed).standard_normal(n))
    hz = np.fft.rfftfreq(n, 1 / SR)
    f[(hz < lo) | (hz > hi)] = 0
    x = np.fft.irfft(f, n)
    return x / (np.abs(x).max() + 1e-9)


def effect(kind):
    if kind == "whoosh":
        t = _t(0.42); u = t / 0.42
        low, high = _noise(len(t), 200, 1200, 1), _noise(len(t), 1200, 6000, 2)
        return (low * (1 - u) + high * u) * np.sin(np.pi * u) ** 2 * 0.5
    if kind == "boom":
        t = _t(0.7)
        return np.sin(2 * np.pi * (45 * t + 6 * (1 - np.exp(-t * 18)))) * np.exp(-t * 6) * 0.9 + _noise(len(t), 80, 2500, 3) * np.exp(-t * 40) * 0.25
    if kind == "pop":
        t = _t(0.12)
        return np.sin(2 * np.pi * (420 * t + 1800 * t ** 2)) * np.exp(-t * 32) * 0.6
    if kind == "tick":
        t = _t(0.05)
        return _noise(len(t), 2500, 9000, 4) * np.exp(-t * 120) * 0.5
    if kind == "count":  # rattling counter, one second
        out = np.zeros(int(SR * 1.05)); tk = effect("tick")
        for s in np.linspace(0, 1, 16) ** 1.4:
            a = int(s * SR); out[a:a + len(tk)] += tk * 0.7
        return out
    if kind == "ding":
        t = _t(1.0)
        return sum(np.sin(2 * np.pi * f * t) * a for f, a in ((1047, .5), (1568, .3), (2093, .2))) * np.exp(-t * 5) * 0.45
    if kind == "riser":
        t = _t(1.2); u = t / 1.2
        return (_noise(len(t), 500, 5000, 5) * 0.4 + np.sin(2 * np.pi * (200 * t + 250 * t ** 2)) * 0.25) * u ** 2.2 * 0.7
    if kind == "zap":
        t = _t(0.35)
        return np.sign(np.sin(2 * np.pi * 95 * t)) * _noise(len(t), 800, 7000, 6) * np.exp(-t * 9) * 0.45
    if kind == "down":  # something loses power
        t = _t(0.8)
        return np.sin(2 * np.pi * (420 * t - 210 * t ** 2)) * np.exp(-t * 3) * 0.4
    if kind == "splash":
        t = _t(0.7)
        return _noise(len(t), 400, 5000, 7) * np.exp(-t * 6) * np.minimum(1, t * 40) * 0.5
    raise ValueError(f"unknown sound {kind!r}; use whoosh, boom, pop, tick, count, ding, riser, zap, down or splash")


PROGRESSIONS = [[(0, 3, 7), (-4, 0, 3), (-9, -5, 0), (-2, 2, 5)], [(0, 3, 7), (5, 8, 12), (-4, 0, 3), (-2, 2, 5)], [(0, 4, 7), (-3, 0, 4), (5, 9, 12), (-5, -1, 2)]]


def music(dur, seed):
    """Soft pulsing bed. Key, tempo and chords depend on the video id."""
    r = np.random.default_rng(zlib.crc32(seed.encode()))
    beat = 60 / r.integers(96, 112); root = 110 * 2 ** (r.integers(-3, 4) / 12); prog = PROGRESSIONS[r.integers(len(PROGRESSIONS))]
    n = int(SR * dur); out = np.zeros(n + SR * 4)

    def put(at, w):
        a = int(at * SR)
        if a < n:
            out[a:a + len(w)] += w[: len(out) - a]

    hat = _noise(int(SR * .05), 6000, 12000, 8) * np.exp(-_t(.05) * 90)
    kt = _t(.28); kick = np.sin(2 * np.pi * (48 * kt + 4 * (1 - np.exp(-kt * 30)))) * np.exp(-kt * 13)
    pattern = r.permutation([0, 1, 2, 1, 0, 2, 1, 2])
    for b in range(int(dur / beat) + 1):
        chord = prog[(b // 4) % 4]
        if b % 4 == 0:
            t = _t(beat * 4.3); env = np.minimum(1, t / .5) * np.minimum(1, (t[-1] - t) / .5)
            for s in chord:
                f = root * 2 ** (s / 12)
                put(b * beat, (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.003 * t)) * env * .10)
        if b >= 2:
            put(b * beat, kick * .5)
        for h in range(2):
            t = _t(.3); f = root * 4 * 2 ** (chord[pattern[(b * 2 + h) % 8]] / 12)
            put((b + h / 2) * beat, np.sin(2 * np.pi * f * t + .8 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 14) * .16)
        put((b + .5) * beat, hat * .12)
    out = out[:n] * np.minimum(1, (dur - np.arange(n) / SR) / .6)
    return out / (np.abs(out).max() + 1e-9)


def mix(voice, voice_sr, sfx, seed):
    """Narration + effects + music that ducks under the voice. Returns float32 at 48 kHz."""
    n = int(len(voice) / voice_sr * SR)
    v = np.interp(np.arange(n) / SR, np.arange(len(voice)) / voice_sr, voice)
    v = v / (np.abs(v).max() + 1e-9) * .85
    win = int(SR * .15)
    level = np.convolve(np.abs(v), np.ones(win) / win, "same")
    out = v + music(n / SR, seed) * (.16 - .09 * np.clip(level / .08, 0, 1))
    for e in sfx:
        w = effect(e["kind"]) * .38
        a = max(0, int(e["t"] * SR)); w = w[: max(0, n - a)]
        out[a:a + len(w)] += w
    return (out / max(1, np.abs(out).max() / .97)).astype(np.float32)
