"""O Cabelo de Maçã · P1 v2 (26/11). Molde = gera_ep da v1, clipes Video2_*.
Rodar da pasta EP01-v2:  python edicao/gera_ep.py && python edicao/montar.py edicao/ep01.json"""
import json, sys
sys.path.insert(0, 'edicao')
import montar as m
import voz

WORDS = 'edicao/qa/words.json'
W = json.load(open(WORDS, encoding='utf-8'))
V = 1.12


def S(n, texto, **k):
    clip = f'Video2_{n}'
    sg = dict(clip=clip, texto=texto, **k)
    if not texto:
        return sg
    path = f'clipes/{clip}.mp4'
    ws = m.fix_words(W[clip + '.mp4'], path)
    tr = voz.trechos(path)
    w0, fim_w = ws[0]['s'], W[clip + '.mp4'][-1]['e']
    fala = [t for t in tr if t[1] > w0 and t[0] < fim_w] or [(w0, fim_w)]
    if 'in' not in sg:
        sg['in'] = round(max(0.0, max(fala[0][0], w0 - 0.38) - 0.07), 2)
    if 'out' not in sg:
        sg['out'] = round(min(fala[-1][1], fim_w + 0.3) + 0.1, 2)
    if 'cortes' not in sg:
        c = [[round(x[1] + 0.13, 2), round(y[0] - 0.1, 2)] for x, y in zip(fala, fala[1:])
             if y[0] - x[1] > 0.45 and x[1] > sg['in'] and y[0] < sg['out']]
        if c:
            sg['cortes'] = c
    return sg


Z = lambda z, ax=0.5, ay=0.3, cresce=0.08: dict(desde=z, to=round(z + cresce, 2), ax=ax, ay=ay)
sfx = lambda sid, db=-12, **k: dict(id=sid, db=db, **k)

segs = [
    S('00', '', **{'in': 0.0, 'out': 0.03}),                                              # capa (1 quadro)
    S('00a', '', **{'in': 0.3, 'out': 5.6}, ganho_max=-40,                               # morde dormindo; Omni inventou "woohoo": mudo
      sfx=[sfx('asset:pop-numero', -12, at=2.3), sfx('synth:ploft', -14, at=2.4)]),
    S('01', 'Hmm… maçãzinha…', **{'in': 0.0}, out=4.0, cortes=[],
      sfx=[sfx('lib:sucesso/level-up-magico', -16, at=0.4)]),                             # vira pepino na tela
    S('02', 'Que que tá acontecendo?!'),
    S('03', 'Comi seu cabelo sem querer!', zoom=Z(1.0, cresce=0.06)),
    S('04', 'Lindo… mas eu te amava feinho, meu chuchu.', cortes=[]),
    S('05', 'Uma mordida… e ela ainda tem doze.', cortes=[]),
    S('06', 'Ai, que enjoo… só uma pra melhorar.', cortes=[]),
    S('07', 'Essa NÃO! A sua você nunca come! Por quê? Porque você murcha de vez, amor.',
      sfx=[sfx('asset:whoosh-1', -15, at=0.0)]),
    S('08', '', **{'in': 0.4, 'out': 2.6}, ganho_max=-6),                                # medo dele no espelho
    S('09', 'Chuchu?! Ontem tu era o mais feio da rua! Hoje eu sou o produto, Jaca.', zoom=Z(1.0, cresce=0.05)),
    S('10', 'Amor, uma só, pra vizinha. Cresce de novo, juro!'),
    S('11', 'Só uma, hein, meu chuchu.'),
    S('12', '', **{'in': 0.3, 'out': 2.8}, ganho_max=2),                                 # tchik (som do próprio clipe)
    S('13', 'Ah… era só não comer o talinho.', **{'in': 0.3}, out=4.8, cortes=[]),
    S('14', 'Eu tô LINDA, GENTE! Foi a maçã da Maçã!',
      sfx=[sfx('lib:sucesso/level-up-magico', -16, at=0.3)]),
    S('15', 'Olha a beleza! Uma mordida, um rosto novo!', sfx=[sfx('lib:sucesso/moeda-coletar', -16, at=0.4)]),
    S('16', 'Chuchu… era só uma. E não tá crescendo…', cortes=[]),
    S('17', 'E se ela comer uma? Eu fico feia de novo? Desfaz tudo. Eu volto a ser chuchu… e você, espinhenta.',
      sfx=[sfx('asset:sub-drop', -14, word=10)]),
    S('18', '', **{'in': 0.3, 'out': 3.2}, ganho_max=-40),                               # choque dela, mudo
    S('19', 'E ela murcha de vez? Inventei. Quando acabar, a gente some. Careca, é maçã de sacolão.'),
    S('20', '…maçã de sacolão.', cortes=[]),
    S('21', 'Só mais uma, amor. A última.'),
    S('22', 'Eu te amei feinho. E você me vendeu.', cortes=[], zoom=Z(1.0, cresce=0.1)),
    S('23', 'Não! Ninguém sabe o que acontece com você! Então volta a ser feinho.'),
    S('24', 'NÃO!', **{'in': 0.0}, out=4.0, cortes=[], sfx=[sfx('asset:sub-drop', -12, at=0.6)]),
]
idx = {sg['clip']: i for i, sg in enumerate(segs)}
cfg = {
    'titulo': 'O Cabelo de Maçã · P1 v2', 'clips_dir': 'clipes', 'words': WORDS,
    'saida': 'final/EP01.mp4', 'saida_publer': 'final/EP01-leve.mp4', 'pad_in': 0.08, 'pad_out': 0.08,
    'velocidade': V, 'velocidade_desde': 1,
    'palavras_chave': ['cabelo', 'maçãzinha', 'feinho', 'chuchu', 'doze', 'murcha', 'nunca', 'feio', 'produto',
                       'juro', 'talinho', 'linda', 'beleza', 'crescendo', 'desfaz', 'espinhenta', 'inventei', 'some',
                       'careca', 'sacolão', 'última', 'vendeu', 'não'],
    'texto_topo': [{'texto': 'ELE COMEU O CABELO DELA', 'de': 0.035, 'ate_saida': 4.0, 'y': 200, 'fs': 66}],
    'final': {'texto': 'COMENTE|PARTE 2', 'dur': 2.4, 'passo': 0.08, 'db_tecla': -13, 'sfx': [],
              'fundo': 'edicao/fundo_final.png', 'quebra': True},
    'marca': '@CANAL_B',
    'sfx_dirs': {'lib': '<PASTA_ESTUDIO>/biblioteca/sfx', 'asset': '<PASTA_DO_PROJETO>/assets/sfx', 'synth': 'edicao/sfx'},
    'musica': {'path': '<PASTA_DO_PROJETO>/assets/music/frutas/frutas-loop-140s.wav',
               'drop': 0.0, 'alinhar_seg': 1, 'db': -22, 'ratio': 4, 'thr': 0.03,
               'troca': {'path': '<PASTA_DO_PROJETO>/assets/music/ese/002-primeiro-rosto/a2/sombria-parte2.wav',
                         'seg': idx['Video2_16'], 'drop': 26.0, 'db': -22, 'respiro': 0.5,
                         'silencios': [{'seg': idx['Video2_22'], 'antes': 0.5, 'volta': 0.0}]}},
    'estilo': 'simples',
    'segmentos': segs,
}
json.dump(cfg, open('edicao/ep01.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
tot = sum(s.get('out', 0) - s.get('in', 0) - sum(b - a for a, b in s.get('cortes', [])) for s in segs)
for i, s in enumerate(segs):
    print(i, s['clip'], s.get('in'), s.get('out'), s.get('cortes', ''))
print(f'corpo ~{tot:.1f} s -> {tot / V:.1f} s a {V}x; com a tela final ~{tot / V + 2.4:.1f} s')
