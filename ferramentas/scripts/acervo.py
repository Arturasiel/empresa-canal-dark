"""Acervo livre: busca e baixa video/imagem com licenca comercial, guardando a prova.
  python scripts/acervo.py busca "lava flow" [--foto] [--n 12]    -> lista + prancha _acervo/busca.jpg
  python scripts/acervo.py baixa 3 PASTA                          -> baixa o item 3 da ultima busca + CREDITOS.csv
Fontes: Wikimedia Commons (CC0, dominio publico, CC BY), NASA (video), Openverse (foto).
Com chave em variavel de ambiente PEXELS_API_KEY / PIXABAY_API_KEY, busca la tambem.
Recusa sempre: BY-SA, NC, ND e licenca desconhecida."""
import sys,os,json,csv,io,re,datetime,subprocess,urllib.parse as Q
sys.stdout.reconfigure(encoding='utf-8')
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'_acervo');os.makedirs(R,exist_ok=True)
UA={'User-Agent':'free-media-search/1.0'}
def get(u,h={}): return subprocess.run(['curl','-sfL','--max-time','300',*sum((['-H',f'{k}: {v}'] for k,v in {**UA,**h}.items()),[]),u],capture_output=True,check=True).stdout
def js(u,h={}): return json.loads(get(u,h))
limpa=lambda s:re.sub(r'<[^>]+>','',s or '').strip()
def livre(l):
    l=l.lower().strip()
    if re.search(r'sa|nc|nd',re.sub(r'public domain|pdm','',l)) : return False
    return l in('cc0','pdm','public domain') or l.startswith(('cc0','cc by','by','pd'))
def commons(q,foto,n):
    p={'action':'query','format':'json','generator':'search','gsrnamespace':6,'gsrlimit':50,'gsrsearch':f"{q} filetype:{'bitmap' if foto else 'video'} filew:>1279",'prop':'imageinfo','iiprop':'url|size|extmetadata','iiurlwidth':480}
    d=js('https://commons.wikimedia.org/w/api.php?'+Q.urlencode(p)).get('query',{}).get('pages',{})
    for x in sorted(d.values(),key=lambda x:x.get('index',99)):
        i=x['imageinfo'][0];m=i['extmetadata'];l=m.get('LicenseShortName',{}).get('value','')
        if livre(l): yield dict(fonte='Commons',titulo=x['title'][5:],autor=limpa(m.get('Artist',{}).get('value')),lic=l,pag=i['descriptionurl'],url=i['url'],thumb=i.get('thumburl'),w=i['width'],h=i['height'],dur=round(i.get('duration',0)))
def nasa(q,foto,n):
    if foto: return
    for x in js('https://images-api.nasa.gov/search?'+Q.urlencode({'q':q,'media_type':'video'}))['collection']['items'][:n]:
        a=x['data'][0];t=[l['href'] for l in x.get('links',[]) if l.get('render')=='image'or l['href'].endswith('.jpg')]
        yield dict(fonte='NASA',titulo=a['title'],autor=a.get('center','NASA'),lic='NASA (sem endosso; conferir terceiros)',pag='https://images.nasa.gov/details/'+Q.quote(a['nasa_id']),url='nasa:'+a['nasa_id'],thumb=t[0] if t else None,w=0,h=0,dur=0)
def openverse(q,foto,n):
    if not foto: return
    for x in js('https://api.openverse.org/v1/images/?'+Q.urlencode({'q':q,'license':'cc0,pdm,by','page_size':20}))['results']:
        yield dict(fonte='Openverse/'+x['source'],titulo=x['title'] or '',autor=x.get('creator') or '',lic=x['license']+' '+(x.get('license_version')or''),pag=x['foreign_landing_url'],url=x['url'],thumb=x.get('thumbnail'),w=x['width'] or 0,h=x['height'] or 0,dur=0)
def pexels(q,foto,n):
    k=os.environ.get('PEXELS_API_KEY')
    if not k: return
    b='https://api.pexels.com/'+('v1/search?' if foto else 'videos/search?')
    for x in js(b+Q.urlencode({'query':q,'per_page':n,'orientation':'landscape'}),{'Authorization':k})['photos' if foto else 'videos']:
        if foto: yield dict(fonte='Pexels',titulo=x['alt'] or '',autor=x['photographer'],lic='Pexels',pag=x['url'],url=x['src']['original'],thumb=x['src']['medium'],w=x['width'],h=x['height'],dur=0)
        else:
            f=max((f for f in x['video_files'] if (f['width'] or 0)<=1920),key=lambda f:f['width'] or 0)
            yield dict(fonte='Pexels',titulo=x['url'].rstrip('/').split('/')[-1],autor=x['user']['name'],lic='Pexels',pag=x['url'],url=f['link'],thumb=x['image'],w=f['width'],h=f['height'],dur=x['duration'])
def pixabay(q,foto,n):
    k=os.environ.get('PIXABAY_API_KEY')
    if not k: return
    for x in js('https://pixabay.com/api/'+('' if foto else 'videos/')+'?'+Q.urlencode({'key':k,'q':q,'per_page':max(3,n),'safesearch':'true'}))['hits']:
        v=None if foto else x['videos']['large'] if x['videos']['large']['url'] else x['videos']['medium']
        yield dict(fonte='Pixabay',titulo=x['tags'],autor=x['user'],lic='Pixabay',pag=x['pageURL'],url=x['largeImageURL'] if foto else v['url'],thumb=x['webformatURL'] if foto else v.get('thumbnail'),w=x.get('imageWidth') or v['width'],h=x.get('imageHeight') or v['height'],dur=x.get('duration',0))
def busca(q,foto,n):
    from PIL import Image,ImageDraw,ImageFont
    L=[]
    for f in(pexels,pixabay,commons,nasa,openverse):
        try: L+=list(f(q,foto,n))[:n]
        except Exception as e: print('!',f.__name__,e)
    json.dump(dict(q=q,foto=foto,itens=L),open(R+'/busca.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    F=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',20);im=Image.new('RGB',(1600,max(1,-(-len(L)//4))*250))
    for i,x in enumerate(L):
        print(i+1,x['fonte'],x['lic'],f"{x['w']}x{x['h']} {x['dur']}s",x['titulo'][:70],'|',x['autor'][:40]);o=(i%4*400,i//4*250)
        try: t=Image.open(io.BytesIO(get(x['thumb']))).convert('RGB');t.thumbnail((396,222));im.paste(t,o)
        except Exception: pass
        ImageDraw.Draw(im).text((o[0]+4,o[1]+224),f"{i+1} {x['lic'][:24]} {x['dur']}s",font=F,fill='yellow')
    if L: im.save(R+'/busca.jpg',quality=85)
    print(len(L),'itens ->',R+'/busca.jpg')
def baixa(i,pasta):
    b=json.load(open(R+'/busca.json',encoding='utf-8'));x=b['itens'][i-1];u=x['url'];os.makedirs(pasta,exist_ok=True)
    if u.startswith('nasa:'):
        c=[h['href'] for h in js('https://images-api.nasa.gov/asset/'+Q.quote(u[5:]))['collection']['items']]
        u=next((h for k in('~large.mp4','~orig.mp4','~medium.mp4') for h in c if h.endswith(k)),None) or next(h for h in c if h.endswith('.mp4'));u=Q.quote(u.replace('http:','https:'),safe=':/~')
    ext=os.path.splitext(Q.urlparse(u).path)[1] or('.jpg' if b['foto'] else '.mp4')
    nome=re.sub(r'\W+','-',x['titulo'])[:50].strip('-')+ext;f=os.path.join(pasta,nome);open(f,'wb').write(get(u))
    c=os.path.join(pasta,'CREDITOS.csv');novo=not os.path.exists(c)
    cred='' if x['lic'].lower().startswith(('cc0','pdm','public','pexels','pixabay')) else f"{x['titulo']} by {x['autor']}, {x['lic']}, {x['pag']}"
    with open(c,'a',newline='',encoding='utf-8') as o:
        w=csv.writer(o)
        if novo: w.writerow(['arquivo','fonte','autor','licenca','pagina','baixado_em','credito_obrigatorio'])
        w.writerow([nome,x['fonte'],x['autor'],x['lic'],x['pag'],datetime.date.today(),cred])
    print(f,'|',x['lic'],'| credito:',cred or 'nao exige')
if __name__=='__main__':
    a=sys.argv[1:]
    assert livre('CC0') and livre('Public domain') and livre('CC BY 4.0') and livre('by 2.0') and not livre('CC BY-SA 4.0') and not livre('CC BY-NC 2.0') and not livre('') and not livre('by-nd')
    if a and a[0]=='busca': busca(a[1],'--foto' in a,int(a[a.index('--n')+1]) if '--n' in a else 12)
    elif a and a[0]=='baixa': baixa(int(a[1]),a[2])
    else: print(__doc__)
