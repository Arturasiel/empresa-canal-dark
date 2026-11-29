# Direção de arte 3D (nível RicksClips) · regras medidas

Benchmark: `src/videos/replica20/world_art.ts` (P2 drive-thru do banco, P4 prédio "THE ONE"). Lado a lado em `testes/treino-3d/arte_vs_ref.mp4` (antes | arte nova | referência) e `arte_vs_ref.jpg`.
Por que existe: a réplica 20 batia tempo e câmera, mas o mundo era caixa + cor chapada. As métricas de vida não medem arte, então `scripts/detalhe.py` passou a medir.

## 1. Densidade do cenário (por plano)
- **3 camadas sempre**:
  - 1º plano: algo cortado pela borda (quiosque, retrovisor, volante, grade, planta);
  - meio: personagem + 4–8 props que contam a história (dinheiro, cheque, tubo com cápsula, dados pendurados);
  - fundo: arquitetura com detalhe (pilastras, letreiro, cartazes, janela com gente) + céu com nuvens/palmeiras.
- **Plano aberto: 25–40 objetos distintos. Close: 8–15**, e o fundo do close fica mais calmo (desfoque `cInf` 20–26). No close, a referência é **mais limpa** que o aberto: não encha.
- Objeto modelado > textura chapada: borda real gera contorno do InkPass. Use montantes, beirais, frisos, rodapés, pilastras e moldura de janela como caixas finas (0,06–0,2 m).
- **Pilhas de objeto iguais encostadas** (dinheiro, livros, moedas) como bloco único com textura de lado. 50 caixas soltas viram ruído de nanquim: o ink do P2 subiu 40 % assim.
- Dado do roteiro vira objeto do mundo (placar de LED, andares numerados, cheque legível).

## 2. Textura (`src/lib/paint/`)
Toda superfície grande leva:
1. gradiente vertical de luz (`vgrad`, claro em cima);
2. variação por peça (`jit`);
3. desgaste nas bordas + manchas (`wear`) e sujeira escorrendo (`grime`);
4. traço fino nos encaixes, em tom escuro da própria cor e **não preto puro**: vidro `#1d3a44`, dinheiro `#5a7a4a`.

Funções prontas:
- `wallTex` (rodapé, lambri, faixa, painéis), `woodTex`, `tileTex`, `brickTex`, `fabricTex`, `stuccoTex`, `asphaltTex`, `sidewalkTex`;
- `glassTex` (grade de vidro com reflexo diagonal), `signTex` (letreiro com contorno e sombra), `posterTex`, `awningTex` (toldo listrado com recorte), `moneyTex`, `cloudTex`.

Regras de uso:
- `SOFT = 0.5`: desfoque leve depois de pintar. A referência é guache macio. Acima de 1 perde borda (`edge` −20 %).
- Use `tbox()` (UV em metros) para a textura não esticar.
- Céu: esfera `BackSide` em gradiente, **raio menor que a distância até o cenário vizinho** (sets a 400 m: céu ≤ 380 m). Com 900 m, o céu do vizinho cobria o de P4 e ele ficou bege.

## 3. Paleta
Amostre 6–10 cores dos quadros da referência e guarde num `PAL` no topo do arquivo do cenário. Use `python` + `cv2`, média 7x7 em pontos escolhidos. Ponto solto erra, então confira na prancha.

Ref 20:
- céu `#5f9fd2→#cfe4ee` (dia) e `#3f74c0` (topo, P4);
- creme `#f1dcb8`, terracota `#c9775a`, teal `#3fa9a5`/`#2a7f80`;
- salmão do carro `#ec9d80`, mostarda `#edb53f`, dinheiro `#8fbf7c`, areia `#d8b68c`, tijolo `#c8826a`, dourado `#e8b04a`, vidro `#3fa2b0`.

Uma cor de destaque quente por plano (laranja do letreiro, dourado da faixa) contra a base fria (teal/azul).

## 4. Cartão de personagem (padrão de detalhe, `cast.ts` + `lib/card.ts`)
- Rosto com sombreado radial: luz em cima à esquerda, forma escura embaixo à direita, AO sob a linha do cabelo, bochecha rosada 18 %.
- Cabelo com volume: faixa de brilho + 3–4 fios.
- Roupa com gradiente lateral + 3 dobras (axila, cintura).
- Suor = gota com gradiente + brilho branco.
- **Contorno externo grosso por cima do sombreado.** No close de tele (fov < 15°), `olk ≈ 1.2` (`Pen.k`). A referência usa contorno de personagem **mais grosso** que o do mundo, nunca mais fino.

## 5. Enquadramento
- Beat de atuação: **cabeça ≥ 25–30 % da altura do quadro**. Ref P2 close: cabeça ≈ 27 % da altura, rosto ≈ 42 % da largura.
- Aberto: o objeto-dado (placar) no terço superior, o personagem visível no terço inferior.
- Para chegar no enquadramento, **mude a base da câmera** (`base: still(pos, look, fov)`) e mantenha as curvas medidas: os movimentos são deltas e a correlação de câmera não muda.
  - Faça a conta antes: altura do quadro na distância d = 2·d·tan(fov/2); largura = altura·9/16.

## 6. Assets CC0 (`public/assets/`, catálogo `public/assets/CATALOGO.md`)
- Kits Kenney (CC0): car, city commercial/suburban/roads, furniture, food, nature. São 7 packs, ~23 MB, 685 modelos.
- No componente: `useKit(LISTA)` segura o render até carregar. Depois, `place("kenney-car-kit/police", grupo, { pos, rotY, scale, tint })`, que troca os materiais por `twoTone` e deixa o contorno com o InkPass.
- Bom para **fundo e meio-fundo**: carros, cidade baixa, postes, cactos, vasos, móveis.
- Herói e props de história são **modelados em código** com textura pintada: o carro salmão, o prédio, o quiosque. O Kenney é genérico e com cara de jogo.
- Paleta do Kenney: passe `tint` (multiplica) ou uma função de troca de cor.
- Para baixar mais: `https://kenney.nl/download-link/<hex("assets/<slug>")>` dá o link assinado (precisa de User-Agent de navegador). Outra fonte é poly.pizza/Quaternius (CC0). Registre sempre no CATALOGO.

## 7. Métricas de detalhe (`scripts/detalhe.py`)
```
python estudio-3d/scripts/detalhe.py NOSSO.mp4 --yt --shots 0,108,300,... --json nosso.json
python estudio-3d/scripts/detalhe.py REF.mp4 --shots ... --json ref.json
python estudio-3d/scripts/detalhe.py --compare ref.json nosso.json
```
- `--yt` é obrigatório no nosso render: recodifica como a referência chega do YouTube (608x1080, ~850 kbps). Sem isso, ink, tex e reg saem inflados.

Faixas (por plano, contra a referência do mesmo tipo de plano):

| métrica | o que é | ref 20 (P2 / P4) | aceitável |
|---|---|---|---|
| edge % | pixels de borda Canny | 5,6 / 8,4 | ±20 % da ref; absoluto 5–9 |
| ink % | traço escuro fino (< 5 px a 540) | 1,6 / 1,7 | 0,8–1,4× ref |
| cent bits | entropia de cor 8x8x8 | 5,2 / 5,6 | ≥ ref −5 % (≥ 5,0) |
| reg | regiões de cor ≥ 0,02 % (270x480) | 245 / 297 | 0,8–1,4× ref |
| tex | DoG σ1,2–3 longe de borda (pintura) | 0,41 / 0,50 | ≤ 2× ref (indicativa: o grão e o desfoque mexem nela) |
| face % | maior rosto claro redondo com olhos | — | **não confiável** (rosto cortado/tingido falha). Meça a cabeça na prancha: ≥ 25 % da altura no beat |

- Antes da arte nova (réplica v3, P2 / P4): edge 2,3 / 2,1, cent 4,0 / 3,4, reg 135 / 266.
- Roy 3D (produção, sem `--yt`): edge 3,0, cent 4,0, reg 196.
- **Abaixo de edge 4 e cent 4,5 = "mundo pobre". Não entregue.**

## 8. Custo por vídeo novo
Com a biblioteca pronta:
- cenário aberto com densidade de referência: ~3–4 h de código (2 iterações de prancha);
- close: ~1–2 h;
- cartão de personagem novo no padrão: ~2 h.

Para um Short de 10 planos: 1,5–2,5 dias de arte, mais o tempo de câmera e atuação que já existia. Reaproveite cenários entre vídeos: carro, prédio e banco são parametrizáveis.

## 9. FLUIDEZ (04/11/2026) — movimento sem tique (vale junto com vida e detalhe)
Medida: `python scripts/fluidez.py video.mp4 --label x --out pasta` (na raiz do projeto) e `--compare`. Regras e números completos em `referencias/ricks-clips/LIVRO-DE-REGRAS-v2.md` §6 e `testes/treino-3d/FLUIDEZ.md`.
- **Reprova**: degraus/s > 40, jerk câm > 1,5 (fora de ação), tremor câm > 30 %, mais de 3 chicotes, luz viva < 40 %.
- **Atuação**: `performS` (beat por frase, ease 12 q, braços 3 q atrasados) e `keyedS` (ease 8 q). Pose em 1 q só em impacto raro.
- **Ambiente sempre vivo** (`lib/fluid.ts`): incenso (`incense`), poeira na luz (`motes`), raios de janela (`ray`), poças de luz quente (`pool`/`moonPool`), sombra projetada dos personagens que treme com a chama (`castShadow`, automático no mundo v4), luz que respira (uLitCol ±8 %). Chama, bandeira, lanterna e galope em ruído contínuo (chave de textura quantizada fina), nunca em 3–4 estados.
- **Luz e sombra**: cada plano com 1 fonte quente que mexe (chama/lanterna) + 1 fria fixa (luar/janela) e sombra no chão sob todo personagem; gradiente de luz no chão (poça) em vez de chão chapado.
