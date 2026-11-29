"""Thumb dos Shorts: arte de IA (9:16) + texto grande com contorno no topo.
Uso: python thumb_texto.py arte.png saida.jpg "LINHA 1|LINHA 2" [linha_amarela=1] [b = texto embaixo | c = texto no meio, dentro do recorte quadrado que o YouTube mostra no feed]
A linha de índice `linha_amarela` (0-based) sai em amarelo; as outras, brancas."""
import sys
from PIL import Image, ImageDraw, ImageFont

arte, out, texto = sys.argv[1:4]
hot = int(sys.argv[4]) if len(sys.argv) > 4 else 1
modo = sys.argv[5] if len(sys.argv) > 5 else ""
baixo = modo == "b"; meio = modo == "c"
Y_MEIO = 470  # o recorte 1:1 do feed vai de y=420 a 1500
W, H = 1080, 1920
im = Image.open(arte).convert("RGB")
s = max(W / im.width, H / im.height)
im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
im = im.crop(((im.width - W) // 2, (im.height - H) // 2, (im.width - W) // 2 + W, (im.height - H) // 2 + H))
# escurece o topo pra o texto saltar
sh = Image.new("L", (W, H), 0); d = ImageDraw.Draw(sh)
if meio:  # faixa escura suave atrás do bloco de texto
    for y in range(Y_MEIO - 160, Y_MEIO + 560): v = int(140 * max(0, 1 - abs(y - (Y_MEIO + 200)) / 360) ** 0.8); d.line([(0, y), (W, y)], fill=v)
else:
    for y in range(620): v = int(150 * (1 - y / 620) ** 1.4); d.line([(0, H - 1 - y if baixo else y), (W, H - 1 - y if baixo else y)], fill=v)
im = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, sh)
d = ImageDraw.Draw(im)
linhas = texto.split("|"); y = H - 90 - 3 * 190 if baixo else (Y_MEIO if meio else 90)
for i, t in enumerate(linhas):
    size = 170
    while True:
        f = ImageFont.truetype("C:/Windows/Fonts/ariblk.ttf", size)
        b = d.textbbox((0, 0), t, font=f, stroke_width=16)
        if b[2] - b[0] <= W - 70 or size <= 60: break
        size -= 6
    x = (W - (b[2] - b[0])) // 2 - b[0]
    d.text((x, y), t, font=f, fill=(255, 216, 74) if i == hot else (255, 255, 255), stroke_width=16, stroke_fill=(17, 17, 17))
    y += (b[3] - b[1]) + 22
im.save(out, quality=92)
print(out)
