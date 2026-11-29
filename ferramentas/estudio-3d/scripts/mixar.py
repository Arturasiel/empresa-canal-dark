# Mixa um teste: voz + trilhas (com fade/ducking) + SFX na palavra, e junta no vídeo mudo.
# Uso: python mixar.py plano.json     (plano: video, out, dur, voice{file,start}, music[{file,at,dur,gain,fadein,fadeout}], sfx[{at,file|name,gain,dur?,seed?}])
import json, os, subprocess, sys
P = json.load(open(sys.argv[1], encoding='utf-8'))
STU = '<PASTA_DO_PROJETO>/aitrends-2d-studio/audio'
CACHE = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'sfx_cache'); os.makedirs(CACHE, exist_ok=True)
def synth(c):
    f = os.path.join(CACHE, f"{c['name']}_{c.get('dur','')}_{c.get('seed','')}.wav")
    if not os.path.exists(f):
        cmd = ['python', os.path.join(STU, 'sfx.py'), '--make', c['name'], '--out', f]
        if 'dur' in c: cmd += ['--dur', str(c['dur'])]
        if 'seed' in c: cmd += ['--seed', str(c['seed'])]
        subprocess.run(cmd, check=True, cwd=STU, capture_output=True)
    return f
ins, fl, labels = [], [], []
def add(file, at, gain, extra=''):
    i = len(ins) // 2; ins.extend(['-i', file]); d = int(at * 1000)
    fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo{extra},volume={gain}dB,adelay={d}|{d}[a{i}]"); labels.append(f"[a{i}]")
v = P['voice']; add(v['file'], 0, v.get('gain', 0), f",atrim=start={v.get('start',0)}:duration={P['dur']},asetpts=PTS-STARTPTS")
for m in P.get('music', []):
    ex = f",atrim=duration={m['dur']},asetpts=PTS-STARTPTS,afade=t=in:d={m.get('fadein',0.3)},afade=t=out:st={m['dur']-m.get('fadeout',0.6)}:d={m.get('fadeout',0.6)}"
    add(m['file'], m['at'], m['gain'], ex)
for c in P.get('sfx', []):
    add(c['file'] if 'file' in c else synth(c), c['at'], c['gain'])
n = len(labels)
fl.append(f"{''.join(labels)}amix=inputs={n}:normalize=0:dropout_transition=0,atrim=duration={P['dur']},loudnorm=I=-14:TP=-1.5:LRA=7[mix]")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(fl), '-map', '[mix]', '-ar', '48000', P['out'] + '.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', P['video'], '-i', P['out'] + '.wav', '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', P['out']], check=True)
print('ok', P['out'])
