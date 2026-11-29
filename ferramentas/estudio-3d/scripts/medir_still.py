# Mede stills com as mesmas fórmulas do medir.py (luma, p2, p98, sat, warm, shadow_cool). Uso: python medir_still.py a.jpg b.jpg ...
import sys, cv2, numpy as np
for p in sys.argv[1:]:
    fr = cv2.imread(p); small = cv2.resize(fr, (304, 540), interpolation=cv2.INTER_AREA)
    rgb = small[..., ::-1].astype(np.float32) / 255
    Y = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    S = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)[..., 1].astype(np.float32) / 255
    lo = Y < 0.5
    print(p.split('/')[-1], 'luma %.3f std %.3f p2 %.3f p98 %.3f sat %.3f warm %.3f sombra %.3f' % (Y.mean(), Y.std(), np.percentile(Y, 2), np.percentile(Y, 98), S.mean(), (rgb[..., 0] - rgb[..., 2]).mean(), (rgb[..., 2] - rgb[..., 0])[lo].mean()))
