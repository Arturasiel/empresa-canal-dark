# Junta stills numa grade com o número do quadro. Uso: python grid.py out.jpg cols a.jpg b.jpg ...
import sys, cv2, numpy as np, re, os
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [cv2.imread(f) for f in files]
h, w = ims[0].shape[:2]
tw = 270; th = int(h * tw / w)
cells = []
for f, im in zip(files, ims):
    im = cv2.resize(im, (tw, th), interpolation=cv2.INTER_AREA)
    m = re.findall(r"(\d+)\.jpg$", f); lab = m[0] if m else os.path.basename(f)
    cv2.rectangle(im, (0, 0), (70, 22), (0, 0, 0), -1); cv2.putText(im, lab, (3, 17), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1)
    cells.append(im)
while len(cells) % cols: cells.append(np.zeros_like(cells[0]))
rows = [np.hstack(cells[i:i + cols]) for i in range(0, len(cells), cols)]
cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 85]); print(out)
