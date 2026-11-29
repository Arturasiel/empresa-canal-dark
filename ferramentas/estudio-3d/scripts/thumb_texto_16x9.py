"""Thumb do LONGO (16:9, 1280x720): arte de IA + texto grande com contorno grosso num lado.
Cópia adaptada de thumb_texto.py (o original, 9:16, não muda).
Uso: python thumb_texto_16x9.py arte.png saida.jpg "LINHA 1|LINHA 2" [linha_destaque=0] [lado=e|d] [cor=amarelo|verde|vermelho] [largura] [topo]
- lado: e = texto à esquerda (personagem à direita), d = texto à direita.
- [largura=0.46] fração da largura para o texto; [topo] = bloco no topo (quando o lado tem outro elemento no meio).
- A linha de índice `linha_destaque` (0-based) sai na cor escolhida; as outras, brancas.
- Cada linha é ajustada para caber em ~46% da largura; a linha de destaque sai maior.
Salva JPG < 2 MB (baixa a qualidade se precisar)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

arte, out, texto = sys.argv[1:4]
hot = int(sys.argv[4]) if len(sys.argv) > 4 else 0
lado = sys.argv[5] if len(sys.argv) > 5 else "e"
cor = {"amarelo": (255, 216, 74), "verde": (90, 255, 120), "vermelho": (255, 70, 60)}[sys.argv[6] if len(sys.argv) > 6 else "amarelo"]
W, H = 1280, 720
FONTE = "C:/Windows/Fonts/ariblk.ttf"
MARG = 46
LARG = int(W * (float(sys.argv[7]) if len(sys.argv) > 7 else 0.46))
TOPO = len(sys.argv) > 8 and sys.argv[8] == "topo"  # bloco de texto colado no topo em vez de centrado

im = Image.open(arte).convert("RGB")
s = max(W / im.width, H / im.height)
im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
im = im.crop(((im.width - W) // 2, (im.height - H) // 2, (im.width - W) // 2 + W, (im.height - H) // 2 + H))

# escurece o lado do texto (degradê horizontal) pra ele saltar
sh = Image.new("L", (W, H), 0); d = ImageDraw.Draw(sh)
for x in range(int(W * 0.55)):
    v = int(165 * (1 - x / (W * 0.55)) ** 1.3)
    xx = x if lado == "e" else W - 1 - x
    d.line([(xx, 0), (xx, H)], fill=v)
im = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, sh)
d = ImageDraw.Draw(im)

linhas = texto.split("|")
blocos = []
for i, t in enumerate(linhas):
    size = 190 if i == hot else 120
    st = 14 if i == hot else 11
    while True:
        f = ImageFont.truetype(FONTE, size)
        b = d.textbbox((0, 0), t, font=f, stroke_width=st)
        if b[2] - b[0] <= LARG or size <= 50: break
        size -= 4
    blocos.append((t, f, b, st, i == hot))
GAP = 14
total = sum(b[3] - b[1] for _, _, b, _, _ in blocos) + GAP * (len(blocos) - 1)
y = 34 if TOPO else (H - total) // 2
for t, f, b, st, quente in blocos:
    w = b[2] - b[0]
    if t in ("v", "^"):  # linha "v"/"^" = seta para baixo/cima desenhada (a fonte não tem "↓/↑")
        ah = b[3] - b[1]; cx = (MARG + LARG // 4) if lado == "e" else (W - MARG - LARG // 4)
        pts = [(cx - 22, y), (cx + 22, y), (cx + 22, y + ah * 0.45), (cx + 50, y + ah * 0.45), (cx, y + ah), (cx - 50, y + ah * 0.45), (cx - 22, y + ah * 0.45)]
        if t == "^": pts = [(px, 2 * y + ah - py) for px, py in pts]
        d.polygon([(px + 6, py + 6) for px, py in pts], fill=(0, 0, 0))
        d.polygon(pts, fill=cor, outline=(17, 17, 17), width=8)
        y += ah + GAP; continue
    x = (MARG if lado == "e" else W - MARG - w) - b[0]
    # sombra dura pra dar peso
    d.text((x + 7, y - b[1] + 7), t, font=f, fill=(0, 0, 0), stroke_width=st, stroke_fill=(0, 0, 0))
    d.text((x, y - b[1]), t, font=f, fill=cor if quente else (255, 255, 255), stroke_width=st, stroke_fill=(17, 17, 17))
    y += (b[3] - b[1]) + GAP

q = 92
while True:
    im.save(out, quality=q, optimize=True)
    if os.path.getsize(out) < 2 * 1024 * 1024 or q <= 60: break
    q -= 6
print(out, os.path.getsize(out) // 1024, "KB")
