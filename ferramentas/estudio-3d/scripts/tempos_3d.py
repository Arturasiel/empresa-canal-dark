"""Tempos de palavra da narração (faster-whisper, CPU, wav->numpy) alinhados ao roteiro.
Uso: python tempos_3d.py narracao.mp3 roteiro.txt words.json
Cada token do roteiro (com a grafia do roteiro: "132", "500") recebe s/e; números falados por extenso viram 1 token."""
import sys, json, re, subprocess, difflib, unicodedata
import numpy as np
from faster_whisper import WhisperModel
mp3, rot, out = sys.argv[1:4]
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
m = WhisperModel('small', device='cpu', compute_type='int8')
texto = open(rot, encoding='utf-8').read()
segs, _ = m.transcribe(audio, language='pt', word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
W = [{'w': w.word.strip(), 's': w.start, 'e': w.end} for s in segs for w in s.words]
NUM = {'132': 'cento e trinta e dois', '500': 'quinhentos', '1757': 'mil setecentos e cinquenta e sete', '96': 'noventa e seis'}
norm = lambda t: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode())
toks = texto.split()
# expande números do roteiro nas palavras faladas, guardando o índice do token
exp, own = [], []
for i, t in enumerate(toks):
    k = norm(t)
    for p in (NUM[k].split() if k in NUM else [t]): exp.append(norm(p)); own.append(i)
hw = [norm(x['w']) for x in W]
sm = difflib.SequenceMatcher(None, exp, hw, autojunk=False)
st = [None] * len(exp); en = [None] * len(exp)
for a, b, n in sm.get_matching_blocks():
    for j in range(n): st[a + j] = W[b + j]['s']; en[a + j] = W[b + j]['e']
for tag, a1, a2, b1, b2 in sm.get_opcodes():  # trechos trocados: distribui o tempo do trecho falado
    if tag == 'replace' and b2 > b1:
        s0, e0 = W[b1]['s'], W[b2 - 1]['e']
        for j in range(a1, a2): st[j] = s0 + (e0 - s0) * (j - a1) / (a2 - a1); en[j] = s0 + (e0 - s0) * (j - a1 + 1) / (a2 - a1)
ok = sum(x is not None for x in st)
# interpola o que faltou
for j in range(len(exp)):
    if st[j] is None:
        pv = next((en[k] for k in range(j - 1, -1, -1) if en[k] is not None), 0.0)
        nx = next((st[k] for k in range(j + 1, len(exp)) if st[k] is not None), pv + 0.3)
        st[j] = pv; en[j] = max(pv + 0.05, min(nx, pv + 0.3))
res = []
for i, t in enumerate(toks):
    js = [j for j in range(len(exp)) if own[j] == i]
    res.append({'w': t, 's': round(min(st[j] for j in js), 3), 'e': round(max(en[j] for j in js), 3)})
json.dump({'texto': texto, 'palavras': res, 'whisper': ' '.join(x['w'] for x in W)}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(out, 'tokens', len(toks), 'casou', f'{100 * ok / len(exp):.0f}%', 'fim', res[-1]['e'])
