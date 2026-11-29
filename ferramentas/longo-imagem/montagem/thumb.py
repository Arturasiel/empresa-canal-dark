from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
B='<PASTA_DO_PROJETO>/CANAIS/CANAL_C/videos/01-crocodile/montagem/'
im=Image.open(B+'thumb_base.png').convert('RGB').crop((150,0,1830,945)).resize((1280,720),Image.LANCZOS)
# clareia e esquenta o crocodilo pequeno
m=Image.new('L',im.size,0);ImageDraw.Draw(m).ellipse((90,470,1120,740),fill=255);m=m.filter(ImageFilter.GaussianBlur(50))
w=ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(1.75)).enhance(1.5)
im=Image.composite(w,im,m)
# brasa na nevoa
g=Image.new('RGB',im.size,(255,90,10));m=Image.new('L',im.size,0);ImageDraw.Draw(m).ellipse((-200,120,520,520),fill=120);m=m.filter(ImageFilter.GaussianBlur(90))
im=Image.composite(Image.blend(im,g,.45),im,m)
# olho aceso do gigante
e=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(e);cx,cy=497,158
for r,a in((46,50),(30,90),(19,150)): d.ellipse((cx-r*1.3,cy-r,cx+r*1.3,cy+r),fill=(255,100,10,a))
e=e.filter(ImageFilter.GaussianBlur(9));im.paste(e,(0,0),e)
d=ImageDraw.Draw(im);d.ellipse((cx-19,cy-11,cx+19,cy+11),fill=(255,176,40));d.ellipse((cx-4,cy-11,cx+4,cy+11),fill=(20,5,0))
f=ImageFont.truetype('C:/Windows/Fonts/impact.ttf',150);f2=ImageFont.truetype('C:/Windows/Fonts/impact.ttf',176)
def tx(x,y,s,f,c): d.text((x+5,y+7),s,font=f,fill=(0,0,0));d.text((x,y),s,font=f,fill=c,stroke_width=8,stroke_fill=(0,0,0))
f=ImageFont.truetype('C:/Windows/Fonts/impact.ttf',138)
tx(600,205,'TOO',f,'white');tx(850,205,'SMALL?',f,(255,44,24))
im.save(B+'thumb-A.jpg',quality=93)
