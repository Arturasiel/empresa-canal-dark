"""Trilha final: voz + musica por ato (ACE-Step do canal, ducking) + ambiente + SFX presos nos planos. Saida: mix.wav"""
import json, re, subprocess, wave
import numpy as np
SR = 48000; R = '<PASTA_DO_PROJETO>/'
S = json.load(open('starts.json', encoding='utf-8')); END = S[-1][1] + S[-1][2] + 9; N = int(END * SR)
def load(p, ch=2): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, ch)
voz = load('voz/narracao.wav', 1)[:, 0]; voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]; voz = voz / (np.sqrt(np.mean(voz[np.abs(voz) > 0.02] ** 2)) / 0.12)
rng = np.random.default_rng(7)
def at(a, k=0): return [s for n, s, d in S if n.startswith(a)][k]
bus = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32)
def put(b, x, t, g=1.0):
    if x.ndim == 1: x = np.stack([x, x], 1)
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: b[i:i + n] += x[:n] * g
def fade(x, a, b):
    x = x.copy(); a, b = int(a * SR), int(b * SR); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; return x
# musica: (faixa, ate onde)
M = R + 'assets/music/ese/'
T = [('001-primeiro-tubarao/a1/sombria-parte1', at('Dia seis')), ('004-primeiros-numeros/b/reflexiva-final', at('Dia doze')), ('002-primeiro-rosto/a1/sombria-parte1', at('Ele não está')),
     ('005-primeiro-enterro/a1/sombria-parte1', at('Dia dezesseis')), ('003-primeira-roupa/a1/sombria-parte1', at('E apaga')), ('001-primeiro-tubarao/a2/sombria-parte2', at('Dia vinte e seis')),
     ('005-primeiro-enterro/b/reflexiva-final', at('Dia trinta')), ('002-primeiro-rosto/a2/sombria-parte2', at('A maca vira')), ('003-primeira-roupa/b/reflexiva-final', at('Vai acontecer')), ('001-primeiro-tubarao/b/reflexiva-final', None)]
t0 = 0.0
for f, t1 in T:
    if t1 is None: t0, t1 = END - 9.2, END - 1.2
    x = load(M + f + '.wav'); x = x / (np.sqrt(np.mean(x ** 2)) / 0.06); need = int((t1 - t0 + 1.2) * SR)
    while len(x) < need:  # emenda com crossfade de 3 s
        c = 3 * SR; k = np.linspace(0, 1, c)[:, None]; x = np.concatenate([x[:-c], x[-c:] * (1 - k) + x[:c] * k, x[c:]])
    put(bus, fade(x[:need], 1.2, 1.2), t0); t0 = t1
# ducking pela voz
env = np.convolve(np.abs(voz[::480]), np.ones(40) / 40, 'same'); g = 1 - 0.42 * np.clip(env / 0.05, 0, 1); g = np.interp(np.arange(N), np.arange(len(g)) * 480, g).astype(np.float32)
bus *= g[:, None]
# ambiente
src = open(R + 'estudio-3d/src/videos/marfoi/shots.tsx', encoding='utf-8').read()
body = {m.group(1): m.group(2) for m in re.finditer(r'^  \["([^"]+)", \(t?[^\n]*?\) => (.*)$', src, re.M)}
sea = load(R + 'assets/sfx/mar-ambiente.wav'); sea = sea / (np.abs(sea).max() + 1e-6)
def noise(n, cut):
    w = rng.standard_normal(n); F = np.fft.rfft(w); fr = np.fft.rfftfreq(n, 1 / SR); F *= np.exp(-(fr / cut) ** 1.2) * (fr > 40); y = np.fft.irfft(F, n); return (y / np.abs(y).max()).astype(np.float32)
wind = noise(20 * SR, 420) * (0.6 + 0.4 * np.sin(np.arange(20 * SR) / SR * 0.9)).astype(np.float32)
roar = noise(8 * SR, 900)
for n, s, d in S:
    b = body.get(n, ''); L = int((d + 0.3) * SR)
    def loop(x): return np.resize(x, (L, 2)) if x.ndim == 2 else np.stack([np.resize(x, L)] * 2, 1)
    if '<WaterRush' in b: put(fx, fade(loop(roar), 0.1, 0.25), s, 0.16)
    elif '<Water ' in b or '<Sea ' in b: put(fx, fade(loop(sea), 0.12, 0.3), s, 0.10)
    elif '<Bed' in b or '<Beach' in b: put(fx, fade(loop(wind), 0.12, 0.3), s, 0.05 if 'fog' not in b else 0.08)
    if 'wall=' in b: put(fx, fade(loop(noise(4 * SR, 120)), 0.2, 0.3), s, 0.10)
put(fx, fade(np.resize(sea, (9 * SR, 2)), 0.5, 2), END - 9, 0.12)
# sfx
def tone(f, d, dec, g=0.3, up=0.0): m = np.arange(int(d * SR)) / SR; return (g * np.sin(2 * np.pi * f * m * (1 + up * m)) * np.exp(-dec * m)).astype(np.float32)
def sfx(n): x = load(R + 'assets/sfx/' + n + '.wav'); return x / (np.abs(x).max() + 1e-6)
drop, popn, wh1, wh2, heart, low2 = [sfx(x) for x in ('sub-drop', 'pop-numero', 'whoosh-1', 'whoosh-2', 'coracao', 'duas-notas-graves')]
bell = tone(1320, 0.5, 9, 0.16) + tone(1980, 0.5, 12, 0.08)
def splash(d=1.0): m = np.arange(int(d * SR)) / SR; return (noise(len(m), 3000) * np.exp(-5 * m)).astype(np.float32)
def knock(f=120): m = np.arange(int(0.25 * SR)) / SR; return (np.sin(2 * np.pi * f * m * (1 - 0.8 * m)) * np.exp(-22 * m) * 0.8).astype(np.float32)
for k, (n, s, d) in enumerate(S):
    b = body.get(n, '')
    if n.startswith('Dia '): put(fx, drop, s, 0.34); put(fx, knock(70), s, 0.5)
    elif n.startswith('Regra '): put(fx, wh1, s - 0.05, 0.22); put(fx, popn, s + 0.25, 0.3)
    elif '<Section' in b or '<Panel' in b: put(fx, wh2, s - 0.05, 0.14)
    elif '<Note' in b: put(fx, noise(int(0.35 * SR), 5000) * np.hanning(int(0.35 * SR)).astype(np.float32), s, 0.12)
    elif k % 4 == 0: put(fx, wh1, s - 0.05, 0.07)
    if '<Word' in b or 'pop(t' in b: put(fx, popn, s + 0.4, 0.16)
    if '<Big' in b: put(fx, knock(60), s, 0.7)
    if 'blinks(' in b:
        for j in range(3): put(fx, bell, s + 0.25 + j * min(0.5, d / 5), 0.5)
    if '<Drop' in b or n in ('E pula', 'E entra na'): put(fx, splash(), s + (0.65 if n == 'E pula' else 0.1), 0.22)
    if 'pose="run"' in b or 'pose="walk"' in b or '<Litter' in b:
        st = 0.26 if 'run' in b else 0.45
        for j in range(int(d / st)): put(fx, noise(int(0.12 * SR), 900) * np.exp(-np.arange(int(0.12 * SR)) / SR * 30).astype(np.float32), s + j * st, 0.09)
for a in ('Seu irmão atolou', 'Trinta passos', 'Você puxa', 'É lama molhada'): put(fx, noise(int(0.6 * SR), 500) * np.hanning(int(0.6 * SR)).astype(np.float32), at(a) + 1.0, 0.3)
put(fx, low2, at('Ele está mandando'), 0.4); put(fx, low2, at('O horizonte está') + 0.8, 0.5); put(fx, low2, at('O mar não'), 0.4); put(fx, low2, at('Só que desta'), 0.4); put(fx, low2, at('Uma. Duas'), 0.35)
for a, n in (('Você corria pra', 6), ('Ninguém responde', 2), ('A corda estica', 3), ('Faltam', 0)):
    for j in range(n): put(fx, heart[:int(0.9 * SR)], at(a) + j * 0.95, 0.4)
m = np.arange(int(6 * SR)) / SR; rum = (noise(len(m), 70) * np.hanning(len(m))).astype(np.float32); put(fx, rum, at('E tem um'), 0.55)
put(fx, knock(45), at('E apaga'), 0.9); u = S[-2]
for t in (u[1], u[1] + u[2] * 0.36, u[1] + u[2] * 0.7): put(fx, bell, t, 0.9)
put(fx, bell * 1.5, S[-1][1], 1.0); put(fx, drop, S[-1][1] + 0.3, 0.6)
out = voz[:, None] + bus * 0.85 + fx; out[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))[:, None]; out = np.tanh(out * 1.1) * 0.9
w = wave.open('mix.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32000).astype('<i2').tobytes()); w.close()
r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('voz', r(voz), 'musica', r(bus * 0.85), 'fx', r(fx), 'planos com corpo', sum(n in body for n, _, _ in S), 'de', len(S))
