"""Sintetiza os SFX de documentário que a biblioteca do _ESTUDIO não tem (originais, sem direito autoral).

uso: python scripts/sintetizar_sfx.py   -> grava em assets/sfx/*.wav (48 kHz, 16-bit, mono)
Sons: whoosh-1/2 (transição), duas-notas-graves, mar-ambiente, subaquatico-drone, coracao, pop-numero, sub-drop.
"""
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'sfx')
rng = np.random.default_rng(7)


def t(sec):
    return np.arange(int(sec * SR)) / SR


def lp(x, hz, order=4):
    return sosfilt(butter(order, hz, 'low', fs=SR, output='sos'), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)


def fade(x, fin=0.01, fout=0.05):
    n_in, n_out = int(fin * SR), int(fout * SR)
    x = x.copy()
    if n_in:
        x[:n_in] *= np.linspace(0, 1, n_in)
    if n_out:
        x[-n_out:] *= np.linspace(1, 0, n_out)
    return x


def save(name, x, peak_db=-1.0):
    x = x / (np.max(np.abs(x)) + 1e-9) * 10 ** (peak_db / 20)
    wavfile.write(os.path.join(OUT, name + '.wav'), SR, (x * 32767).astype(np.int16))
    print(name, f'{len(x) / SR:.2f}s')


def whoosh(dur, peak_at, lo, hi):
    # noise swept through a band-pass whose centre rises to the peak and falls back
    n = len(t(dur))
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    hop = 512
    env = np.exp(-((t(dur) - peak_at) ** 2) / (2 * (dur / 6) ** 2))
    for i in range(0, n - hop, hop):
        c = lo + (hi - lo) * env[i]
        out[i:i + hop] = bp(noise[max(0, i - 2048):i + hop], c * 0.6, min(c * 1.6, SR / 2 - 100))[-hop:]
    return fade(out * env, 0.02, 0.1)


def tone(freq, dur, harmonics=(1, 0.5, 0.25, 0.12)):
    x = sum(a * np.sin(2 * np.pi * freq * (k + 1) * t(dur)) for k, a in enumerate(harmonics))
    env = np.minimum(1, t(dur) / 0.04) * np.exp(-t(dur) * 1.8)
    return x * env


def main():
    os.makedirs(OUT, exist_ok=True)
    save('whoosh-1', whoosh(0.9, 0.55, 300, 3500), -3)
    save('whoosh-2', whoosh(1.2, 0.8, 200, 2200), -3)
    # two low notes a minor third apart (generic, not any film theme), bowed-bass colour
    a, b = tone(41.2, 0.9), tone(49.0, 1.4)
    gap = np.zeros(int(0.35 * SR))
    save('duas-notas-graves', lp(np.concatenate([a, gap, b]), 900), -2)
    # sea: brown noise with slow swells
    d = 20
    brown = np.cumsum(rng.standard_normal(len(t(d))))
    brown = lp(brown - lp(brown, 20, 2), 1200)
    swell = 0.55 + 0.45 * np.sin(2 * np.pi * t(d) / 6.5) ** 2
    save('mar-ambiente', fade(brown * swell, 1.0, 1.5), -6)
    # underwater: muffled low drone + slow rumble
    drone = np.sin(2 * np.pi * 55 * t(d)) * 0.5 + np.sin(2 * np.pi * 82.4 * t(d)) * 0.2
    rumble = lp(rng.standard_normal(len(t(d))), 180) * 3
    save('subaquatico-drone', fade(lp(drone + rumble, 400) * (0.7 + 0.3 * np.sin(2 * np.pi * t(d) / 9)), 1.5, 2.0), -6)
    # heartbeat: three lub-dubs
    beat = np.zeros(len(t(2.6)))
    for start in (0.0, 0.85, 1.7):
        for off, amp in ((0, 1.0), (0.18, 0.7)):
            i = int((start + off) * SR)
            k = t(0.12)
            thump = np.sin(2 * np.pi * 55 * k) * np.exp(-k * 35) * amp
            beat[i:i + len(thump)] += thump
    save('coracao', lp(beat, 300), -2)
    # soft pop for numbers appearing
    k = t(0.18)
    pop = np.sin(2 * np.pi * (900 - 2500 * k) * k) * np.exp(-k * 30)
    save('pop-numero', fade(pop, 0.002, 0.03), -4)
    # sub drop for heavy reveals
    k = t(1.6)
    f = 90 * np.exp(-k * 1.4) + 30
    drop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k * 1.6)
    save('sub-drop', fade(drop, 0.005, 0.2), -1)


if __name__ == '__main__':
    main()
