"""Junta as 4 partes (0,55 s entre elas), acelera 1,06x, transcreve e confere com partes.json. Gera words.json."""
import json, re, subprocess, difflib
import numpy as np
from faster_whisper import WhisperModel
SPEED, GAP = 1.06, 0.55
nums = {'1': 'um', '3': 'três', '4': 'quatro', '6': 'seis', '8': 'oito', '12': 'doze', '15': 'quinze', '16': 'dezesseis', '19': 'dezenove', '24': 'vinte e quatro', '25': 'vinte e cinco', '26': 'vinte e seis', '29': 'vinte e nove', '30': 'trinta', '22': 'vinte e dois', '68': 'sessenta e oito'}
fmt = lambda t: re.sub(r'\d+', lambda m: nums.get(m.group(), m.group()), t)
f = ''.join(f'[{i}:a]aresample=48000,aformat=channel_layouts=mono,silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur={GAP}[a{i}];' for i in range(4))
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + sum([['-i', f'voz/parte{i}.mp3'] for i in range(1, 5)], []) + ['-filter_complex', f + '[a0][a1][a2][a3]concat=n=4:v=0:a=1,silenceremove=stop_periods=-1:stop_duration=0.75:stop_threshold=-45dB:stop_silence=0.6,atempo=%s[o]' % SPEED, '-map', '[o]', 'voz/narracao.wav'], check=True)
y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', 'voz/narracao.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
segs, _ = WhisperModel('small', device='cpu', compute_type='int8').transcribe(y, language='pt', word_timestamps=True, condition_on_previous_text=False)
W = [w for s in segs for w in s.words]
ref = re.findall(r"[\wÀ-ÿ]+(?:-[\wÀ-ÿ]+)*", fmt('\n'.join(json.load(open('partes.json', encoding='utf-8')))))
n = lambda x: re.sub(r'[^a-z0-9à-ÿ]', '', x.lower())
hyp = [(fmt(x), w.start, w.end) for w in W for x in [w.word] ]
H = []
for t, s, e in hyp:
    ps = [p for p in re.findall(r"[\wÀ-ÿ]+(?:-[\wÀ-ÿ]+)*", t)]
    for k, p in enumerate(ps): H.append((p, s + (e - s) * k / len(ps), s + (e - s) * (k + 1) / len(ps)))
sm = difflib.SequenceMatcher(None, [n(r) for r in ref], [n(h[0]) for h in H], autojunk=False)
T = [None] * len(ref)
for tag, a, b, c, d in sm.get_opcodes():
    if tag == 'equal' or (tag == 'replace' and b - a == d - c):
        for k in range(b - a): T[a + k] = (H[c + k][1], H[c + k][2])
    if tag != 'equal': print(tag, ref[a:b], '->', [h[0] for h in H[c:d]], round(H[min(c, len(H) - 1)][1], 1))
i = 0
while i < len(T):  # interpola o que faltou
    if T[i]: i += 1; continue
    j = i
    while j < len(T) and not T[j]: j += 1
    s = T[i - 1][1] if i else 0.0; e = T[j][0] if j < len(T) else len(y) / 16000
    for k in range(i, j): T[k] = (s + (e - s) * (k - i) / (j - i), s + (e - s) * (k - i + 1) / (j - i))
    i = j
json.dump([{'w': r, 's': round(t[0], 3), 'e': round(t[1], 3)} for r, t in zip(ref, T)], open('words.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('dur', round(len(y) / 16000, 1), 'palavras', len(ref), 'match', round(sm.ratio() * 100, 1))
