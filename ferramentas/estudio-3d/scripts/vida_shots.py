"""vida_shots.py — compara dois vida.json plano a plano (réplica x referência).
Uso: python vida_shots.py ref/vida.json ours/vida.json 0,108,300,345,429,738,871,954,1060,1290,1413
Por plano: cam (|fluxo da câmera|), zoom médio %/q e correlação da curva de zoom, loc (energia local), pop (troca de
cartão/forma ‰ da tela), ev/s (eventos de pose), still% (quadros sem movimento local). Ignora 3 q em volta das emendas.
"""
import json, sys
import numpy as np

ref = {r["f"]: r for r in json.load(open(sys.argv[1], encoding="utf-8"))["rows"]}
our = {r["f"]: r for r in json.load(open(sys.argv[2], encoding="utf-8"))["rows"]}
b = [int(x) for x in sys.argv[3].split(",")]


def stats(rows):
    if not rows:
        return {}
    a = lambda k: np.array([r[k] for r in rows])
    df = a("pop"); ev = 0
    for k in range(1, len(df) - 1):
        win = np.median(df[max(0, k - 7):k + 8])
        if df[k] > 0.0006 and df[k] > 3 * win + 0.0003 and df[k] >= df[k - 1] and df[k] >= df[k + 1]:
            ev += 1
    return dict(cam=a("cam").mean(), zoom=a("zoom").mean(), loc=a("loc").mean(), pop=a("pop").mean() * 1000,
                ev=ev / (len(rows) / 30), still=100 * (a("frac") < 0.003).mean(), z=a("zoom"), m=np.hypot(a("dx"), a("dy")), dx=a("dx"), dy=a("dy"))


print("| plano | q | pan px720 ref/nós | corr pan | zoom ref/nós | corr zoom | loc ref/nós | pop ref/nós | ev/s ref/nós | still% ref/nós |")
print("|---|---|---|---|---|---|---|---|---|---|")
for i in range(len(b) - 1):
    fs = [f for f in range(b[i] + 3, b[i + 1] - 3) if f in ref and f in our]
    R = stats([ref[f] for f in fs]); U = stats([our[f] for f in fs])
    cor = lambda x, y: float(np.corrcoef(x, y)[0, 1]) if len(x) > 5 and x.std() > 1e-6 and y.std() > 1e-6 else float("nan")
    c = cor(R["z"], U["z"]); cp = cor(np.concatenate([R["dx"], R["dy"]]), np.concatenate([U["dx"], U["dy"]]))
    print(f"| P{i+1} | {b[i]}–{b[i+1]} | {R['m'].mean():.1f}/{U['m'].mean():.1f} | {cp:.2f} | {R['zoom']:+.2f}/{U['zoom']:+.2f} | {c:.2f} | {R['loc']:.2f}/{U['loc']:.2f} | "
          f"{R['pop']:.2f}/{U['pop']:.2f} | {R['ev']:.1f}/{U['ev']:.1f} | {R['still']:.0f}/{U['still']:.0f} |")
