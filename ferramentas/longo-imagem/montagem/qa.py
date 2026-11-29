import sys,subprocess as S,io
from PIL import Image,ImageDraw,ImageFont
C='<PASTA_DO_PROJETO>/CANAIS/CANAL_C/videos/01-crocodile/flow/clipes/'
ids=sys.argv[2:];W,H=384,216;F=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',30)
cols=2;rows=(len(ids)+1)//2;im=Image.new('RGB',(W*3*cols+10,H*rows))
for i,d in enumerate(ids):
    for k,t in enumerate((0.1,4,7.7)):
        b=S.run(['ffmpeg','-v','error','-ss',str(t),'-i',C+d+'.mp4','-frames:v','1','-vf',f'scale={W}:{H}','-f','image2pipe','-c:v','png','-'],capture_output=True).stdout
        if b: im.paste(Image.open(io.BytesIO(b)),((i%2)*(W*3+10)+k*W,i//2*H))
    ImageDraw.Draw(im).text(((i%2)*(W*3+10)+6,i//2*H+4),d,fill='yellow',font=F,stroke_width=2,stroke_fill='black')
im.save(C+sys.argv[1],quality=85)
