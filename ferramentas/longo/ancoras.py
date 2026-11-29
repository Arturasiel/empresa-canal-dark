"""Confere as ancoras de shots.tsx contra words.json, em ordem. Grava starts.json e lista planos > 8 s."""
import re, json
W = json.load(open('words.json', encoding='utf-8'))
n = lambda x: re.sub(r'[^a-z0-9à-ÿ-]', '', x.lower())
A = re.findall(r'^  \["([^"]+)", \(', open('<PASTA_DO_PROJETO>/estudio-3d/src/videos/marfoi/shots.tsx', encoding='utf-8').read(), re.M)
p = 0; S = []
for a in A:
    q = [n(x) for x in a.split()]
    i = next((i for i in range(p, len(W) - len(q) + 1) if all(n(W[i + k]['w']) == x for k, x in enumerate(q))), None)
    if i is None: print('FALTA', a, '| depois de', ' '.join(w['w'] for w in W[p - 1:p + 8])); continue
    S.append((a, W[i]['s'])); p = i + 1
end = W[-1]['e'] + 2.2
D = [(b[1] if b else end) - a[1] for a, b in zip(S, S[1:] + [None])]
print(len(S), 'planos; media', round(sum(D) / len(D), 2), 'fim', round(end, 1))
for (a, s), d in zip(S, D):
    if d > 8 or d < 0.7: print(round(d, 1), round(s, 1), a)
json.dump([[a, round(s, 2), round(d, 2)] for (a, s), d in zip(S, D)], open('starts.json', 'w', encoding='utf-8'), ensure_ascii=False)
