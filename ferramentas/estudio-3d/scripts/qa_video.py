"""QA de corpo/objetos: extrai 1 quadro a cada N (e nas trocas de plano), monta pranchas 6x6 e detecta quadros
em branco/pretos/congelados. Também confere a legenda (words.json) contra o roteiro e a família "morte".
Uso: python qa_video.py video.mp4 words.json roteiro.txt pasta_saida [passo=10] [limites_de_plano]"""
import sys, os, json, re, cv2, numpy as np
vid, wj, rot, out = sys.argv[1:5]
step = int(sys.argv[5]) if len(sys.argv) > 5 else 10
lim = [int(x) for x in sys.argv[6].split(",")] if len(sys.argv) > 6 else []
os.makedirs(out, exist_ok=True)
cap = cv2.VideoCapture(vid); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
want = sorted(set(list(range(0, n, step)) + [x for l in lim for x in (l - 1, l + 3) if 0 <= x < n]))
cells, bad, prev = [], [], None
for f in range(n):
    ok, im = cap.read()
    if not ok: bad.append((f, "não lê")); break
    sm = cv2.resize(im, (90, 160))
    m, sd = sm.mean(), sm.std()
    if sd < 4: bad.append((f, f"quadro chapado (média {m:.0f})"))
    if prev is not None and f not in lim and np.abs(sm.astype(int) - prev).mean() > 60: bad.append((f, "salto brusco de imagem"))
    prev = sm.astype(int)
    if f in want:
        c = cv2.resize(im, (180, 320), interpolation=cv2.INTER_AREA)
        cv2.rectangle(c, (0, 0), (64, 20), (0, 0, 0), -1); cv2.putText(c, str(f), (3, 15), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
        cells.append(c)
boards = []
for b in range(0, len(cells), 36):
    cs = cells[b:b + 36]
    while len(cs) % 6: cs.append(np.zeros_like(cells[0]))
    g = np.vstack([np.hstack(cs[i:i + 6]) for i in range(0, len(cs), 6)])
    p = os.path.join(out, f"qa_{b // 36 + 1:02d}.jpg"); cv2.imwrite(p, g, [cv2.IMWRITE_JPEG_QUALITY, 82]); boards.append(p)
# legenda: tokens do words.json == tokens do roteiro; família "morte"
W = [w["w"] for w in json.load(open(wj, encoding="utf-8"))["palavras"]]
R = open(rot, encoding="utf-8").read().split()
leg = "OK" if W == R else f"DIFERE ({sum(a != b for a, b in zip(W, R))} tokens)"
morte = [w for w in W if re.search(r"\bmort|\bmorr", w.lower())]
print(json.dumps({"quadros": n, "amostrados": len(cells), "pranchas": boards, "problemas_auto": bad[:20], "n_problemas": len(bad), "legenda_vs_roteiro": leg, "familia_morte": morte}, ensure_ascii=False, indent=1))
