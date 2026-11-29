# usage: python scripts/perfil_prancha.py <pasta_com_perfil_X.png> <saida.jpg>
# Prancha de leitura da foto de perfil: cada variação recortada em CÍRCULO em 400, 98 e 48 px (como o YouTube/TikTok
# mostram), sobre fundo claro e escuro (o app tem os dois temas). Reduz com LANCZOS a partir do 1080.
import sys, os
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
names = [n for n in ("A", "B", "C") if os.path.exists(os.path.join(src, f"perfil_{n}.png"))]
SIZES = (400, 98, 48)

def circ(im, s):
    r = im.resize((s * 4, s * 4), Image.LANCZOS)
    m = Image.new("L", (s * 4, s * 4), 0); ImageDraw.Draw(m).ellipse((0, 0, s * 4 - 1, s * 4 - 1), fill=255)
    c = Image.new("RGBA", (s * 4, s * 4)); c.paste(r, (0, 0), m)
    return c.resize((s, s), Image.LANCZOS)

try: font = ImageFont.truetype("arialbd.ttf", 26); small = ImageFont.truetype("arial.ttf", 18)
except OSError: font = small = ImageFont.load_default()
colw, rowh, pad = 640, 470, 30
W, H = pad + colw * len(names), 70 + rowh
sheet = Image.new("RGB", (W, H), (238, 236, 232)); d = ImageDraw.Draw(sheet)
d.text((pad, 20), "Foto de perfil CANAL_A: leitura em 400 / 98 / 48 px (fundo claro e escuro)", fill=(20, 18, 14), font=font)
for i, n in enumerate(names):
    im = Image.open(os.path.join(src, f"perfil_{n}.png")).convert("RGBA")
    x0, y0 = pad + i * colw, 70
    d.text((x0, y0), f"Variação {n}", fill=(20, 18, 14), font=font)
    sheet.paste(circ(im, 400), (x0, y0 + 40), circ(im, 400))
    # pequenos: claro em cima, escuro embaixo
    bx = x0 + 420
    d.rectangle((bx - 8, y0 + 40, bx + 190, y0 + 230), fill=(255, 255, 255))
    d.rectangle((bx - 8, y0 + 240, bx + 190, y0 + 440), fill=(15, 15, 15))
    for k, (yy, txt) in enumerate(((y0 + 50, (90, 90, 90)), (y0 + 250, (200, 200, 200)))):
        c98, c48 = circ(im, 98), circ(im, 48)
        sheet.paste(c98, (bx, yy), c98); d.text((bx, yy + 104), "98 px", fill=txt, font=small)
        sheet.paste(c48, (bx + 120, yy + 25), c48); d.text((bx + 116, yy + 104), "48 px", fill=txt, font=small)
sheet.save(out, quality=92)
print("ok", out, sheet.size)
