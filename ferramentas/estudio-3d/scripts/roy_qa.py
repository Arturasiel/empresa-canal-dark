# Checklist QA on the render: camera motion measured on a background strip (top 22% of frame, where the
# character rarely is), cut detection (frame diff), static-frame share, q0 motion, loop match first/last frame.
import sys, cv2, numpy as np, json
v = cv2.VideoCapture(sys.argv[1]); prev = None; rows = []; frames = []
while True:
    ok, fr = v.read()
    if not ok: break
    sm = cv2.resize(fr, (360, 640), interpolation=cv2.INTER_AREA)
    g = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY).astype(np.float32)
    strip = g[0:140, :]
    if prev is not None:
        (dx, dy), resp = cv2.phaseCorrelate(prev[0], strip)
        diff = float(np.abs(g - prev[1]).mean())
        rows.append((dx * 2, dy * 2, diff))  # px at 720 wide
    prev = (strip, g); frames.append(sm)
a = np.array(rows); n = len(frames)
cuts = [i + 1 for i in range(len(a)) if a[i, 2] > 28 and (i == 0 or a[i, 2] > 3 * np.median(a[max(0, i - 5):i + 5, 2]))]
still = np.mean((np.abs(a[:, 0]) < 0.3) & (np.abs(a[:, 1]) < 0.3) & (a[:, 2] < 0.6))
loop = float(np.abs(frames[0].astype(np.float32) - frames[-1].astype(np.float32)).mean())
print(json.dumps({"frames": n, "hard_cut_candidates": cuts, "static_share": round(float(still), 3),
  "q1_diff": round(float(a[0, 2]), 2), "q1_pan": [round(float(a[0, 0]), 2), round(float(a[0, 1]), 2)], "max_pan_px": round(float(np.abs(a[:, 0]).max()), 1),
  "loop_first_last_meandiff": round(loop, 2)}, indent=1))
