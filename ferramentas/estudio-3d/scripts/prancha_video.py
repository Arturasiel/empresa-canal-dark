"""Prancha de um vídeo pronto: o quadro do meio de cada plano, numa grade.
Uso: python prancha_video.py video.mp4 saida.jpg "0,200,304,..." [cols] [titulo]"""
import sys, cv2, numpy as np
vid, out, lim = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(",")]
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 5
title = sys.argv[5] if len(sys.argv) > 5 else vid
cap = cv2.VideoCapture(vid); cells = []
for i in range(len(lim) - 1):
    f = (lim[i] + lim[i + 1]) // 2
    cap.set(cv2.CAP_PROP_POS_FRAMES, f); ok, im = cap.read()
    if not ok: continue
    im = cv2.resize(im, (270, 480), interpolation=cv2.INTER_AREA)
    cv2.rectangle(im, (0, 0), (120, 24), (0, 0, 0), -1); cv2.putText(im, f"P{i+1} q{f}", (4, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1)
    cells.append(im)
while len(cells) % cols: cells.append(np.zeros_like(cells[0]))
grid = np.vstack([np.hstack(cells[i:i + cols]) for i in range(0, len(cells), cols)])
head = np.full((40, grid.shape[1], 3), 16, np.uint8); cv2.putText(head, title, (10, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.75, (255, 255, 255), 2)
cv2.imwrite(out, np.vstack([head, grid]), [cv2.IMWRITE_JPEG_QUALITY, 86]); print(out)
