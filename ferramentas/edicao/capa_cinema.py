"""Capa estilo pôster de filme (1080x1920): título em serifa com gradiente, brilho e sombra suave (sem contorno grosso).
Uso: python capa_cinema.py <arte> <saida.jpg> "O CABELO|DE MAÇÃ" "PARTE 1" "sub opcional" [topo 0.30] [estilo ouro|sangue|gelo] [fonte georgia|times|bahn|impact]
O bloco nunca passa de 75% da altura (zona da legenda e botões do TikTok)."""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

W, H = 1080, 1920
FONTES = {'georgia': 'C:/Windows/Fonts/georgiab.ttf', 'times': 'C:/Windows/Fonts/timesbd.ttf',
          'bahn': 'C:/Windows/Fonts/bahnschrift.ttf', 'impact': 'C:/Windows/Fonts/impact.ttf'}
ESTILOS = {  # topo do gradiente, base, brilho, cor da linha de baixo
    'ouro': ((255, 241, 196), (214, 140, 40), (255, 170, 60), (255, 236, 200)),
    'sangue': ((255, 214, 200), (200, 28, 30), (255, 60, 40), (255, 226, 220)),
    'gelo': ((255, 255, 255), (150, 200, 235), (140, 200, 255), (230, 245, 255)),
}


def fonte(path, txt, tmax, larg, esp):
    t = tmax
    while t > 24:
        f = ImageFont.truetype(path, t)
        if largura(f, txt, esp) <= larg:
            return f
        t -= 2
    return ImageFont.truetype(path, t)


def largura(f, txt, esp):
    return sum(f.getlength(ch) for ch in txt) + esp * (len(txt) - 1)


def linha(txt, f, esp, c1, c2):
    """devolve (máscara L, imagem RGB do gradiente) de uma linha com espaçamento entre letras"""
    a, b, c, e = f.getbbox('ÁgjÇ' + txt)
    h = e - b + 20; w = int(largura(f, txt, esp)) + 20
    m = Image.new('L', (w, h)); d = ImageDraw.Draw(m); x = 10
    for ch in txt:
        d.text((x, 10 - b), ch, font=f, fill=255); x += f.getlength(ch) + esp
    g = Image.new('RGB', (1, h))
    for y in range(h):
        k = y / (h - 1); g.putpixel((0, y), tuple(int(c1[i] + (c2[i] - c1[i]) * k) for i in range(3)))
    return m, g.resize((w, h))


def capa(arte, saida, titulo, parte='', sub='', topo='0.30', estilo='ouro', fnt='georgia'):
    c1, c2, glow, cl = ESTILOS[estilo]; path = FONTES[fnt]; topo = float(topo)
    im = Image.open(arte).convert('RGB'); s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x0, y0 = (im.width - W) // 2, (im.height - H) // 2; im = im.crop((x0, y0, x0 + W, y0 + H))
    blocos = []
    for i, t in enumerate(titulo.split('|')):
        f = fonte(path, t, 150 if i == 0 else 190, W * 0.84, 6)
        blocos.append((*linha(t, f, 6, c1, c2), 'tit'))
    if parte:
        f = fonte(path, parte, 58, W * 0.6, 18); blocos.append((*linha(parte, f, 18, cl, cl), 'parte'))
    if sub:
        f = fonte(FONTES['bahn'], sub.upper(), 40, W * 0.8, 8); blocos.append((*linha(sub.upper(), f, 8, cl, cl), 'sub'))
    alt = sum(m.height for m, _, _ in blocos) - 14 * (len(blocos) - 1) + 30
    y = int(H * topo); assert y + alt <= H * 0.75, f'título passa de 75% ({(y + alt) / H:.0%}): baixe o topo ou encurte'
    # escurece a faixa do título pra leitura
    fx = Image.new('L', (W, H)); ImageDraw.Draw(fx).rectangle((0, y - 60, W, y + alt + 40), fill=120)
    im = Image.composite(Image.new('RGB', (W, H)), im, fx.filter(ImageFilter.GaussianBlur(70)))
    for m, g, tipo in blocos:
        x = (W - m.width) // 2
        if tipo == 'parte':  # traços dos lados
            dd = ImageDraw.Draw(im); yy = y + m.height // 2
            dd.line((x - 90, yy, x - 18, yy), fill=cl, width=3); dd.line((x + m.width + 18, yy, x + m.width + 90, yy), fill=cl, width=3)
        sh = Image.new('L', (W, H)); sh.paste(m, (x + 4, y + 10)); im = Image.composite(Image.new('RGB', (W, H)), im, sh.filter(ImageFilter.GaussianBlur(12)).point(lambda v: v * .85))
        gl = Image.new('L', (W, H)); gl.paste(m, (x, y))
        if tipo == 'tit':
            im = ImageChops.add(im, Image.composite(Image.new('RGB', (W, H), glow), Image.new('RGB', (W, H)), gl.filter(ImageFilter.GaussianBlur(26)).point(lambda v: v * .55)))
        cam = Image.new('RGB', (W, H)); cam.paste(g, (x, y)); im = Image.composite(cam, im, gl)
        y += m.height + (6 if tipo == 'tit' else 18)
    im.save(saida, quality=94); print('ok', saida)


if __name__ == '__main__':
    capa(*sys.argv[1:9])
