"""Trechos com voz de cada clipe, pela energia do áudio (não pelo whisper, que erra o fim das palavras)."""
import subprocess, numpy as np

_C = {}


def trechos(path, junta=0.22, minimo=0.08):
    """[(ini, fim), ...] em segundos. Buracos menores que `junta` contam como fala contínua."""
    if path in _C:
        return _C[path]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-af', 'highpass=f=180',
                          '-f', 's16le', '-'], capture_output=True).stdout
    y = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    n = len(y) // 160
    rms = np.sqrt((y[:n * 160].reshape(n, 160) ** 2).mean(1))
    rms = np.convolve(rms, np.ones(4) / 4, 'same')
    thr = max(0.07 * float(np.percentile(rms, 95)), 2.5 * float(np.percentile(rms, 8)))
    on = rms > thr
    out, i = [], 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]:
                j += 1
            out.append([i / 100, j / 100]); i = j
        else:
            i += 1
    m = []
    for a, b in out:
        if m and a - m[-1][1] < junta:
            m[-1][1] = b
        else:
            m.append([a, b])
    _C[path] = [(a, b) for a, b in m if b - a >= minimo]
    return _C[path]


if __name__ == '__main__':
    import glob
    for f in sorted(glob.glob('clipes/Video_*.mp4')):
        print(f[-12:-4], ' '.join(f'{a:.2f}-{b:.2f}' for a, b in trechos(f)))
