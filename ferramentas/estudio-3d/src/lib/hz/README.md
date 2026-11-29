# CANAL_D: kit do personagem (`src/lib/hz/hero.ts`)

Universo do canal longo **CANAL_D** (16:9). O herói **CANAL_D** é desenhado em canvas e entra no mundo 3D como **cartão** (`lib/card.ts`, mesmo sistema do VC). A prancha está em `testes/CANAL_D-2026-11-16/personagem.jpg`, feita pela comp `HzSheet` (sandbox `hzqi`).

## O herói CANAL_D
| parte | como é |
|---|---|
| cabeça | preta (`HEAD #141317`), redonda e grande (r = 138 px no cartão 600x1000, ~28 % da altura), com brilho radial cinza e rim light opcional |
| olhos | ovais brancos; a expressão vem da **pálpebra preta que recorta o branco** (não tem sobrancelha) |
| boca | traço branco; boca aberta tem interior vinho e língua |
| cabelo | 5 tufos de anime (porte do `animeHairTufts` do `aitrends-2d-studio/engine/rig2d.js`): `wind` (−1..1) entorta as pontas, `bristle` (0..1) arrepia (susto) |
| corpo | pescoço de traço preto grosso; moletom **LARANJA `#F08A24`** (sombra `#C2661A`, cor do CANAL_A, decisão do dono em 16/11) com **logo do canal no peito** (círculo branco, Z laranja), gola do capuz, cordões brancos, bolso canguru e barra canelada |
| braços | **a manga cobre o braço inteiro até o punho canelado**; a mão é uma luva preta de stickman, com dedos gordos de ponta redonda, nós dos dedos e polegar (`ball`, `open`, `point`, `fist`, `thumb`, `hold`) |
| pernas | jeans `#3d5f8f` com dobra no joelho e barra; tênis brancos com sola cinza |

Cartão: 600x1000 px, **sola em y = 975**, `anchor 1` no pé, `size 1.7` m (padrão). Close: `res 2`. Contorno próprio (`Pen`), camada NOINK.

### Trocar a cor do moletom
- O laranja é o **padrão** (`CANAL_D`). Para outra cor: `const HZ_AZUL = { ...CANAL_D, id: "hzAzul", top: PETROL, topSh: PETROL_SH };`.
- O `id` precisa mudar, porque ele faz parte da chave do cache de textura.
- `zLogo`:
  - `true` = Z na cor do moletom;
  - `"#hex"` = Z noutra cor;
  - `false` = sem logo.
- A cor do moletom vale na frente, no 3/4 (`turn`), nas costas e nas mangas da 1ª pessoa. O logo fica só na frente e acompanha o `turn`.
- `drawZ(pen, x, y, r, cor)` desenha o logo solto (placas, thumb, celular).

## Como usar
```ts
import { CANAL_D, HZ_POSE, hzPose, hzCard, hzHeadCard, hzWind, PROFESSOR, COLEGAS, hzExtra, hzFpCard, drawFirstPerson } from "../../lib/hz/hero";
import { keyedS } from "../../lib/fluid";

// corpo inteiro no mundo: pose base + chaves com ease (keyedS funciona com HzPose)
const P = keyedS(f, HZ_POSE.neutro, [[wf("susto"), HZ_POSE.susto]], 8);
d.cards.push(hzCard(CANAL_D, { ...P, wind: hzWind(f) }, "hz", [x, 0, z], 1.7, 1.5));
// close / dolly no rosto: só a cabeça (cartão quadrado, centro em pos)
d.cards.push(hzHeadCard(CANAL_D, HZ_POSE.choque, "hzHead", [x, 1.5, z], 0.9, 2));
// coadjuvantes: o mesmo desenho com outra roupa
d.cards.push(hzCard(PROFESSOR, hzPose({ eyes: "angry", mouth: "frown" }), "prof", [x2, 0, z2]));
d.cards.push(hzCard(hzExtra(i), hzPose({ look: -1 }), "x" + i, pos));
```
- **Sempre chame as poses por `hzCard`**: ele quantiza (`hzQ`) para o cache de textura funcionar. Animar `wind` todo quadro custa 1 textura por valor (passos de 0,05).
- `keyedS` interpola os números (`lean`, `tilt`, `hx`, `hy`, `look`, `sq`, `blush`, `sweat`) e os braços `aL`/`aR`. Os alvos de IK `tL`/`tR`, `wind`, `bristle`, `glow` e `turn` **não** interpolam: anime-os você mesmo (`lerp`).
- Fundo escuro: passe `rim: 1` (contorno azulado na silhueta). Sem isso, a cabeça some no preto.

## HzPose (campos)
- **Corpo:**
  - `lean` e `tilt`, em graus;
  - `sq`: squash (1 = normal);
  - `hx`/`hy`: a cabeça desloca, em px;
  - `turn`: −1..1, o rosto vira para o lado (3/4).
- **Braços:**
  - `aL`/`aR = [ombro, cotovelo]` em graus, contados a partir de "pra baixo" (+ = pra fora), igual ao `limb2`;
  - ou `tL`/`tR = [x, y]`, o alvo da mão em px do cartão (IK, cotovelo pra fora). Referências: ombros em (214, 512) e (386, 512), cabeça em (300, 286), boca em ~(300, 363), quadril em (300, 712);
  - `hL`/`hR`: forma da mão;
  - `pL`/`pR`: prop na mão (`phone`, `pencil`, `paper`, `mic`, `book`);
  - `rotL`/`rotR`: giro extra da mão e do prop, em graus;
  - `over: "R"|"L"|"LR"`: o braço é desenhado **por cima da cabeça** (microfone na boca, mão no queixo).
- **Pernas:** `legs` = `stand`, `walk`, `run`, `sit` ou `none`, com `ph` (fase do passo, 0..1).
- **Rosto:**
  - `eyes`: `n`, `wide`, `OO` (susto), `blank` (choque), `smug`, `half`, `angry`, `sad`, `happy` (^ ^), `shut` (‿ ‿), `line`, `squint` (> <) e `genius` (íris ciano + estrela);
  - `look` e `lookY`: −1..1;
  - `mouth`: `flat`, `tiny`, `smile`, `smirk`, `grin`, `o`, `open`, `shout`, `drop` (queixo caído), `frown`, `wavy`, `sing` e `teeth`.
- **Efeitos:**
  - `blush` (vergonha);
  - `sweat` (0–3 gotas);
  - `shock` (risquinhos em volta da cabeça);
  - `glow` (halo ciano nos olhos: poder/QI);
  - `wind` e `bristle` (cabelo);
  - `back` (de costas: capuz nas costas, cabeça sem rosto);
  - `rim`;
  - `olk` (peso do contorno).

## Poses prontas (`HZ_POSE`)
| nome | o que é |
|---|---|
| `neutro` | braços soltos, olho normal |
| `susto` | mãos abertas do lado da cabeça, olho `OO`, grito, cabelo arrepiado, suor, risquinhos |
| `convencido` | mão no quadril, dedo pra cima do lado da cabeça, olho `smug`, sorriso de canto |
| `vergonha` | mãos juntas na frente, olho triste pra baixo, boca ondulada, bochecha rosa, suor |
| `cantando` | olhos fechados, boca de canto, microfone na boca (`over: "R"`), braço esquerdo aberto |
| `choque` | olho `blank` (sem pupila), queixo caído, braços largados, risquinhos |

Também tem: `pensa` (mão no queixo), `comemora` (braços pra cima), `aponta`, `genio` (convencido + olho de gênio brilhando) e `celular` (olhando o celular na mão).

## 1ª pessoa (mãos na lente + celular)
- `drawFirstPerson(g, W, H, estado)`: desenha num canvas 16:9 (as coordenadas são as de 1920x1080).
  - `right`/`left`: `{ at: [x, y] da mão, hand, prop?, rot? }`. A manga entra pelo canto de baixo.
  - `phone`: `{ at, rot, scale, screen: (g, w, h) => {...} }`. A mão direita segura o aparelho por baixo: palma em concha, polegar na borda de dentro e pontas dos dedos do outro lado. A tela é desenhada pelo callback `screen`.
- `hzFpCard(slot, key, estado, camera, d = 0.3, res)`: cartão grudado na lente, que preenche o quadro a `d` m da câmera.
  - Chame **no `update` do World**, depois do `applyCam`, para usar a câmera real (pós-`smoothCam`).
  - `key` tem que mudar quando o estado muda (quantize).
  - Alternativa sem DOF: desenhe `drawFirstPerson` num `<canvas>` por cima do `ShotView`.

## Coadjuvantes (stickmen recoloridos)
- `PROFESSOR`: blazer marrom, gravata vermelha, óculos, careca com tufos dos lados, calça cinza, sapato marrom.
- `COLEGAS[0..5]`: camiseta ou moletom em amarelo, rosa, verde, roxo, laranja e branco, com cabelo `short`, `bun`, `curly`, `pony` ou `bald`.
- `hzExtra(i)`: figurante de multidão com cor e cabelo pelo índice. **Nunca sai laranja**, para não confundir com o herói.
- `HzLook` é editável: `outfit` (`hoodie`, `tee`, `blazer`), `hair` (`tufts`, `short`, `bun`, `curly`, `bald`, `side`, `pony`), `top`, `topSh`, `pants`, `shoe`, `glasses`, `tie` e `logo`.

## Paleta do universo
- herói `#F08A24` / `#C2661A` (logo: círculo `#fbfaf4` + Z laranja);
- jeans `#3d5f8f`;
- tênis `#f6f4ee`;
- cabeça `#141317`;
- contorno `#16120e`;
- brilho do cabelo `rgba(150,172,232,.3)`;
- rim `rgba(150,195,255,.75)`;
- poder/QI `#38d6f0`.

O mundo é cidade brasileira pintada: base fria (céu `#86c6f0`, fachada creme/teal) com 1 acento quente por plano, como pede `DIRECAO-DE-ARTE.md`. O herói é laranja: atrás dele, prefira fundo frio (teal, azul, verde) e evite laranja/terracota chapado.

## 16:9
O `ShotView` (`lib/stage.tsx`) aceita `w`/`h` (padrão 1080x1920). Para CANAL_D, use `<ShotView w={1920} h={1080} …/>` e uma comp de 1920x1080.

## ELENCO recorrente (`src/lib/hz/elenco.ts`, longo hz-dinheiro, 16/11)
Mesmo desenho do CANAL_D (cartão 600x1000, sola y = 975), cada um com 1 traço fixo de silhueta. **Ninguém de laranja.** Prancha: `testes/CANAL_D-2026-11-16/elenco.jpg` (comp `HzElenco`, sandbox `hzelenco`).

| quem | `Quem` | altura | traço fixo | poses (`<NOME>_POSE`) |
|---|---|---|---|---|
| Mãe | `mae` | 1,60 | coque + tiara rosa, blusa rosa-vinho, saia azul, avental xadrez vermelho | `neutra`, `desconfiada` (braços cruzados), `golpe` ("isso é golpe", dedo em riste), `orgulhosa`, `chorando` (de alegria: olho ^ ^ + lágrimas), `celular` |
| Seu Zé | `ze` | 1,66 | gorro branco de padeiro, bigode grisalho, lápis na orelha, avental com farinha, **caderninho do FIADO sempre na mão esquerda** (`pL: "notepad"`) | `neutro`, `anotando` (lápis no caderninho), `suspira`, `cobrando` (mostra o caderninho), `surpreso`, `feliz` |
| Seu Válter | `valter` | 1,76 | terno cinza-azulado, **gravata vermelha sempre**, crachá BANCO Z, cabelo penteado com risca | `serio`, `conversar` ("a gente precisa conversar"), `gravata` (ajeita), `suando`, `telefone` (ligação das 3h), `susto` |
| Kaique | `kaique` | 1,72 | boné preto "KAIQUE" de aba reta vermelha virada pro lado (adesivo dourado), camiseta verde, corrente de ouro com $, **dente de ouro** no `mouth: "teeth"` | `interesse` (esfrega as mãos), `toContigo` (joinha), `abraco`, `olhoNoSaldo`, `celular` |
| Leão | `leao` | 1,86 | juba amarela fofa + orelhas, focinho e bigodes, terno marinho, gravata dourada, crachá LEÃO, rabo, maleta (`pR: "briefcase"`) | `serio`, `prancheta` (`clipboard` + lápis), `bate` (bate na porta), `sorriso`, `aponta` |

```ts
import { elencoCard, elencoHead, tresQuartos, MAE_POSE, ZE_POSE, VALTER_POSE, KAIQUE_POSE, LEAO_POSE, ELENCO } from "../../lib/hz/elenco";
d.cards.push(elencoCard("ze", "anotando", "ze", PADARIA.marks.ze));                       // pose pelo nome
d.cards.push(elencoCard("mae", MAE_POSE.golpe, "mae", pos, { mod: { wind: hzWind(f) } })); // mod mexe na pose sem perder o nome
d.cards.push(elencoCard("valter", tresQuartos(VALTER_POSE.conversar, -1), "valter", pos)); // 3/4 (rosto vira; lado 1 = direita)
d.cards.push(elencoCard("leao", { ...LEAO_POSE.serio, back: true }, "leao", pos));       // costas
d.cards.push(elencoHead("kaique", "olhoNoSaldo", "kHead", [x, 1.5, z], 0.9));            // close só da cabeça
// transição entre poses: keyedS(f, ZE_POSE.neutro, [[wf("anota"), ZE_POSE.anotando]], 8) e passe o resultado como pose
```
- `elencoCard(q, pose, slot, pos, { size?, res?, mod?, extra? })`: altura padrão = a da tabela; `res` 1,6.
- Ganchos novos no `hero.ts` (compatíveis com o CANAL_D e com os 3 clipes): `HzLook.deco` (`behind`/`torso`/`head`), `hair: "mane"` + `hairCol`, `HzPose.tears` (0..1), props `notepad`, `briefcase`, `clipboard`.
- O Leão é o cartão mais largo (juba): deixe ~0,5 m de folga em volta.

## SETS compartilhados (`src/lib/hz/sets/`)
Cada set vive num lote do eixo x: origem `[1600 · índice, 0, 0]`. **Índices fixos**: `SET.quarto 0 · celular 1 · rua 2 · padaria 3 · agencia 4 · casa 5`. Set próprio de capítulo: índice ≥ 10. Stills: comp `HzSets` (sandbox `hzelenco`, `out/hzelenco/sets.bat`).

```ts
import { HzSetsWorld, SET, LIGHT, setDesc, QUARTO, CELULAR, RUA, PADARIA, AGENCIA, CASA, STAIR, brl, moneyBlock, heap, HzDesc } from "../../lib/hz/sets";
const make = () => new HzSetsWorld();          // ou new HzSetsWorld({ 10: (root) => ({ name, group, light: LIGHT.dia, tick }) })
// <ShotView w={1920} h={1080} ... make={mk} describe={S.describe} />   (lib/stage)
// no describe: câmera ABSOLUTA; o mundo liga sozinho o set de round(cam.x / 1600), aplica a luz dele e põe sombra nos cartões
const d = setDesc(PADARIA.cams.ombroHz, LIGHT.interior, { cards: [] });   // StageDesc base (bg, grade, cam, focus, cInf 6)
```
- Cada set exporta `XXX.marks` (pontos absolutos: onde ficam os personagens e os objetos-chave) e `XXX.cams` (câmeras-base `{ pos, look, fov, nota }`, absolutas). Anime **em volta** delas (deltas + `smoothCam`), como nos clipes.
- Controles no `HzDesc` (opcionais): `pile` (m, pilha no celular), `heap` (0..1, montanha principal: celular / meio da rua), `city` (0..1, montanhas da cidade), `dim` (0..1 escurece), `clock` (relógio da rua), `lamp` (abajur do quarto), `tela` (TV da casa), `camSeg` (graus, câmera de segurança da agência: 0 = salão, −45 = mesa do gerente), `porta` (0..1, sombra de juba no vidro da porta da casa), `noShadow`.
- Luz por set (`LIGHT`): `noite` (quarto), `celular`, `dia` (rua), `interior` (padaria, casa), `agencia`. Cada uma traz `bg` e `grade`.
- Objetos com nome (pra esconder/animar com `set.group.getObjectByName`): `caderninho` (padaria), `camSeg`/`camSegHead` (agência), `microondas` (casa).

| set | arquivo | o que tem | marks | cams |
|---|---|---|---|---|
| 0 QUARTO (noite) | `quarto.ts` | hzpix S0 + porta, guarda-roupa, luminária, cadeira com moletom, gibis | `hzCama` (sentado, legs "sit", pé no chão), `hzEmPe`, `janela`, `criado`, `porta`, `celularCama` | `geral`, `cama`, `fp`, `janela` (drone saindo), `porta` |
| 1 CELULAR | `celular.ts` | hzpix S1: lajes-notificação, `STAIR` (dia k = 2^(k−1)), apps-prédio, barra de status, lua, moedas, pilha (`pile`), montanha (`heap`) | `n0`, `pilha`, `hz`, `statusBar`, `lua` | `geral`, `escada`, `pilha`, `orbita`, `ceu` |
| 2 RUA (dia) | `rua.ts` | hznota inteira + fachada PADARIA DO ZÉ, BANCO Z (porta giratória, caixa eletrônico), CASA DA MÃE (portão azul), banca com manchetes do tema, montanhas (`heap`/`city`) | `padaria`, `banco`, `casaMae`, `vitrine`, `ponto`, `banca`, `relogio`, `calcada`, `hz`, `montanha` | `geral`, `padaria`, `banco`, `casa`, `vitrine` (atravessar o vidro), `drone`, `calcada` |
| 3 PADARIA DO ZÉ | `padaria.ts` | letreiro, cardápio, aviso "FIADO SÓ AMANHÃ", prateleiras de pão, balcão + vitrine de doces, chapa com vapor, café, caixa, **caderninho** (R$ 5.000), banquinhos, geladeira, TV, ventilador, estrado, fachada de vidro | `ze` (no estrado, y 0,28), `hz`, `caderninho`, `chapa`, `caixa`, `porta`, `banco1` | `geral`, `dollyBalcao`, `ombroHz`, `caderninho`, `contraZe`, `chapa` |
| 4 AGÊNCIA BANCO Z | `agencia.ts` | porta giratória (gira), fila com fita, painel SENHA, 4 caixas, 3 caixas eletrônicos, mesa do Válter (monitor, plaquinha, cadeiras), estante, cofre, "META DO MÊS", relógio, **câmera de segurança** | `valter`, `cliente`, `mesa`, `porta`, `camSeg`, `senha`, `fila[0..4]`, `caixa`, `atm` | `geral`, `dollyPorta`, `gravata`, `camSeg` (POV), `fila`, `porta` (atravessar) |
| 5 CASA DA MÃE | `casa.ts` | sala + cozinha: sofá com manta, TV, ventilador de pé, mesa com toalha xadrez, **boleto "ALUGUEL 3 MESES"**, filtro de barro, **micro-ondas novo**, geladeira com ímãs, fogão, janela com cortina, porta com vidro canelado (`porta` = juba) | `mae`, `hz`, `mesa`, `boleto`, `microondas`, `porta`, `sofa`, `tv` | `geral`, `ombroMae`, `micro`, `boleto`, `porta` |

## 002 (hz-qi, 17/11): ELENCO NOVO + SETS NOVOS
Só acréscimos: nada do 001 mudou. Prancha: `longos/hz-qi/elenco-novo.jpg` (comps `HzQiElenco` / `HzQiSets`, sandbox `src/sandboxes/hzqielenco`, `out/hzqielenco/stills.bat`).

### Elenco (`elenco.ts`, mesmos helpers `elencoCard` / `elencoHead` / `tresQuartos`)
| quem | `Quem` | altura | traço fixo | poses |
|---|---|---|---|---|
| Doutora Celeste | `celeste` | 1,68 | terninho cinza-chumbo, coque alto com 2 palitos vermelhos, óculos de meia-lua na ponta do nariz, brinco de pérola, crachá **sem texto**, relógio dourado no punho esquerdo, **pasta vermelha "URGENTE" debaixo do braço esquerdo** (some quando pasta/tablet vai pra mão) | `neutra`, `praOntem` (dedo no relógio), `ordena` (dedo em riste), `abrePasta` (pasta aberta na mão), `celular` (ligação), `portao` (tablet aceso virado pra frente, Cap 5), `praAmanha` (sorrindo no telefone) |
| Celeste, pasta azul | `celesteAzul` | 1,68 | igual, pasta **azul** (cascata do Cap 5: "pra amanhã") | as mesmas (`CELESTE_POSE`) |
| Professor Genésio | `genesio` | 1,70 | = `PROFESSOR` do kit (`GENESIO === PROFESSOR`, mesmo desenho do hzqi) | `neutro`, `cadeConta` (folha na mão, dedo no papel, olho de "sobrancelha levantada"), `empurraOculos`, `olhaFolha`, `telefone` (chama a coordenação), `contaAqui` (sorriso + joinha: "e a conta tá aqui"), `reclama` |

- Props novos no `hero.ts` (servem pra qualquer um): `pasta` (fechada, URGENTE), `pastaAberta`, `tablet` (tela azul-gelo com conta). Também `drawPasta(pen, x, y, escala, cor, txt?)`.
- **Cachorro** (vira-lata caramelo, de perfil, não é stickman): `cachorroCard(slot, pos, { pose: "empe"|"sentado"|"deitado", rabo: −1..1, feliz, coleira: "#cor", plaquinha: "GÊNIO", olho: "n"|"fechado"|"triste", dir: 1|−1, size = 0.62 })`. Abanar: `rabo: cachorroRabo(f)`. Desenho solto: `drawCachorro(g, opt)` (cartão 700x560, pé em y = 540).

### Sets (`sets/`, já registrados em `BUILDERS`: `new HzSetsWorld()` liga sozinho)
`SET_QI = { cabeca: 10, brasilia: 11, telao: 12 }` · luz `LIGHT_QI.cabeca | brasilia | telao` · controles no `QiDesc` (= HzDesc + campos abaixo).

| set | arquivo | o que tem | marks | cams | controles (`QiDesc`) |
|---|---|---|---|---|---|
| 10 DENTRO DA CABEÇA | `cabeca.ts` | cidade-biblioteca noturna: avenida de torres-estante (lombadas + janelas), sinapses no céu, praça redonda; 22 **cubos de lembrança** quentes com janelinha (cachorro, coxinha, mãe cantando, gol, bolo de 10, caminho da escola, **NOME "CANAL_D"** no centro da praça, quarteirão de 6 cubos "7ª"); 6 **blocos de equação** azul-gelo; **tubo "VOCÊ"** | `hz`, `praca`, `nome`, `tubo`, `setima`, `mem[i]`, `eqSlot[k]` | `geral`, `drone`, `rua`, `nome`, `tubo`, `setima`, `queda` | `mem: {i: 0..1}` brilho · `memFall: {i: 0..1}` empurra/apaga/cai · `eqIn: {k: 0..1}` bloco desce do céu · `voce` 0..1 (nível do tubo; vermelho abaixo de 35 %) · `nome` 0..1 · `cidade` 0..1 (luz das torres) |
| 11 BRASÍLIA | `brasilia.ts` | sala de reunião genérica: mesa de 12 m (ônibus), 14 cadeiras de couro com microfone, jarras, **pilhas de pastas URGENTE**, pasta "ASSUNTOS NÃO URGENTES" carimbada URGENTE (objeto `pastaNaoUrgente`), janelão com **céu de cerrado** (sem prédio real/bandeira/brasão), relógio, planta | `hzPonta`, `celeste`, `hzMesa` (em cima da mesa, canto 2), `pastaNaoUrgente`, `mesaTopo`, `janela`, `cadeiras[]` | `geral`, `dollyMesa`, `ombroHz`, `celeste`, `cima`, `pasta`, `janela` | `pastasVoam` 0..1 (confete de pastas) |
| 12 TELÃO DO MUNDO | `telao.ts` | salão escuro, **paredão de 193 janelinhas** de videochamada (rostos de cabeça preta coloridos), 1 janelinha "MICROFONE DESLIGADO", palco redondo com holofote, caixas de som | `hz` (no palco), `parede`, `micOff`, `janela[0..192]` (centro de cada janelinha, pra balões) | `geral`, `costas`, `grua`, `drone`, `micOff`, `lado` | `aplauso` 0..1 (rostos felizes + braços + papel picado) · `telaoLuz` 0..1 |

```ts
import { HzSetsWorld, setDesc, CABECA, BRASILIA, TELAO, LIGHT_QI, QiDesc, MEM_IDX } from "../../lib/hz/sets";
import { elencoCard, cachorroCard, cachorroRabo } from "../../lib/hz/elenco";
const d = setDesc(CABECA.cams.queda, LIGHT_QI.cabeca, { eqIn: { 0: u }, memFall: { [MEM_IDX.cachorro]: u2 }, voce: 0.71, cards: [] }) as QiDesc;
d.cards.push(elencoCard("celeste", "praOntem", "celeste", BRASILIA.marks.celeste));
d.cards.push(cachorroCard("dog", pos, { rabo: cachorroRabo(f), coleira: "#c8302a" }));
```
- Fundo escuro (cabeça, telão): CANAL_D com `rim: 1`.
- No set 10, o CANAL_D fica pequeno na praça (`marks.hz`) ou nem aparece (é a cabeça dele). A barra do HUD pode acompanhar o tubo.
- Notas da prancha (17/11): no `BRASILIA.cams.cima` o forro some sozinho, mas cartão em pé fica de perfil visto de cima (use pra mesa/pastas, não pra personagem). No set 10 os blocos de equação pousam em cima das lembranças vizinhas: anime `eqIn[k]` junto com `memFall` da lembrança do lado. O close `TELAO.cams.micOff` fica meio pixelado (atlas de 120x90 px por janelinha): use rápido ou faça o inserto como cartão.
