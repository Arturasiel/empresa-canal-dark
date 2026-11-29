# usage: python3 align_edit_to_raw.py raw.mp4 edit.mp4
# Finds where each 0.5 s of the EDITED video's audio comes from in the RAW take (spectral-shape matching).
# Jumps in the offset = cuts. Used on the Ultimate Editors before/after: 76.3 s raw -> 49.7 s edit (-35%),
# 2 retakes removed, 4 ~2 s cuts, every 0.1–0.3 s pause tightened, order kept linear.
import numpy as np, subprocess, sys
def pcm(f):
    return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","8000","-f","f32le","-"]), np.float32)
def spec(x, hop=160, n=512):
    fr = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n)
    S = np.abs(np.fft.rfft(fr, axis=1))[:, 4:200]
    e = np.unique(np.geomspace(1, S.shape[1], 25).astype(int))
    B = np.stack([S[:, a:b].sum(1) for a, b in zip(e[:-1], e[1:])], 1)
    L = np.log(B + 1e-4); L -= L.mean(1, keepdims=True); return L / np.linalg.norm(L, axis=1, keepdims=True)
R, E = spec(pcm(sys.argv[1])), spec(pcm(sys.argv[2])); W = 50
prev = None
for s in range(0, len(E) - W, 25):
    q = E[s:s+W]; sims = np.array([(R[k:k+W] * q).sum(1).mean() for k in range(len(R) - W)])
    k = int(sims.argmax()); off = k/50 - s/50
    mark = "  <-- CUT" if prev is not None and abs(off - prev) > 0.15 else ""
    print(f"edit {s/50:6.2f}s <- raw {k/50:6.2f}s  offset {off:6.2f}  sim {sims[k]:.2f}{mark}"); prev = off
