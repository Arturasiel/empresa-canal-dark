# Estudo: personagem-fruta, sheet novo e encaixe entre planos (Íris, 26/11/2026)

Pedido: o dono achou "O Cabelo de Maçã" EP01 mal construído e feio perto das novelinhas que viralizam. Estudo feito só com o que já estava no disco, sem gerar nada e sem gastar crédito.

**Fontes lidas:**
- **Nosso episódio:** `cabelo-de-maca/EP01/final/prancha.jpg` (1 quadro a cada 2 s), `CHROME-OPERACAO.md` (prompts das sheets T1–T5) e `PROMPT-1-SHEETS.txt`.
- **Referências:** pranchas de `00-referencias/concorrentes-2026-11-18/an/` (dp1 4,1 mi, dp3 3,2 mi, nd1 3,8 mi), `iafrutinhas77/an/01_2.7M`, `frutas-virais/v1/grade.jpg`, `ANALISE-06`, `teste-gente-fruta-2026-11-18/TESTE.md`.
- **Nossos aprovados:** `01-series/22 O OVO DE OURO/EP01/final/v4/prancha.jpg` e `23 O PAO DE QUEIJO/EP01/final/prancha.jpg`.

**Limites da leitura:**
- Todo .mp4 de `00-referencias` já tem prancha ou folha, então não falta extrair nenhuma.
- **As sheets do Cabelo de Maçã não estão no disco** (ficaram só no Flow). O diagnóstico das sheets veio dos prompts e de como os personagens saíram na prancha. Daqui pra frente, baixar as sheets pra `EP01/sheets/`.
- A prancha mostra 1 quadro a cada 2 s, então os tempos abaixo são aproximados.

---

## 1. Como os virais constroem o personagem-fruta × o nosso

### 1.1 O que os virais fazem (5 regras que aparecem em todos)
| # | Regra | Onde ver |
|---|---|---|
| V1 | **A pele do rosto É a casca.** Cor e textura da fruta passam pela testa, bochecha e queixo, sem "buraco" de rosto humano. O rosto é esculpido na fruta. | dp1: o abacate tem a casca rugosa no rosto inteiro, a cacau tem os sulcos da fruta na pele do rosto. Pão de Queijo: as manchas de queijo e a crosta passam por cima das bochechas. dp3: o coco seco tem fibra no rosto. |
| V2 | **Cabeça com proporção de cabeça de desenho:** larga, com queixo, maçã do rosto e mandíbula. A forma da fruta vira só a silhueta (topo alongado, gomos, cabinho). A cabeça nunca é mais fina que o pescoço. | iafrutinhas 01: o pepino Paulão tem cabeça de homem com casca de pepino, não um cilindro. dp3: o limão de terno é uma bola com mandíbula. |
| V3 | **Mesma cor da cabeça ao pé:** pescoço, braços, mãos e pernas com a cor da fruta (ou um tom vizinho). O pescoço sai da gola, curto e grosso, com a mesma textura. | iafrutinhas 01: tomate e morango vermelhos inteiros, coco marrom inteiro. dp1: o abacate com os braços verde-escuros rugosos. |
| V4 | **O "cabelo" é parte da fruta:** folha, coroa, cacho, cabinho. Quando há cabelo humano, a pele do rosto continua sendo da fruta. | dp1: a uva tem cabelo de cacho com folha, e a cacau tem cabelo humano com a pele de cacau. dp3: o tomate tem os gomos como cabelo e a coroa verde. |
| V5 | **A roupa diz quem é e muda com o estado.** | dp3: regata limpa → regata rasgada → terno. dp1: polo xadrez = pobre, corrente de ouro = rico. |

**A transformação viral muda a silhueta, não só o tom.** Exemplo no dp3 (`dp3_3.2M_1104/prancha_01.jpg`, quadros 1–9): o coco verde, liso, brilhante e forte vira o coco seco, que muda em quase tudo:
- cor: marrom fosco;
- textura: fibra;
- corpo: magro, com costela;
- postura: curvada;
- olhos: fundos;
- roupa: rasgada e manchada.

Dá pra reconhecer até em miniatura. A pitanga vira "tomate" com outra forma de cabeça (gomos e coroa).

### 1.2 O nosso (prancha do Cabelo de Maçã)
| Personagem | O que saiu | Qual regra quebrou | Causa no prompt |
|---|---|---|---|
| **Jaca** (30–48 s) | Mulher de pele pêssego e rosto humano, dentro de uma jaca que parece capuz ou capacete. As mãos são verdes e o rosto não. | V1, V3 | "whole head is a jackfruit… with a big expressive cartoon face". Casca com muito relevo (espinho) e "big mouth, bushy eyebrows" fizeram o modelo abrir uma janela de rosto humano. O negativo "human face skin" sozinho não segura. |
| **Jaca dourada** (44–48 s, 58–70 s) | O MESMO rosto humano, a mesma silhueta e o mesmo vestido. Só o capacete ficou amarelo. "Não mudou nada." | estado 2 | O prompt T5 mandava "same face, same eyes, same body, same outfit… The only change: … golden". Pedimos exatamente que nada mudasse. |
| **Pepino galã** (18–28 s, 30–36 s) | Cilindro verde fino espetado na gola do pijama, sem pescoço e sem mandíbula. A cabeça fica mais estreita que o colarinho, e os ombros largos fazem a cabeça parecer menor ainda. | V2, V3 | "the whole head is a long, straight… cucumber". Literal demais, sem proporção nem pescoço escritos. |
| **Chuchu feinho** (2–6 s) | Chuchu enorme e pálido, com mãos humanas. Funcionou melhor (o rosto está na casca), mas a cabeça ficou desproporcional. | V2 | Faltou a proporção. |
| **Maçã** (8–16 s → 72–84 s) | Cheia: cabeça redonda vermelha, mas sem forma de maçã (sem covinha nem cabinho), parecendo uma menina de pele vermelha. Rala ou última: virou uma cabeça **rosa-pele** e lisa, parece outra personagem. | V1, V2, fidelidade | "her whole apple head is paler, a faded pink-red". O modelo leu "rosa" e fez pele. Faltou ancorar a forma de maçã (covinha no topo, cabinho, brilho de casca). |
| **Todos** | O rosto muda entre o aberto e o close, e de lado ninguém é igual. | sheet | A sheet antiga tem 1 retrato de frente + 3 corpos pequenos, sem perfil nem expressões. Nos planos de lado e no OTS, o modelo inventou. |

**Nossos aprovados confirmam a regra:**
- Pão de Queijo e Ovo de Ouro saíram bons porque pão e galinha já têm "pele" contínua: a crosta e as penas passam pelo rosto sem esforço.
- Fruta com casca de muito relevo (jaca, abacaxi) ou forma de cilindro (pepino, bisnaga, banana) **precisa** das regras V1–V3 escritas por extenso.

---

## 2. Sheet novo: "roupa + rosto"

### 2.1 Layout exato (16:9, uma imagem, sem texto)
```
+----------------------+------------------------------------------+
|                      |  [ROSTO FRENTE]  [ROSTO PERFIL]  [ROSTO 3/4] |
| [CORPO     [CORPO    |   grande          virado p/ esq.  de leve    |
|  FRENTE]    COSTAS]  |   cabeça+ombros   cabeça+ombros              |
|  inteiro,   inteiro, +------------------------------------------+
|  com roupa  com roupa|  [ZOOM 1]       [ZOOM 2]        [ZOOM 3]   |
|  pé a cabeça         |  feliz/neutro   bravo/choque    triste/choro |
|                      |  só o rosto, enche o quadro                |
+----------------------+------------------------------------------+
   40% da largura                     60% da largura
```
- **Esquerda (40%):** dois corpos inteiros, de frente e de costas, com a roupa da cena, do pé à cabeça e com o pescoço visível.
- **Direita, em cima:** três cabeças grandes (frente, **perfil** e 3/4), da cabeça aos ombros.
- **Direita, embaixo:** três **zooms de rosto** com expressões diferentes. Escolher as 3 que o roteiro pede.
- Fundo cinza-claro liso e luz chapada de estúdio. Os 8 desenhos com a mesma escala de cor.
- **Um estado por sheet.** Cada roupa ou estado novo ganha a sua própria sheet.

### 2.2 Prompt-modelo (Nano Banana Pro, 16:9, sem anexo)
Trocar só os campos entre `[ ]`. A seção "FRUIT ANATOMY" é a que corrige a Jaca e o pepino: **nunca tirar**.
```json
{
  "subject": "Character reference sheet of [IDADE/TIPO: e.g. a big sturdy middle-aged neighbor woman]. FRUIT ANATOMY: her whole head IS a [FRUTA: e.g. yellow-green jackfruit], shaped like a big cartoon head (as wide as the distance between her shoulders' midpoints, about one quarter of her total height), with a rounded skull, full cheeks, a defined jaw and chin. The face is SCULPTED INTO the fruit: the [FRUTA] peel continues without any break over the forehead, cheeks, nose and chin, the same [COR] color and the same [TEXTURA: e.g. small soft rounded bumps, smaller and flatter on the face] everywhere; there is no opening, no hood, no helmet, no separate human face. A short thick neck of the same [COR] peel rises out of the collar. Arms, hands and legs have the same [COR] fruit skin. Her 'hair' is [CABELO DA FRUTA: e.g. the short green stem and two leaves on top]. FACE: [OLHOS], [SOBRANCELHA], [BOCA], [MARCA ÚNICA: e.g. a small mole on the left cheek]. OUTFIT: [ROUPA EXATA, cores e acessório]",
  "action": "neutral standing pose in the full-body views; the head views and close-ups show the expressions listed in the composition",
  "setting": "plain flat light-grey background",
  "style": "Pixar 3D cinematic character design, anthropomorphic fruit character with a cartoon human body, glossy subsurface fruit skin, big expressive eyes, stylized proportions like a feature animation film, not a costume, not a mask",
  "composition": "ONE reference sheet, 8 drawings of the SAME character, no text. LEFT 40%: two full-body views side by side, front view and back view, head to toe, full outfit, neck visible. RIGHT 60%, TOP ROW: three large head-and-shoulders views: front view, exact side PROFILE facing left (nose, lips and chin silhouette clearly readable), three-quarter view. RIGHT 60%, BOTTOM ROW: three extreme close-ups of the face only, filling each panel: [EXPR 1: e.g. big gossipy grin], [EXPR 2: e.g. shocked, mouth wide open], [EXPR 3: e.g. crying with tears]. Same head shape, same peel color and texture, same outfit in every drawing",
  "camera": "orthographic-like, eye level, no perspective distortion",
  "lighting": "soft even studio light, flat, no colored rim",
  "aspect_ratio": "16:9",
  "negative_prompt": "human skin tone on the face, peach or beige face, a human face inside the fruit, fruit used as a hood, helmet or mask, a face opening, a head thinner than the neck, a cylinder head on a collar, no neck, different color hands, text, labels, letters, logos, extra characters, background scenery"
}
```
**Pra fruta comprida** (pepino, banana, bisnaga), somar ao subject: `the elongated [FRUTA] shape shows only in the top of the head, at most 1.5 times taller than wide; never a thin tube`.

**Pra fruta de casca áspera** (jaca, abacaxi, kiwi), somar: `the texture is softened and flatter on the face so the expressions read clearly`.

### 2.3 Prompt de "estado 2" (transformação que muda a silhueta)
Regra:
- **Mudar pelo menos 4 de 6 eixos:** cor, forma ou silhueta da cabeça, textura, corpo, postura e roupa ou acessório.
- **Manter só 3 âncoras:** formato e cor dos olhos, uma marca única e a altura.
- Escrever o ANTES → DEPOIS de cada eixo. Nunca usar "same face, same body, the only change".

Anexar a sheet do estado 1 e escrever:
```json
{
  "subject": "Character reference sheet of the SAME person as the attached sheet AFTER a magical transformation. KEEP ONLY these anchors: [ÂNCORA 1: same eye shape and eye color], [ÂNCORA 2: the small mole on the left cheek], [ÂNCORA 3: same height]. EVERYTHING ELSE MUST LOOK CLEARLY DIFFERENT: HEAD SILHOUETTE from [ANTES: a lumpy spiky oval] to [DEPOIS: a perfectly smooth round shape]; COLOR from [ANTES: dull yellow-green] to [DEPOIS: glossy warm gold with a soft glow]; TEXTURE from [ANTES: bumpy] to [DEPOIS: polished, mirror-smooth]; BODY from [ANTES: hunched and heavy] to [DEPOIS: upright, chin up, chest out, slimmer waist]; FACE from [ANTES: thick eyebrows, tired eyes] to [DEPOIS: long eyelashes, rosy cheeks, radiant smile]; OUTFIT/ACCESSORY [DEPOIS: same orange dress now neatly tied with a bow, golden earrings]. FRUIT ANATOMY rules still apply: the golden peel continues over the whole face, neck and hands, no human face skin, no helmet",
  "composition": "[o mesmo do 2.2]",
  "style": "[o mesmo do 2.2]",
  "negative_prompt": "the same silhouette as the reference, spikes, bumps, hunched posture, only a color change, a human face inside the fruit, helmet, hood, text"
}
```
**Teste da miniatura:**
1. Pôr a sheet 1 e a 2 lado a lado, cada uma reduzida a 150 px de altura.
2. Se der pra confundir uma com a outra, refazer a 2. É imagem, então custa 0.

**Regra da Maçã (estado que "perde"):** a fruta perde, mas continua sendo a fruta.
- Escrever `still clearly an apple: dimple on top, short brown stalk, glossy apple peel`.
- Pra ficar pálida: `dull faded brick-red`, nunca "pink", que vira pele humana.

---

## 3. Encaixe entre planos

### 3.1 Como os virais ligam um plano ao próximo
| # | Regra | Exemplo | Onde quebrou no nosso |
|---|---|---|---|
| E1 | **Um lugar por bloco.** Lugar novo começa com um ABERTO de chegada (os 2 já no lugar) e só depois vêm os closes. | dp1: o aberto da mansão leva aos closes, e o aberto do vinhedo leva a mais closes. Diamante (ANALISE-06 §5): sempre ABERTO → CLOSE A → CLOSE B → ABERTO na virada. | 28→30 s: do quarto direto pro portão, sem chegada |
| E2 | **Roupa só muda com tempo passado na tela** (noite → dia, cartão, plano de vestir). | dp3: o coco troca de regata pra terno depois da virada, com cenário novo. | 30 s: o galã aparece de polo no portão sem ponte (estava de pijama aos 28 s) |
| E3 | **O objeto liga os planos:** insert do objeto entre a fala e a consequência, sempre preso a quem o tem. | dp3: tigela (quadro 5), seringa, cofre com a mão dela. | 40 s: a tesoura corta maçãs de um MONTE em cima de um móvel, não da cabeça dela. O ato some |
| E4 | **Transformação com antes e depois no mesmo enquadramento.** | dp3: coco verde e coco seco sentados no mesmo canto do quarto. | 6 s: o brilho começa no feinho, e o galã só aparece aos 18 s, em outro enquadramento. O público não vê "virou" |
| E5 | **Lado fixo na tela:** A sempre à esquerda e B à direita, também no OTS. | dp1: abacate à esquerda e chuchu à direita em todos os planos de dois. | (ok no geral; conferir no 76–80 s, onde o pepino troca de lado) |
| E6 | **Quem precisa ouvir aparece grande:** OTS por trás dela, ou close de reação logo depois da fala. Nunca minúscula no fundo. | Diamante: a fala termina no rosto de quem ouve. | 58–62 s: a Maçã que "ouve o plano" é um bonequinho no batente |
| E7 | **A reação responde à fala anterior** (olhar e emoção certos), e o próximo plano nasce do olhar ou do gesto do anterior. | iafrutinhas 01: ele olha pra coluna, e o plano seguinte é o que ele vê. | 76 s: o planejado era a mão dela no pulso dele. Saiu a mão DELE na testa dela, e a reviravolta não se lê |
| E8 | **O eco é o mesmo enquadramento de verdade:** gerar a imagem do fim usando a do começo como referência de câmera. | (roteiro) | 01a × 19: a câmera não é a mesma, então o espelho se perdeu |
| E9 | **O estado visível é contínuo:** cada estado (cabelo cheio, metade, ralo) aparece em pelo menos 2 planos antes de mudar, e a mudança tem causa na tela. | dp3: coco seco em 6 planos seguidos. | 64 s metade → 72 s quase careca e rosa: o pulo não tem causa nem plano |
| E10 | **A luz e a hora são do lugar:** a mesma luz em todos os planos do lugar até o tempo passar. | Pão de Queijo: a padaria inteira com a mesma luz. | 8–16 s e 18–28 s: o quarto fica entre noite e manhã sem ponte |

### 3.2 Checklist antes do vídeo (imagens prontas, 0 crédito; nada vai pro vídeo sem passar)
**A. Personagem (cada imagem de cena ao lado da sheet, em tamanho grande)**
- [ ] O rosto tem a cor e a textura da casca, sem janela, capuz ou capacete.
- [ ] Existe pescoço da mesma cor, a cabeça é mais larga que o pescoço e as mãos têm a mesma cor da cabeça.
- [ ] A silhueta da cabeça é a da sheet (forma, cabinho, folha, "cabelo").
- [ ] A roupa, a cor e o acessório batem com o estado da cena.
- [ ] Se o plano é de perfil ou OTS, comparar com o painel de perfil da sheet.
- [ ] Estado 2: passa no teste da miniatura (§2.3).

**B. Encaixe (as imagens em ordem, numa prancha só)**
- [ ] Cada lugar novo abre com um ABERTO de chegada (E1).
- [ ] Nenhuma roupa muda sem ponte de tempo (E2).
- [ ] O objeto do insert está preso a quem o tem (E3).
- [ ] A transformação tem antes e depois no mesmo enquadramento (E4).
- [ ] A fica à esquerda e B à direita em todo plano de dois (E5).
- [ ] Quem ouve a revelação aparece grande (E6).
- [ ] O olhar ou gesto de cada plano aponta pro próximo (E7).
- [ ] O plano-eco foi gerado com a imagem do original como referência (E8).
- [ ] O contador de estado (cabelo cheio, metade, ralo, última) tem 2 ou mais planos por estado e causa na tela (E9).
- [ ] A luz é igual dentro do lugar (E10).
- [ ] Ler a prancha sem som: dá pra entender a história? Se não, falta plano-ponte.

**C. Só depois:** custo mostrado ao dono e 3 clipes-piloto.

---

## 4. Se o dono quiser a v2 do Cabelo de Maçã
**Por que não dá pra remendar:** o pepino aparece em ~70% dos planos e a Jaca em ~35%. Os dois são o defeito principal. Trocar só a Jaca deixa o cilindro do pepino no vídeo todo. A v2 honesta refaz as sheets e quase todos os clipes.

**Sheets novas (formato §2), 0 crédito:**
1. `Sheet_F2_ChuchuFeinho` (pijama).
2. `Sheet_G2_PepinoGala` (pijama), com a regra da fruta comprida.
3. `Sheet_H2_PepinoGalaRua` (polo).
4. `Sheet_J2_Jaca` (antes) e `Sheet_K2_JacaDourada`, no prompt de estado 2 do §2.3. Sugestão de âncoras: olhos e pinta. A diferença: espinhenta e curvada → lisa, dourada e ereta, com laço e brinco.
5. `Sheet_M2_Maca` cheia, `N2` metade, `R2` rala e `U2` última. Todas "still clearly an apple", com o pálido em `dull brick-red`.

**Ajustes de decupagem (imagens, 0 crédito):**
- **01a:** gerar a `Cena_01_fim` (galã na MESMA cama e no MESMO enquadramento) a partir da `Cena_01`. O clipe vai do feinho até o galã, e o 19 é gerado com a `Cena_01` como referência de câmera (E4, E8).
- **Roupa (E2):**
  - Opção 1: o galã sai pro portão de pijama ainda (é vaidoso, mais engraçado e não precisa de ponte).
  - Opção 2: insert dele abotoando o polo no espelho, no lugar do 06b.
- **10a (E3):** insert com o cabelo de maçãs DELA no quadro e a mão dele tirando a maçãzinha do topo. Sem tesoura: a política recusou e o roteiro aceita "arranca".
- **13 (E6):** dividir em OTS por trás da Maçã no batente (a banca à frente) + close de reação dela.
- **12→15 (E9):** o rala aparece em 2 planos e tem uma folha caindo como causa.
- **17 (E7):** "she gently but firmly holds his hand" (já aprovado na política), em close das duas mãos com o rosto dela atrás.

**Custo estimado (vídeo; imagem = 0):**
| Cenário | Clipes | Créditos |
|---|---|---|
| v2 completa, modelo misto (Omni 1.1 nos closes de 1 pessoa), **antes de 05/12** | 24 + 2 pontes = 26 | **~350** (o EP01 custou 327) + ~10% de refação = **~385** |
| v2 completa **depois de 05/12** (o 1.1 sai, tudo no 1.2: 12/18/24) | 26 | **~410** + refação = **~450** |
| Remendo (só Jaca, transformação 01a/10c, 13 e 19) | ~9 | ~150, **não recomendo**: o pepino-cilindro continua |

**Ordem sugerida:**
1. Sheets.
2. Prancha de todas as cenas.
3. Checklist §3.2 e aprovação do dono.
4. 3 pilotos (01a, 07 com a Jaca, 13): ~40 créditos.
5. Lote.

[VERIFICAR] O preço do Omni 1.2 depois de 05/12 deve ser lido na tela antes de gastar.
