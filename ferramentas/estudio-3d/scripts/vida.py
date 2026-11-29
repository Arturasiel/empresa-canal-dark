"""vida.py — mede a "vida" (liveliness) de um vídeo vertical, quadro a quadro.

Uso: python vida.py video.mp4 [--out pasta] [--a q0 --b q1] [--label nome]
     python vida.py --compare out1/vida.json out2/vida.json ...   (tabela markdown)

Separa o movimento em duas partes, sem máscara de personagem:
  - CAMERA (fundo): fluxo explicado por um modelo global (afim parcial: translação+zoom+rotação, RANSAC)
  - LOCAL (personagens/props): fluxo denso (Farneback) MENOS o fluxo previsto pela câmera.
    Num estilo de cartões 2D em mundo 3D, o resíduo é quase só personagem, prop e efeito.
Eventos de pose/expressão: quadros em que a diferença residual (quadro anterior alinhado pela câmera vs atual)
tem um pico localizado (troca de cartão de 1 q, piscada, braço). Conta por segundo.
Quadros de dissolve/corte (resíduo espalhado > 25 % da tela) ficam fora das médias.

Métricas (todas em px a 270x480, por quadro):
  cam_mag     média |fluxo da câmera| (fundo)
  loc_mag     média do resíduo nos pixels que mexem (> 0,6 px) × fração deles  (= energia local média)
  loc_frac    fração da tela com movimento local > 0,6 px
  loc_p95     p95 do resíduo (picos de gesto)
  ev_per_s    eventos de pose/expressão por segundo
  still_loc   % de quadros sem movimento local (loc_frac < 0,3 %)  ("personagem congelado")
"""
import argparse, json, os, sys
import numpy as np, cv2

W, H = 270, 480


def frames(path, a=0, b=None):
    cap = cv2.VideoCapture(path)
    i = 0
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        if i >= a and (b is None or i < b):
            g = cv2.cvtColor(cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
            yield i, g
        i += 1
        if b is not None and i >= b:
            break


def measure(path, a=0, b=None, nocap=False):
    prev = None
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    rows = []
    border = np.zeros((H, W), bool); border[12:-12, 12:-12] = True
    if nocap: border[int(H * 0.6):int(H * 0.8), :] = False  # burned-in caption band (RicksClips ~70 % height)
    for i, g in frames(path, a, b):
        if prev is None:
            prev = g; continue
        flow = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
        # global camera model: tracked corners (pyramidal LK handles fast pans) + RANSAC homography (medir.py style)
        Hm, inl = None, None
        q0 = cv2.goodFeaturesToTrack(prev, 400, 0.01, 5)
        if q0 is not None and len(q0) >= 12:
            q1, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, q0, None, winSize=(21, 21), maxLevel=4)
            ok = st.ravel() == 1
            if ok.sum() >= 12:
                Hm, inl = cv2.findHomography(q0[ok], q1[ok], cv2.RANSAC, 1.0, maxIters=1000)
        if Hm is None:
            Hm = np.eye(3); inl = np.zeros(1)
        den = Hm[2, 0] * xs + Hm[2, 1] * ys + Hm[2, 2]
        px = (Hm[0, 0] * xs + Hm[0, 1] * ys + Hm[0, 2]) / den - xs
        py = (Hm[1, 0] * xs + Hm[1, 1] * ys + Hm[1, 2]) / den - ys
        M = Hm[:2].astype(np.float32)
        cam = np.hypot(px, py)
        res = np.hypot(flow[..., 0] - px, flow[..., 1] - py)
        res[~border] = 0
        mov = res > 0.6
        frac = float(mov.mean())
        # residual intensity difference (prev aligned to current by the camera)
        warped = cv2.warpPerspective(prev, Hm, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        dif = cv2.absdiff(warped, g).astype(np.float32); dif[~border] = 0
        dfrac = float((dif > 28).mean())
        # 'pop': change that even the dense flow cannot explain (new shapes: card swap, blink, mouth, prop appearing)
        back = cv2.calcOpticalFlowFarneback(g, prev, None, 0.5, 3, 15, 3, 5, 1.2, 0)
        fw = cv2.remap(prev, xs + back[..., 0], ys + back[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        pd = cv2.absdiff(fw, g); pd[~border] = 0
        pop = float(((cv2.erode((pd > 40).astype(np.uint8), np.ones((2, 2), np.uint8))) > 0).mean())
        scale = float(np.hypot(M[0, 0], M[1, 0]))
        rows.append(dict(f=i, cam=float(cam[border].mean()), loc=float(res[mov].mean() * frac) if frac > 0 else 0.0,
                         frac=frac, pop=pop, p95=float(np.percentile(res[border], 95)), dfrac=dfrac,
                         zoom=(scale - 1) * 100, dx=float(px[H // 2, W // 2]) * 720 / W, dy=float(py[H // 2, W // 2]) * 720 / W, inl=float(inl.mean()) if inl is not None else 0.0))
        prev = g
    return rows


def summarize(rows, fps=30.0, label=""):
    n = len(rows)
    trans = [r["dfrac"] > 0.25 or r["inl"] < 0.35 for r in rows]
    ok = [r for r, t in zip(rows, trans) if not t]
    df = np.array([r["pop"] for r in rows])
    # events: localized residual-diff peaks (1-frame card swaps, blinks, arm keys)
    ev = 0; evf = []
    for k, r in enumerate(rows):
        if trans[k]:
            continue
        lo, hi = max(0, k - 7), min(n, k + 8)
        win = np.median(df[lo:hi])
        v = df[k]
        if v > 0.0006 and v > 3.0 * win + 0.0003 and v >= df[max(0, k - 1)] and v >= df[min(n - 1, k + 1)]:
            if not evf or r["f"] - evf[-1] >= 2:
                ev += 1; evf.append(r["f"])
    dur = (n + 1) / fps
    m = lambda key: float(np.mean([r[key] for r in ok])) if ok else 0.0
    return dict(label=label, frames=n + 1, dur_s=round(dur, 2),
                cam_mag=round(m("cam"), 3), loc_mag=round(m("loc"), 4), loc_frac=round(m("frac") * 100, 2),
                loc_p95=round(m("p95"), 3), pop=round(m("pop") * 1000, 3), ev_per_s=round(ev / dur, 2), events=ev,
                still_loc=round(100 * float(np.mean([r["frac"] < 0.003 for r in ok])), 1),
                trans_frames=int(sum(trans)), event_frames=evf)


def table(sums):
    keys = ["cam_mag", "loc_mag", "loc_frac", "loc_p95", "pop", "ev_per_s", "still_loc", "trans_frames"]
    out = "| vídeo | " + " | ".join(keys) + " |\n|---|" + "---|" * len(keys) + "\n"
    for s in sums:
        out += f"| {s['label']} | " + " | ".join(str(s[k]) for k in keys) + " |\n"
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("video", nargs="?")
    ap.add_argument("--out")
    ap.add_argument("--a", type=int, default=0)
    ap.add_argument("--b", type=int)
    ap.add_argument("--label", default="")
    ap.add_argument("--compare", nargs="+")
    ap.add_argument("--nocap", action="store_true", help="ignore the caption band (60–80 %% height)")
    o = ap.parse_args()
    if o.compare:
        print(table([json.load(open(p, encoding="utf-8"))["summary"] for p in o.compare])); sys.exit()
    rows = measure(o.video, o.a, o.b, o.nocap)
    s = summarize(rows, label=o.label or os.path.basename(o.video))
    if o.out:
        os.makedirs(o.out, exist_ok=True)
        json.dump(dict(summary=s, rows=rows), open(os.path.join(o.out, "vida.json"), "w", encoding="utf-8"))
    print(json.dumps({k: v for k, v in s.items() if k != "event_frames"}, ensure_ascii=False))
