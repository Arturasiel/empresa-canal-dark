"""Prancha de teste de arte: stills + métricas do detalhe.py por plano + o padrão aprovado à direita.
Uso: python prancha_arte.py saida.jpg medida.json titulo still1.jpg still2.jpg ... [--padrao arte_vs_ref.jpg]"""
import sys, json, cv2, numpy as np
a = sys.argv[1:]; pad = None
if "--padrao" in a: i = a.index("--padrao"); pad = a[i + 1]; a = a[:i] + a[i + 2:]
out, js, title, stills = a[0], a[1], a[2], a[3:]
m = json.load(open(js, encoding="utf-8"))["shots"]; keys = [k for k in m if k != "total"]
W, H = 360, 640; cells = []
for k, f in zip(keys, stills):
    im = cv2.resize(cv2.imread(f), (W, H), interpolation=cv2.INTER_AREA)
    r = m[k]; bar = np.full((70, W, 3), 24, np.uint8)
    ok = lambda v, lo: (90, 200, 90) if v >= lo else (60, 80, 230)
    cv2.putText(bar, k.split()[0], (8, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 1)
    cv2.putText(bar, f"edge {r['edge']:.1f}", (60, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.55, ok(r['edge'], 3.0), 1)
    cv2.putText(bar, f"cent {r['cent']:.2f}", (190, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.55, ok(r['cent'], 4.5), 1)
    cv2.putText(bar, f"ink {r['ink']:.2f}  reg {r['reg']:.0f}  tex {r['tex']:.2f}", (8, 54), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (210, 210, 210), 1)
    cells.append(np.vstack([im, bar]))
row = np.hstack(cells)
if pad:
    p = cv2.imread(pad); s = row.shape[0] / p.shape[0]; p = cv2.resize(p, (int(p.shape[1] * s), row.shape[0]), interpolation=cv2.INTER_AREA)
    cv2.rectangle(p, (0, 0), (p.shape[1] - 1, 28), (24, 24, 24), -1); cv2.putText(p, "PADRAO aprovado (arte_vs_ref)", (8, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1)
    row = np.hstack([row, np.full((row.shape[0], 8, 3), 0, np.uint8), p])
head = np.full((44, row.shape[1], 3), 16, np.uint8)
cv2.putText(head, title, (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
cv2.imwrite(out, np.vstack([head, row]), [cv2.IMWRITE_JPEG_QUALITY, 88]); print(out)
