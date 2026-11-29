"""fluidez.py — mede a QUALIDADE do movimento (não a quantidade) de um vídeo vertical, quadro a quadro a 30 fps.

Uso:
  python scripts/fluidez.py video.mp4 [--label nome] [--out pasta]          (1 vídeo; grava pasta/fluidez.json)
  python scripts/fluidez.py --batch rot1=v1.mp4 rot2=v2.mp4 ... --out pasta (paralelo, 1 json por vídeo + tabela)
  python scripts/fluidez.py --compare pasta/*.json                            (tabela markdown)

Tudo a 270x480. A faixa da legenda (58–82 % da altura) e uma borda de 12 px ficam fora.
O vida.py mede QUANTO mexe; este mede COMO mexe:

CÂMERA (modelo global: cantos LK + homografia RANSAC; v = deslocamento do centro + zoom em px equivalentes)
  cam_jerk      média |Δ² v| dentro do plano (px/q³ a 270 de largura). Câmera em curva longa = baixo.
  cam_jerk_p95  pico típico de jerk.
  cam_step%     % de quadros dentro do plano com |Δv| > 1,2 px/q² (arranque/freio seco da câmera).
  cam_tremor    % de tremor: |v − v suavizada (σ 4 q)| / |v| médio. Sino longo = baixo; swing curto/degrau/ruído = alto.
  cam_hold      % de quadros dentro do plano com a câmera quase parada (< 0,3 px/q): o "respiro" entre movimentos.
  cam_move_q    duração média de um movimento de câmera contínuo (|v| > 0,35 px/q), em quadros.
ATUAÇÃO / OBJETOS (resíduo do fluxo denso depois de tirar a câmera, em blocos de 30x30 px)
  step%         % de quadros com ≥1 bloco com DEGRAU: pico isolado de mudança (fluxo+forma) que não tem rampa
                (≥ 2,5x a média dos 2 vizinhos de cada lado). = troca seca de pose/posição sem interpolação.
  steps/s       degraus por segundo (blocos).
  move_q        duração média de um movimento local contínuo por bloco (resíduo > 0,5 px), em quadros.
  rise_q        quadros até o pico dentro de cada movimento (≥3 q). Ease longo = rise alto.
  simult        nº médio de movimentos simultâneos (componentes conexas de blocos ativos por quadro).
AMBIENTE × CORPO (componentes conexas da máscara de mudança local por quadro)
  corpo%        área média de mudança em componentes grandes (≥ 0,4 % da tela: personagem/prop)  (‰ da tela)
  amb_n         nº médio de componentes pequenas por quadro (partícula, folha, fumaça, chama, figurante longe)
  amb%          área média dessas componentes pequenas (‰)
  ev_corpo/s, ev_amb/s  inícios de movimento por segundo (blocos), classificados pelo tipo de componente dominante
LUZ E SOMBRA (amostra a cada 3 q dentro do plano)
  contraste     desvio-padrão médio de L em blocos 16x16 (contraste local)
  sombra%       % de pixels bem mais escuros que a vizinhança (L < 0,6 x média gaussiana σ=25): sombra projetada/oclusão
  gradiente     p95−p5 de L borrado (σ=40): gradiente de luz em larga escala
  luz_viva      média |Δ L borrado| entre quadros compensados pelo fluxo denso (só a luz que muda sem mover), ×100 (luz que respira, flicker, raios)
  luz_viva%     % de quadros dentro do plano com luz_viva > 0,4 (luz que muda no tempo)
EMENDAS (sequências de quadros de transição)
  cortes/min, seco/min, dissolve/min, chicote/min   (chicote = emenda de ≥2 q com fluxo médio > 9 px/q (borrão em velocidade))
"""
import argparse, json, os, sys, glob
import numpy as np, cv2
from multiprocessing import Pool

W, H = 270, 480
B = 30                       # bloco 30x30 -> grade 9x16
GX, GY = W // B, H // B
CAP0, CAP1 = int(H * 0.58), int(H * 0.82)


def mask_valid():
    m = np.zeros((H, W), bool); m[12:-12, 12:-12] = True; m[CAP0:CAP1, :] = False
    return m


def block_mean(a, valid):
    s = (a * valid).reshape(GY, B, GX, B).sum(axis=(1, 3))
    c = valid.reshape(GY, B, GX, B).sum(axis=(1, 3))
    return np.where(c > 50, s / np.maximum(c, 1), 0.0)


def measure(path):
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    valid = mask_valid()
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    prev = prevL = None
    rows, blk, shd = [], [], []
    i = 0
    small_area = 0.004 * valid.sum()
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        fr = cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA)
        g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
        L = cv2.cvtColor(fr, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32)
        if prev is None:
            prev, prevL = g, L; i += 1; continue
        flow = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
        Hm, inl = None, None
        q0 = cv2.goodFeaturesToTrack(prev, 400, 0.01, 5)
        if q0 is not None and len(q0) >= 12:
            q1, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, q0, None, winSize=(21, 21), maxLevel=4)
            okk = st.ravel() == 1
            if okk.sum() >= 12:
                Hm, inl = cv2.findHomography(q0[okk], q1[okk], cv2.RANSAC, 1.0, maxIters=1000)
        if Hm is None:
            Hm = np.eye(3); inl = np.zeros(1)
        den = Hm[2, 0] * xs + Hm[2, 1] * ys + Hm[2, 2]
        px = (Hm[0, 0] * xs + Hm[0, 1] * ys + Hm[0, 2]) / den - xs
        py = (Hm[1, 0] * xs + Hm[1, 1] * ys + Hm[1, 2]) / den - ys
        dx, dy = float(px[H // 2, W // 2]), float(py[H // 2, W // 2])
        sc = float(np.hypot(Hm[0, 0], Hm[1, 0]))
        zpx = (sc - 1) * (W / 2)               # zoom em px equivalentes na borda
        res = np.hypot(flow[..., 0] - px, flow[..., 1] - py)
        res[~valid] = 0
        warped = cv2.warpPerspective(prev, Hm, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        dif = cv2.absdiff(warped, g).astype(np.float32); dif[~valid] = 0
        dfrac = float((dif > 28).mean())
        back = cv2.calcOpticalFlowFarneback(g, prev, None, 0.5, 3, 15, 3, 5, 1.2, 0)
        fw = cv2.remap(prev, xs + back[..., 0], ys + back[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        pd = cv2.absdiff(fw, g).astype(np.float32); pd[~valid] = 0
        popm = cv2.erode((pd > 40).astype(np.uint8), np.ones((2, 2), np.uint8)) > 0
        # mudança local = resíduo de fluxo + forma nova (pop) -> por bloco
        chg = res + 3.0 * popm
        bres = block_mean(chg, valid)
        # componentes da máscara de mudança local
        camm = np.hypot(px, py)
        mov = ((res > np.maximum(1.0, 0.35 * camm)) | popm) & valid   # tira parallax proporcional à câmera
        n, lab, stats, _ = cv2.connectedComponentsWithStats(mov.astype(np.uint8), connectivity=8)
        areas = stats[1:, cv2.CC_STAT_AREA] if n > 1 else np.zeros(0)
        big = areas >= small_area
        sm = (areas >= 4) & ~big
        bigmask = np.isin(lab, 1 + np.nonzero(big)[0]) if big.any() else np.zeros_like(mov)
        bbig = block_mean(bigmask.astype(np.float32), valid)
        # luz: diferença de baixa frequência entre quadros alinhados pela câmera
        wL = cv2.remap(prevL, xs + back[..., 0], ys + back[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)  # compensado pelo fluxo denso
        lowd = np.abs(cv2.GaussianBlur(L, (0, 0), 12) - cv2.GaussianBlur(wL, (0, 0), 12))
        luz = float(lowd[valid].mean())
        flowmag = float(np.hypot(flow[..., 0], flow[..., 1])[valid].mean())
        r = dict(f=i, pdm=float(pd[valid].mean()), popf=float(popm[valid].mean()), dx=dx, dy=dy, z=zpx, inl=float(inl.mean()), dfrac=dfrac, flow=flowmag,
                 corpo=float(areas[big].sum() / valid.sum()), amb_n=int(sm.sum()), amb=float(areas[sm].sum() / valid.sum()),
                 luz=luz)
        if i % 3 == 0:
            Lv = L.copy()
            mu = cv2.blur(Lv, (16, 16)); mu2 = cv2.blur(Lv * Lv, (16, 16))
            con = np.sqrt(np.maximum(mu2 - mu * mu, 0))[valid].mean()
            gb = cv2.GaussianBlur(Lv, (0, 0), 25)
            shadow = ((Lv < 0.6 * gb) & valid).sum() / valid.sum()
            gl = cv2.GaussianBlur(Lv, (0, 0), 40)[valid]
            grad = float(np.percentile(gl, 95) - np.percentile(gl, 5))
            r.update(con=float(con), shadow=float(shadow), grad=grad)
        rows.append(r); blk.append(bres.astype(np.float32)); shd.append(bbig.astype(np.float32))
        prev, prevL = g, L; i += 1
    return fps, rows, np.array(blk), np.array(shd)


def runs(mask):
    out, s = [], None
    for k, v in enumerate(mask):
        if v and s is None: s = k
        if not v and s is not None: out.append((s, k)); s = None
    if s is not None: out.append((s, len(mask)))
    return out


def summarize(fps, rows, blk, big, label):
    n = len(rows)
    dur = (n + 1) / fps
    k30 = fps / 30.0                                  # normaliza derivadas para quadros de 30 fps
    # emendas: corte = quadro com mudança total (dfrac > 0,25 ou inliers < 0,2); dissolve = ≥ 3 q seguidos em que a
    # diferença compensada pelo fluxo denso (pdm) sobe ≥ 2,5x a mediana local e fica acima do que o fluxo explicaria
    pdm = np.array([r.get("pdm", 0.0) for r in rows]); flw = np.array([r["flow"] for r in rows])
    spd = np.array([np.hypot(r["dx"], r["dy"]) for r in rows])
    cut = np.array([r["dfrac"] > 0.25 or r["inl"] < 0.2 for r in rows])
    med = np.array([np.median(pdm[max(0, k - 20):k + 21]) for k in range(n)])
    dz = (pdm > np.maximum(6.0, 2.5 * med)) & (pdm > 0.8 * flw + 3.0)
    dzr = np.zeros(n, bool)
    for a_, b_ in runs(dz):
        if b_ - a_ >= 3: dzr[a_:b_] = True
    trans = cut | dzr | np.array([r["dfrac"] > 0.25 or (r["inl"] < 0.35 and np.hypot(r["dx"], r["dy"]) < 4) for r in rows])
    # região próxima de emenda (±3 q) fica fora das métricas dentro do plano
    near = trans.copy()
    for s_ in range(1, 4):
        near[s_:] |= trans[:-s_]; near[:-s_] |= trans[s_:]
    inshot = ~near
    # ---------- emendas (sequências; 2 sequências a < 4 q viram uma)
    tr = []
    for a_, b_ in runs(cut | dzr):
        if tr and a_ - tr[-1][1] < 4: tr[-1] = (tr[-1][0], b_)
        else: tr.append((a_, b_))
    kinds = []
    for a_, b_ in tr:
        sp = spd[max(0, a_ - 5):min(n, b_ + 5)].max()
        kinds.append("chicote" if sp > 12 else ("dissolve" if dzr[a_:b_].sum() >= 3 else "seco"))
    per_min = lambda c: round(c / (dur / 60), 2)
    # ---------- câmera
    v = np.array([[r["dx"], r["dy"], r["z"]] for r in rows]) * k30
    a = np.zeros_like(v); a[1:] = v[1:] - v[:-1]
    j = np.zeros_like(v); j[2:] = a[2:] - a[1:-1]
    okj = inshot.copy(); okj[:3] = False
    for s in range(1, 3): okj[s:] &= inshot[:-s]
    jm = np.linalg.norm(j, axis=1)[okj]; am = np.linalg.norm(a, axis=1)[okj]
    speed = np.linalg.norm(v, axis=1)
    cm = [b - a_ for a_, b in runs((speed > 0.35) & inshot) if b - a_ >= 2]
    # tremor: energia de alta frequência da velocidade (v menos v suavizada σ=4 q) / velocidade média, dentro do plano
    hf, vm = [], []
    for a_, b in runs(inshot):
        if b - a_ < 12: continue
        seg = v[a_:b]; sm = np.stack([cv2.GaussianBlur(seg[:, c].reshape(-1, 1).astype(np.float64), (1, 0), sigmaX=0.1, sigmaY=4).ravel() for c in range(3)], 1)
        hf.extend(np.linalg.norm(seg - sm, axis=1)); vm.extend(np.linalg.norm(seg, axis=1))
    tremor = 100 * float(np.mean(hf)) / (float(np.mean(vm)) + 0.3) if hf else 0.0
    hold = 100 * float((speed[inshot] < 0.3).mean())
    # ---------- blocos: degraus, duração, rise, simultâneos
    T = blk.shape[0]
    pad = np.pad(blk, ((2, 2), (0, 0), (0, 0)), mode="edge")
    neigh = (pad[0:T] + pad[1:T + 1] + pad[3:T + 3] + pad[4:T + 4]) / 4.0
    step = (blk > 1.6) & (blk > 2.5 * neigh + 0.3)
    step &= inshot[:, None, None]
    stepf = step.reshape(T, -1).any(axis=1)
    nsteps = int(step.sum())
    act = blk > 0.5
    durs, rises, onsets_big, onsets_sm = [], [], 0, 0
    for yy in range(GY):
        for xx in range(GX):
            s = act[:, yy, xx] & inshot
            for a_, b in runs(s):
                L_ = b - a_
                if L_ < 2: continue
                durs.append(L_)
                seg = blk[a_:b, yy, xx]
                if L_ >= 3: rises.append(int(np.argmax(seg)))
                if big[a_ + int(np.argmax(seg)), yy, xx] > 0.3: onsets_big += 1
                else: onsets_sm += 1
    sim = []
    for t in range(T):
        if not inshot[t]: continue
        m = act[t].astype(np.uint8)
        if m.any():
            sim.append(cv2.connectedComponents(m, connectivity=8)[0] - 1)
        else:
            sim.append(0)
    ins = [r for r, o in zip(rows, inshot) if o]
    mm = lambda key: float(np.mean([r[key] for r in ins])) if ins else 0.0
    smp = [r for r in ins if "con" in r]
    ms = lambda key: float(np.mean([r[key] for r in smp])) if smp else 0.0
    luz = np.array([r["luz"] for r in ins])
    return dict(label=label, dur_s=round(dur, 1),
                cam_jerk=round(float(jm.mean()), 3), cam_jerk_p95=round(float(np.percentile(jm, 95)), 2),
                cam_step=round(100 * float((am > 1.2).mean()), 1),
                cam_move_q=round(float(np.mean(cm)) if cm else 0, 1),
                cam_speed=round(float(speed[inshot].mean()), 2), cam_tremor=round(tremor, 1), cam_hold=round(hold, 1),
                step_pct=round(100 * float(stepf[inshot].mean()), 1), steps_s=round(nsteps / dur, 2),
                move_q=round(float(np.mean(durs)) if durs else 0, 1), rise_q=round(float(np.mean(rises)) if rises else 0, 1),
                simult=round(float(np.mean(sim)) if sim else 0, 2),
                corpo=round(1000 * mm("corpo"), 1), amb_n=round(mm("amb_n"), 1), amb=round(1000 * mm("amb"), 1),
                ev_corpo_s=round(onsets_big / dur, 1), ev_amb_s=round(onsets_sm / dur, 1),
                contraste=round(ms("con"), 1), sombra=round(100 * ms("shadow"), 2), gradiente=round(ms("grad"), 1),
                luz_viva=round(100 * float(luz.mean()), 1) if len(luz) else 0,
                luz_viva_pct=round(100 * float((luz > 0.4).mean()), 1) if len(luz) else 0,
                cortes_min=per_min(len(tr)), seco_min=per_min(kinds.count("seco")),
                dissolve_min=per_min(kinds.count("dissolve")), chicote_min=per_min(kinds.count("chicote")),
                chicotes=kinds.count("chicote"))


KEYS = [("cam_jerk", "jerk câm"), ("cam_jerk_p95", "jerk p95"), ("cam_step", "degrau câm %"), ("cam_move_q", "mov câm q"),
        ("cam_speed", "vel câm"), ("cam_tremor", "tremor câm %"), ("cam_hold", "câm parada %"), ("step_pct", "degrau %"), ("steps_s", "degraus/s"), ("move_q", "mov q"), ("rise_q", "rise q"),
        ("simult", "simult"), ("corpo", "corpo ‰"), ("amb_n", "amb n"), ("amb", "amb ‰"), ("ev_corpo_s", "ev corpo/s"),
        ("ev_amb_s", "ev amb/s"), ("contraste", "contraste"), ("sombra", "sombra %"), ("gradiente", "gradiente"),
        ("luz_viva", "luz viva"), ("luz_viva_pct", "luz viva %"), ("cortes_min", "emendas/min"), ("seco_min", "seco/min"),
        ("dissolve_min", "dissolve/min"), ("chicote_min", "chicote/min")]


def table(sums, keys=KEYS):
    out = "| vídeo | " + " | ".join(h for _, h in keys) + " |\n|---|" + "---|" * len(keys) + "\n"
    for s in sums:
        out += f"| {s['label']} | " + " | ".join(str(s[k]) for k, _ in keys) + " |\n"
    return out


def run_one(arg):
    label, path, out = arg
    fps, rows, blk, big = measure(path)
    s = summarize(fps, rows, blk, big, label)
    if out:
        os.makedirs(out, exist_ok=True)
        json.dump(dict(summary=s, fps=fps, rows=rows), open(os.path.join(out, f"{label}.json"), "w", encoding="utf-8"))
        np.savez_compressed(os.path.join(out, f"{label}.npz"), blk=blk, big=big)
    return s


def resum(jpath):
    d = json.load(open(jpath, encoding="utf-8")); z = np.load(jpath[:-5] + ".npz")
    s = summarize(d.get("fps", 30.0), d["rows"], z["blk"], z["big"], d["summary"]["label"])
    d["summary"] = s; json.dump(d, open(jpath, "w", encoding="utf-8"))
    return s


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("video", nargs="?")
    ap.add_argument("--label", default="")
    ap.add_argument("--out")
    ap.add_argument("--batch", nargs="+")
    ap.add_argument("--compare", nargs="+")
    ap.add_argument("-j", type=int, default=5)
    ap.add_argument("--resum", nargs="+", help="recalcula o resumo a partir dos .json/.npz gravados")
    o = ap.parse_args()
    if o.resum:
        print(table([resum(p) for p in o.resum])); sys.exit()
    if o.compare:
        print(table([json.load(open(p, encoding="utf-8"))["summary"] for p in o.compare])); sys.exit()
    if o.batch:
        jobs = [(b.split("=", 1)[0], b.split("=", 1)[1], o.out) for b in o.batch]
        with Pool(min(o.j, len(jobs))) as p:
            sums = p.map(run_one, jobs)
        print(table(sums)); sys.exit()
    s = run_one((o.label or os.path.splitext(os.path.basename(o.video))[0], o.video, o.out))
    print(json.dumps(s, ensure_ascii=False))
