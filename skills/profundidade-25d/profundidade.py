"""Imagem parada -> clipe com profundidade (2.5D). Local, 0 credito, sem GPU.
  python profundidade.py IMAGEM SAIDA.mp4 --mov in|out|esq|dir|sobe|desce --seg 5 [--forca 1.0] [--nevoa 0.0-1.0] [--poeira 0-1] [--plano] [--prof]
  --plano = keyframe comum, sem profundidade (pra comparar) | --prof = salva o mapa em SAIDA_prof.png
"""
import argparse,subprocess as S,numpy as np,cv2
M='C:/Users/SEU_USUARIO/modelos/depth-anything-v2-small/model.onnx';W,H,FPS=1920,1080,24
def cobre(im):
    h,w=im.shape[:2];k=max(W/w,H/h);im=cv2.resize(im,(round(w*k),round(h*k)),interpolation=cv2.INTER_LANCZOS4);h,w=im.shape[:2]
    return im[(h-H)//2:(h-H)//2+H,(w-W)//2:(w-W)//2+W]
def profundidade(im):
    import onnxruntime as o
    s=o.InferenceSession(M,providers=['CPUExecutionProvider'])
    x=cv2.resize(im,(924,518),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255
    x=((x-[.485,.456,.406])/[.229,.224,.225]).astype(np.float32).transpose(2,0,1)[None]
    d=s.run(None,{s.get_inputs()[0].name:x})[0].squeeze()
    lo,hi=np.percentile(d,1),np.percentile(d,99);d=np.clip((d-lo)/(hi-lo+1e-6),0,1)
    d=cv2.resize(d.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    return np.clip(cv2.GaussianBlur(d,(0,0),5),0,1)
def desloc(mov,u,f):
    """u de -1 a 1 (centro = imagem original). devolve (zoom_longe,zoom_perto,dx_longe,dx_perto,dy_longe,dy_perto)"""
    z={'in':1,'out':-1}.get(mov,0)*u;x={'esq':1,'dir':-1}.get(mov,0)*u;y={'sobe':1,'desce':-1}.get(mov,0)*u
    return .012*z*f,.055*z*f,10*x*f,52*x*f,6*y*f,30*y*f
def camadas(im,d):
    """frente = recorte do bicho/objeto perto; fundo = imagem com a frente apagada e reconstruida"""
    t=cv2.threshold((d*255).astype(np.uint8),0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)[0]/255
    fr=(d>t).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(fr)
    keep=np.zeros_like(fr)
    for k in range(1,n):
        if st[k,4]>W*H*.004: keep[lab==k]=1
    al=cv2.GaussianBlur(keep.astype(np.float32),(0,0),2.2)
    big=cv2.dilate(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))  # so o buraco do bicho; fora dele o fundo e o original
    q=4;sm=cv2.resize(im,(W//q,H//q),interpolation=cv2.INTER_AREA);mk=cv2.resize(big,(W//q,H//q),interpolation=cv2.INTER_NEAREST)
    bg=cv2.resize(cv2.inpaint(sm,mk,9,cv2.INPAINT_TELEA),(W,H),interpolation=cv2.INTER_CUBIC)
    bg=np.where(big[...,None]>0,cv2.GaussianBlur(bg,(0,0),2),im)
    dbg=d.copy();dbg[big>0]=t*.85;dbg=cv2.GaussianBlur(dbg,(0,0),9)
    return bg,dbg,al,keep.mean()
def warp(src,d,u,mov,f,base,X,Y,it=4):
    zf,zn,xf,xn,yf,yn=desloc(mov,u,f);px,py=(X-W/2)/base+W/2,(Y-H/2)/base+H/2;qx,qy=px.copy(),py.copy()
    for _ in range(it):
        dd=cv2.remap(d,qx,qy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);z=1+zf+(zn-zf)*dd
        qx=(px-W/2)/z+W/2-(xf+(xn-xf)*dd);qy=(py-H/2)/z+H/2-(yf+(yn-yf)*dd)
    return qx,qy,dd
def render(im,d,out,mov,seg,f,nev,poe,plano):
    n=round(seg*FPS);X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    if plano: d=np.full_like(d,.5)
    base=1.05+.03*f;rng=np.random.default_rng(3);im=im.astype(np.float32)
    if not plano:
        bg,dbg,al,area=camadas(im.astype(np.uint8),d);bg=bg.astype(np.float32);print(f'frente {area*100:.0f}% da tela')
    fog=cv2.GaussianBlur(rng.random((H//4,W//2)).astype(np.float32),(0,0),26);fog=(fog-fog.min())/(fog.max()-fog.min());fog=cv2.resize(fog,(W*2,H),interpolation=cv2.INTER_CUBIC)
    P=rng.random((int(140*poe),4))
    ff=S.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p',out],stdin=S.PIPE)
    for i in range(n):
        t=i/max(1,n-1);e=t*t*(3-2*t)*.5+t*.5;u=2*e-1
        if plano:
            qx,qy,dd=warp(im,d,u,mov,f,base,X,Y,1);fr=cv2.remap(im,qx,qy,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
        else:
            bx,by,dd=warp(bg,dbg,u,mov,f,base,X,Y);fr=cv2.remap(bg,bx,by,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
            fx,fy,df=warp(im,d,u,mov,f,base,X,Y);a=cv2.remap(al,fx,fy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)[...,None]
            fr=fr*(1-a)+cv2.remap(im,fx,fy,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)*a;dd=dd*(1-a[...,0])+df*a[...,0]
        if nev>0:
            o=int(t*seg*22)%W;fm=fog[:,o:o+W]*((1-dd)**1.2*nev*.55 if not plano else nev*.2)
            fr=fr+(np.array([205,215,225],np.float32)-fr)*fm[...,None]
        if poe>0:
            for a_,b_,c_,s_ in P:
                x=int((a_*W+t*seg*(8+30*c_))%W);y=int((b_*H-t*seg*(4+14*c_))%H);r=1+int(c_*3)
                cv2.circle(fr,(x,y),r,tuple(float(v) for v in np.minimum(255,fr[y,x]+50+60*s_)),-1,cv2.LINE_AA)
        ff.stdin.write(np.clip(fr,0,255).astype(np.uint8).tobytes())
    ff.stdin.close();ff.wait();assert ff.returncode==0
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('img');p.add_argument('out');p.add_argument('--mov',default='in',choices=['in','out','esq','dir','sobe','desce']);p.add_argument('--seg',type=float,default=5);p.add_argument('--forca',type=float,default=1);p.add_argument('--nevoa',type=float,default=0);p.add_argument('--poeira',type=float,default=0);p.add_argument('--plano',action='store_true');p.add_argument('--prof',action='store_true')
    a=p.parse_args();b=cv2.imdecode(np.fromfile(a.img,np.uint8),1);assert b is not None,'imagem nao abriu'
    im=cobre(b);d=np.zeros((H,W),np.float32) if a.plano else profundidade(im)
    if a.prof: cv2.imencode('.png',(d*255).astype(np.uint8))[1].tofile(a.out.rsplit('.',1)[0]+'_prof.png')
    render(im,d,a.out,a.mov,a.seg,a.forca,a.nevoa,a.poeira,a.plano);print(a.out)
