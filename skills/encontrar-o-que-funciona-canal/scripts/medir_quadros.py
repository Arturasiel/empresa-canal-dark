"""Mede TODOS os quadros: corte, movimento de câmera (zoom/pan por LK+afim), movimento local, brilho."""
import cv2, numpy as np, json, subprocess, sys
cap = cv2.VideoCapture(sys.argv[1]); n = int(cap.get(7)); fps = cap.get(5)
R = []; prev = None; pg = None; ph = None; i = 0
while True:
    ok, f = cap.read()
    if not ok: break
    s = cv2.resize(f, (480, 270), interpolation=cv2.INTER_AREA); g = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(s, cv2.COLOR_BGR2HSV)
    h = cv2.normalize(cv2.calcHist([hsv], [0, 1, 2], None, [12, 6, 6], [0, 180, 0, 256, 0, 256]), None).flatten()
    r = {'f': i, 'lum': float(g.mean()), 'sat': float(hsv[..., 1].mean())}
    if pg is not None:
        r['dif'] = float(np.abs(g.astype(int) - pg).mean()); r['hist'] = float(cv2.compareHist(h, ph, cv2.HISTCMP_CORREL))
        p = cv2.goodFeaturesToTrack(pg, 220, 0.01, 6)
        if p is not None and len(p) > 12:
            q, st, _ = cv2.calcOpticalFlowPyrLK(pg, g, p, None, winSize=(21, 21)); k = st.ravel() == 1
            if k.sum() > 10:
                M, inl = cv2.estimateAffinePartial2D(p[k], q[k], ransacReprojThreshold=1.2)
                if M is not None:
                    sc = float(np.hypot(M[0, 0], M[1, 0])); c = M @ np.array([240, 135, 1])
                    r.update(zoom=(sc - 1) * 100, dx=float(c[0] - 240) * 4, dy=float(c[1] - 135) * 4, inl=float(inl.mean()))
                    d = np.linalg.norm(q[k] - (p[k].reshape(-1, 2) @ M[:, :2].T + M[:, 2]).reshape(-1, 1, 2), axis=2).ravel(); r['loc'] = float(d.mean()) * 4
    R.append(r); pg, ph = g, h; i += 1
json.dump({'fps': fps, 'R': R}, open(sys.argv[2], 'w'))
cuts = [r['f'] for r in R if r.get('hist', 1) < .75 and r.get('dif', 0) > 12]
cuts = [c for j, c in enumerate(cuts) if j == 0 or c - cuts[j - 1] > 5]
b = [0] + cuts + [len(R)]; L = np.diff(b) / fps
print('quadros', len(R), 'fps', fps, 'cortes', len(cuts), 'plano medio', round(L.mean(), 2), 'mediana', round(float(np.median(L)), 2), 'min/max', round(L.min(), 2), round(L.max(), 2))
print('cortes(s)', [round(c / fps, 1) for c in cuts])
V = [r for r in R if 'zoom' in r and r.get('hist', 1) > .9]
z = np.array([r['zoom'] for r in V]); m = np.hypot([r['dx'] for r in V], [r['dy'] for r in V])
print('zoom %/q p10/50/90', np.round(np.percentile(z, [10, 50, 90]), 3), 'pan px/q@1080 p50/p90/p99', np.round(np.percentile(m, [50, 90, 99]), 2), 'camera parada(<0.3px e <0.02%)', round(float(((m < .3) & (abs(z) < .02)).mean()) * 100), '%')
print('mov local px/q p50/p90', np.round(np.percentile([r['loc'] for r in V if 'loc' in r], [50, 90]), 2), 'dif<0.15 (quadro congelado)', round(float(np.mean([r.get('dif', 9) < .15 for r in R])) * 100), '%', 'lum', round(np.mean([r['lum'] for r in R])), 'sat', round(np.mean([r['sat'] for r in R])))
