"""detalhe.py — mede DETALHE VISUAL (densidade de arte), quadro a quadro e por plano.

Uso: python detalhe.py video.mp4 [--yt] [--label nome] [--shots 0,108,300,...] [--step 3] [--a q0 --b q1] [--json out.json]
     python detalhe.py --compare a.json b.json ...        (tabela markdown, por plano e total)

--yt: antes de medir, recodifica como a referência chega do YouTube (608x1080, H.264 ~850 kbps). USE SEMPRE ao
comparar render nosso (1080p limpo) com referência baixada: sem isso, ink/tex/reg do nosso saem inflados.
Tudo a 540x960 (vídeo vertical), faixa da legenda (60–80 % da altura) ignorada.
  edge    % de pixels de borda (Canny 80/160) — quanta "coisa desenhada" tem no quadro
  ink     % de pixels de TRAÇO escuro fino (L<70 e removível por abertura 5x5) — contorno de nanquim
  cent    entropia de cor (bits, histograma RGB 8x8x8) — paleta rica x chapada
  tex     textura pintada: média |DoG σ1,2−σ3| fora das bordas (pintura, desgaste; o grão de 1 px não conta)
  reg     nº de regiões distintas (cor suavizada e quantizada, componentes >= 0,02 % da tela) — objetos/props
  face    % da tela do maior rosto claro e redondo com 2–8 buracos (olhos/boca). Aproximado: subconta rosto cortado/tingido;
          use o p90 por plano (beats de close) e confira na prancha.
"""
import argparse, json, sys
import numpy as np, cv2

W, H = 540, 960
CAP = (int(H * 0.60), int(H * 0.80))


def mask_cap(a):
    a = a.copy(); a[CAP[0]:CAP[1]] = 0; return a


def metrics(bgr):
    im = cv2.resize(bgr, (W, H), interpolation=cv2.INTER_AREA)
    valid = np.ones((H, W), np.uint8); valid[CAP[0]:CAP[1]] = 0
    nv = valid.sum()
    gray = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB)
    # edges
    ed = cv2.Canny(cv2.GaussianBlur(gray, (3, 3), 0), 80, 160)
    edge = (ed > 0)[valid > 0].mean() * 100
    # ink: thin dark strokes
    dark = (lab[..., 0] < 70).astype(np.uint8)
    thin = dark & (1 - cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)))
    ink = thin[valid > 0].mean() * 100
    # colour entropy
    q = (im[valid > 0] // 32).astype(np.int32)
    idx = q[:, 0] * 64 + q[:, 1] * 8 + q[:, 2]
    p = np.bincount(idx, minlength=512).astype(np.float64); p = p[p > 0] / p.sum()
    cent = float(-(p * np.log2(p)).sum())
    # fine texture off the edges
    gf = gray.astype(np.float32)
    dog = np.abs(cv2.GaussianBlur(gf, (0, 0), 1.2) - cv2.GaussianBlur(gf, (0, 0), 3.0))  # banda média: pintura/desgaste, sem grão
    off = (cv2.dilate(ed, np.ones((15, 15), np.uint8)) == 0) & (valid > 0)  # longe das bordas (o halo do DoG não conta)
    tex = float(dog[off].mean()) if off.any() else 0.0
    # regions
    sm = cv2.resize(cv2.bilateralFilter(im, 7, 40, 7), (270, 480), interpolation=cv2.INTER_AREA)
    qq = (sm // 40).astype(np.int32); code = qq[..., 0] * 49 + qq[..., 1] * 7 + qq[..., 2]
    code[CAP[0] // 2:CAP[1] // 2] = -1
    reg = 0; minA = 270 * 480 * 0.0002
    for c in np.unique(code):
        if c < 0: continue
        n, _, st, _ = cv2.connectedComponentsWithStats((code == c).astype(np.uint8), connectivity=4)
        reg += int((st[1:, cv2.CC_STAT_AREA] >= minA).sum())
    # face: pale, round region (rosto claro do estilo) with 2..8 dark holes inside (olhos/boca). Aproximação:
    # pode falhar se o rosto estiver cortado pela borda ou sob filtro de cor (sirene). Conta só o maior.
    L, A_, B_ = lab[..., 0].astype(np.int16), lab[..., 1].astype(np.int16) - 128, lab[..., 2].astype(np.int16) - 128
    pale = ((L > 185) & (np.abs(A_) + np.abs(B_) < 30)).astype(np.uint8)
    pale[CAP[0]:CAP[1]] = 0
    n, lb, st, _ = cv2.connectedComponentsWithStats(pale, connectivity=4)
    face = 0.0
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < W * H * 0.003 or w * h > W * H * 0.4 or not (0.55 < w / h < 1.7): continue
        m = (lb[y:y + h, x:x + w] == i).astype(np.uint8)
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        c = max(cs, key=cv2.contourArea); fm = np.zeros_like(m); cv2.drawContours(fm, [c], -1, 1, -1)
        fa = int(fm.sum()); er = fa / (np.pi * w * h / 4)
        if not (0.8 < er < 1.08) or fa / max(cv2.contourArea(cv2.convexHull(c)), 1) < 0.9: continue
        _, _, hs, _ = cv2.connectedComponentsWithStats(((fm > 0) & (m == 0)).astype(np.uint8))
        feats = int(((hs[1:, 4] > fa * 0.002) & (hs[1:, 4] < fa * 0.12)).sum())
        if 2 <= feats <= 8: face = max(face, fa / (W * H) * 100)
    return dict(edge=edge, ink=ink, cent=cent, tex=tex, reg=reg, face=face)


KEYS = ["edge", "ink", "cent", "tex", "reg", "face"]


def run(path, step, a, b):
    cap = cv2.VideoCapture(path); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); b = n if b is None else min(b, n)
    out = {}
    for f in range(a, b, step):
        cap.set(cv2.CAP_PROP_POS_FRAMES, f); ok, im = cap.read()
        if not ok: break
        out[f] = metrics(im)
    return out


def agg(rows):
    if not rows: return {k: 0 for k in KEYS}
    r = {k: float(np.mean([x[k] for x in rows])) for k in KEYS}
    r["face_p90"] = float(np.percentile([x["face"] for x in rows], 90)); return r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video", nargs="?"); ap.add_argument("--label", default=None)
    ap.add_argument("--shots", default=None, help="limites de plano, ex 0,108,300,1413")
    ap.add_argument("--step", type=int, default=3); ap.add_argument("--a", type=int, default=0); ap.add_argument("--b", type=int, default=None)
    ap.add_argument("--json", default=None); ap.add_argument("--yt", action="store_true"); ap.add_argument("--compare", nargs="+")
    A = ap.parse_args()
    if A.compare:
        ds = [json.load(open(p, encoding="utf-8")) for p in A.compare]
        print("| vídeo | plano | edge % | ink % | cent bits | tex | reg | face % (p90) |\n|---|---|---|---|---|---|---|---|")
        for d in ds:
            for name, r in d["shots"].items():
                print(f"| {d['label']} | {name} | {r['edge']:.2f} | {r['ink']:.2f} | {r['cent']:.2f} | {r['tex']:.2f} | {r['reg']:.0f} | {r['face']:.1f} ({r['face_p90']:.1f}) |")
        return
    src = A.video
    if A.yt:
        import subprocess, tempfile, os
        src = os.path.join(tempfile.gettempdir(), "detalhe_yt_" + os.path.basename(A.video))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", A.video, "-vf", "scale=608:1080:flags=bicubic", "-c:v", "libx264", "-b:v", "850k", "-preset", "medium", "-an", src], check=True)
    fr = run(src, A.step, A.a, A.b)
    lim = [int(x) for x in A.shots.split(",")] if A.shots else [A.a, max(fr) + 1]
    shots = {}
    for i in range(len(lim) - 1):
        rows = [v for f, v in fr.items() if lim[i] + 4 <= f < lim[i + 1] - 4] or [v for f, v in fr.items() if lim[i] <= f < lim[i + 1]]
        if rows: shots[f"P{i + 1} {lim[i]}-{lim[i + 1]}" if A.shots else "total"] = agg(rows)
    if A.shots: shots["total"] = agg(list(fr.values()))
    res = {"label": A.label or A.video, "video": A.video, "shots": shots, "frames": {str(k): v for k, v in fr.items()}}
    if A.json: json.dump(res, open(A.json, "w", encoding="utf-8"), indent=1)
    for name, r in shots.items(): print(name, " ".join(f"{k}={r[k]:.2f}" for k in KEYS), f"face_p90={r['face_p90']:.1f}")


if __name__ == "__main__":
    main()
