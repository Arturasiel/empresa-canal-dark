"""Confere uma parte da narração contra o texto: python confere_voz.py N  (usa partes.json e voz/parteN.mp3)"""
import sys, json, re, subprocess, difflib
import numpy as np
from faster_whisper import WhisperModel
n = int(sys.argv[1]); t = json.load(open('partes.json', encoding='utf-8'))[n - 1]
p = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f'voz/parte{n}.mp3', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
y = np.frombuffer(p, np.float32)
m = WhisperModel('small.en', device='cpu', compute_type='int8')
segs, _ = m.transcribe(y, word_timestamps=True)
W = [w for s in segs for w in s.words]
json.dump([{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for w in W], open(f'voz/words{n}.json', 'w', encoding='utf-8'))
norm = lambda x: re.sub(r'[^a-z0-9]', '', x.lower())
a = [norm(x) for x in re.findall(r"[A-Za-z0-9'’]+", t)]; b = [norm(w.word) for w in W if norm(w.word)]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
print('dur', round(len(y) / 16000, 1), 'palavras', len(a), len(b), 'wpm', round(len(a) / (len(y) / 16000) * 60), 'match', round(sm.ratio() * 100, 1))
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag != 'equal': print(tag, a[i1:i2], '->', b[j1:j2])
gaps = [(round(W[i + 1].start - W[i].end, 2), W[i].word, round(W[i].end, 1)) for i in range(len(W) - 1) if W[i + 1].start - W[i].end > 1.0]
print('pausas>1s', gaps[:12])
