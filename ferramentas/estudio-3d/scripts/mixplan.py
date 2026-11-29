# Gera longos/<v>/mix.json a partir de cues por palavra.
# Uso: python estudio-3d/scripts/mixplan.py <v> <video_mudo> <saida.mp4> <musA> <musB> <palavra_virada> "<cue>;<cue>..."
# cue = palavra[#n][+-seg]|som|ganho[|dur]   som = nome sintetizado (whoosh, pop, swish, shimmer, hit, tick, wind) ou caminho .wav
import json, sys
v, video, out, mA, mB, vir, cues = sys.argv[1:8]
W = json.load(open(f'estudio-3d/src/videos/{v}/words.json', encoding='utf8'))['palavras']
n = lambda w: w.lower().strip('.,:;!?')
def t(w):
    off = 0.0
    for sg in ('+', '-'):
        if sg in w[1:]: i = w.index(sg, 1); off = float(w[i:]); w = w[:i]; break
    k = 0
    if '#' in w: w, k = w.split('#'); k = int(k)
    c = -1
    for x in W:
        if n(x['w']) == w:
            c += 1
            if c == k: return max(0.0, round(x['s'] + off, 3))
    raise SystemExit('palavra ' + w)
dur = round(W[-1]['e'] + 0.45, 2); mid = round(t(vir) - 0.3, 2)
sfx = []
for c in cues.split(';'):
    c = c.strip()
    if not c: continue
    p = c.split('|'); at = 0.0 if p[0] == '0' else t(p[0]); e = {'at': at, 'gain': float(p[2])}
    if p[1].endswith('.wav'): e['file'] = p[1]
    else: e['name'] = p[1]
    if len(p) > 3: e['dur'] = float(p[3])
    sfx.append(e)
json.dump({'video': video, 'out': out, 'dur': dur, 'voice': {'file': f'<PASTA_DO_PROJETO>/longos/{v}/narracao.mp3', 'start': 0},
  'music': [{'file': mA, 'at': 0, 'dur': mid + 0.5, 'gain': -20, 'fadein': 0.2, 'fadeout': 0.8}, {'file': mB, 'at': mid, 'dur': round(dur - mid, 2), 'gain': -20, 'fadein': 0.6, 'fadeout': 0.6}], 'sfx': sfx},
  open(f'longos/{v}/mix.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(v, dur, mid, len(sfx))
