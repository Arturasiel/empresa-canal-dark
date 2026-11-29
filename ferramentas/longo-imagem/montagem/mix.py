# narracao (com pausa da logo) + musica propria (ACE-Step) com ducking + SFX nos eventos de dados.json
import json,subprocess as S,numpy as np
B='<PASTA_DO_PROJETO>/CANAIS/CANAL_C/videos/01-crocodile/'
A='<PASTA_DO_PROJETO>/assets/';X='<PASTA_ESTUDIO>/biblioteca/sfx/'
D=json.load(open('<PASTA_DO_PROJETO>/estudio-3d/src/era01/dados.json',encoding='utf-8'))
SR=48000;TOT=int((D['fimVoz']+D['pausa']+D['cauda'])*SR)
V=lambda t:t if t<D['corte'] else t+D['pausa']
def rd(f,ss=0,t=None):
    c=['ffmpeg','-v','error','-ss',str(ss),'-i',f]+(['-t',str(t)] if t else [])+['-ac','2','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(S.run(c,capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def put(buf,x,t,g=1.):
    i=int(t*SR)
    if i>=len(buf): return
    x=x[:len(buf)-i];buf[i:i+len(x)]+=x*g
nar=rd(B+'voz/narracao_completa.mp3');c=int(D['corte']*SR)
voz=np.zeros((TOT,2),np.float32);put(voz,nar[:c],0);put(voz,nar[c:],D['corte']+D['pausa'])
# musica
mus=np.zeros((TOT,2),np.float32);E=A+'music/ese/'
fx=['001-primeiro-tubarao/a1/sombria-parte1','003-primeira-roupa/a1/sombria-parte1','001-primeiro-tubarao/a2/sombria-parte2','005-primeiro-enterro/a1/sombria-parte1','002-primeiro-rosto/b/reflexiva-final']
t=0;XF=4
for f in fx:
    m=rd(E+f+'.wav');m*=.1/max(1e-6,np.sqrt((m**2).mean()))
    n=XF*SR;r=np.linspace(0,1,n)[:,None].astype(np.float32);m[:n]*=r;m[-n:]*=r[::-1]
    put(mus,m,t);t+=len(m)/SR-XF
    if t>TOT/SR: break
while t<TOT/SR:
    m=rd(E+fx[0]+'.wav');m*=.1/np.sqrt((m**2).mean());m[:XF*SR]*=np.linspace(0,1,XF*SR)[:,None];put(mus,m.astype(np.float32),t);t+=len(m)/SR-XF
env=np.abs(voz).max(1);k=int(.05*SR);e=env[:len(env)//k*k].reshape(-1,k).max(1);e=np.convolve(e,np.ones(14)/14,'same')
duck=np.interp(np.arange(TOT),np.arange(len(e))*k,np.where(e>.02,.42,1.0)).astype(np.float32)
w=int(.3*SR);cs=np.cumsum(np.insert(duck,0,0.));duck=np.concatenate([(cs[w:]-cs[:-w])/w,np.full(w-1,duck[-1])])[:TOT].astype(np.float32)
mus*=duck[:,None]*.62
f=int(5*SR);mus[-f:]*=np.linspace(1,0,f)[:,None].astype(np.float32)
# sfx
sf=np.zeros((TOT,2),np.float32)
def norm(x,p=.5): return x*(p/max(1e-6,np.abs(x).max()))
wh=[norm(rd(A+'sfx/whoosh-1.wav')),norm(rd(A+'sfx/whoosh-2.wav'))];pop=norm(rd(A+'sfx/pop-numero.wav'));sub=norm(rd(A+'sfx/sub-drop.wav'));boom=norm(rd(X+'impacto/boom-cinematico.wav',0,4));ris=norm(rd(X+'riser/build-up.wav'));ding=norm(rd(X+'sucesso/ding-1.wav',0,2));tick=norm(rd(X+'ui/tique-tique.wav',0,1));heart=norm(rd(A+'sfx/coracao.wav'));sino=norm(rd(X+'impacto/sino-grave.wav',0,4))
put(sf,heart,.3,.5);put(sf,sub,V(5.2),.7)
for i,e in enumerate(D['eras']):
    put(sf,wh[i%2],V(e[2])+(.9 if i==7 else .1),.55);put(sf,sub,V(e[2])+(1.1 if i==7 else .35),.5)
    put(sf,wh[1],V(e[3])-2.25,.3);put(sf,boom if e[4]<2 else pop,V(e[3])-1.75,.5 if e[4]<2 else .75)
for r in D['rot']: put(sf,pop if r[4]!='c' else boom,V(r[2])+.05,.4)
for x in (47.0,50.0): put(sf,ding,V(x),.4)
for x in (78.8,225.6,327.5,450.2): put(sf,wh[0],V(x),.35)
for s in D['sub']+[['',D['fimVoz']+1-0]]: put(sf,tick,V(s[1])+1.1,.5);put(sf,ding,V(s[1])+1.25,.35)
L=len(ris)/SR;x=ris[-int(min(L,1.6)*SR):]
put(sf,wh[1],D['corte'],.7);put(sf,x,D['corte'],.35);put(sf,boom,D['corte']+1.45,.95);put(sf,sino,D['corte']+1.45,.4)
put(sf,boom,V(475.0),.8);put(sf,sub,V(476.6),.7);put(sf,heart,V(602.4),.5);put(sf,wh[0],V(582.4),.5)
mx=voz*1.0+mus+sf;p=np.abs(mx).max();print('pico',p)
import wave
raw=(np.clip(mx/max(1,p/.97),-1,1)*32767).astype('<i2')
with wave.open(B+'montagem/mix_bruto.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes(raw.tobytes())
S.run(['ffmpeg','-v','error','-y','-i',B+'montagem/mix_bruto.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',B+'montagem/mix.wav'],check=True)
