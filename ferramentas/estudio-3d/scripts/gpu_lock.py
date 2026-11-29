"""Fila da GPU: roda um comando só quando nenhum outro agente está usando a placa (render Remotion, ACE-Step).
Uso: python estudio-3d/scripts/gpu_lock.py <rótulo> -- <comando...>
A trava é a pasta E:/remotion-tmp/gpu.lock (dono em dono.txt). Trava com mais de 90 min é considerada abandonada."""
import os, sys, time, subprocess, shutil

LOCK = 'E:/remotion-tmp/gpu.lock'
label = sys.argv[1]
cmd = sys.argv[sys.argv.index('--') + 1:]
os.makedirs('E:/remotion-tmp', exist_ok=True)
t0 = time.time()
PRIO = 'E:/remotion-tmp/gpu.prio'  # rótulo urgente (post do dia) fura a fila enquanto espera
URG = {'aviao'}
if label in URG:
    open(PRIO, 'w').write(label)
while True:
    if label not in URG and os.path.exists(PRIO) and time.time() - os.path.getmtime(PRIO) < 60 * 60:
        time.sleep(20); continue
    try:
        os.mkdir(LOCK)
        break
    except FileExistsError:
        try:
            if time.time() - os.path.getmtime(LOCK) > 90 * 60:
                shutil.rmtree(LOCK, ignore_errors=True)
                continue
        except FileNotFoundError:
            continue
        time.sleep(20)
open(f'{LOCK}/dono.txt', 'w').write(f'{label}:{os.getpid()}')
if label in URG and os.path.exists(PRIO):
    os.remove(PRIO)
print(f'[gpu_lock] {label}: esperou {time.time() - t0:.0f}s', flush=True)
try:
    if len(cmd) == 1 and cmd[0].lower().endswith('.bat'):  # .bat: chama o cmd daqui (o Git Bash estraga o /c)
        cmd = ['cmd.exe', '/c', os.path.abspath(cmd[0])]
    r = subprocess.run(cmd, shell=len(cmd) == 1, stdin=subprocess.DEVNULL)
finally:
    try:  # só solta a trava se ainda for minha (pode ter sido tomada como abandonada)
        if open(f'{LOCK}/dono.txt').read() == f'{label}:{os.getpid()}':
            shutil.rmtree(LOCK, ignore_errors=True)
    except OSError:
        pass
sys.exit(r.returncode)
