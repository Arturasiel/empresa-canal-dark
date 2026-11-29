# Uso: python scripts/_mids.py <video> "<palavra[#n][-off]> ..." [frac]  → quadros do meio de cada plano (lista de joints por palavra)
import json, sys
W = json.load(open(f'src/videos/{sys.argv[1]}/words.json', encoding='utf8'))['palavras']
n = lambda w: w.lower().strip('.,:;!?')
WF = [round(x['s'] * 30) for x in W]
def wf(w, k=0):
    c = -1
    for i, x in enumerate(W):
        if n(x['w']) == w:
            c += 1
            if c == k: return WF[i]
    raise SystemExit('palavra ' + w)
J = []
for t in sys.argv[2].split():
    off = 0
    if '-' in t: t, o = t.split('-'); off = -int(o)
    k = 0
    if '#' in t: t, k = t.split('#'); k = int(k)
    J.append(wf(t, k) + off)
T = round((W[-1]['e'] + 0.45) * 30); B = [0] + J + [T]; fr = float(sys.argv[3]) if len(sys.argv) > 3 else 0.7
assert B == sorted(B), B
print(",".join(str(int(B[i] * (1 - fr) + B[i + 1] * fr)) for i in range(len(B) - 1)))
