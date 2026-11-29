# monta pub/base.mp4 (24 fps) a partir dos clipes, nos tempos da narracao
import json,math,os,subprocess as S
B='<PASTA_DO_PROJETO>/CANAIS/CANAL_C/videos/01-crocodile/'
D=json.load(open('<PASTA_DO_PROJETO>/estudio-3d/src/era01/dados.json',encoding='utf-8'))
T=json.load(open(B+'montagem_tempos.json'))
V=lambda t:t if t<D['corte'] else t+D['pausa']
SUB={'27':('26',1.55,.12,.42)}  # plano sem clipe: usa outro com corte fechado
CROPS=[(1,.5,.5),(1.5,.35,.5),(1.28,.65,.55)]
os.makedirs(B+'montagem/seg',exist_ok=True);os.makedirs(B+'montagem/pub',exist_ok=True)
L=[];end=D['fimVoz']+D['pausa']+D['cauda'];cur=0
for i,p in enumerate(T):
    id=p[0];b=V(T[i+1][1]) if i+1<len(T) else end
    f1=round(b*24);n=f1-cur;parts=max(1,math.ceil(n/24/9.6));src=id;extra=None
    if id in SUB: src,*extra=SUB[id]
    for k in range(parts):
        m=n*(k+1)//parts-n*k//parts
        z,cx,cy=extra if extra and k==0 else CROPS[k%3]
        sp=max(1,(m/24)/7.85)
        w,h=int(1920/z)//2*2,int(1080/z)//2*2
        vf=f'setpts={sp:.4f}*(PTS-STARTPTS),'+('minterpolate=fps=24:mi_mode=blend,' if sp>1.02 else 'fps=24,')+f'crop={w}:{h}:(iw-{w})*{cx}:(ih-{h})*{cy},scale=1920:1080:flags=lanczos,tpad=stop_mode=clone:stop=24,format=yuv420p'
        o=f'{B}montagem/seg/{id}_{k}.mp4'
        S.run(['ffmpeg','-v','error','-y','-i',f'{B}flow/clipes/{src}.mp4','-an','-vf',vf,'-frames:v',str(m),'-c:v','libx264','-crf','14','-preset','fast','-r','24',o],check=True)
        L.append(f"file '{o}'")
    cur=f1
open(B+'montagem/seg/l.txt','w').write('\n'.join(L))
S.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',B+'montagem/seg/l.txt','-c','copy',B+'montagem/pub/base.mp4'],check=True)
print(cur/24)
