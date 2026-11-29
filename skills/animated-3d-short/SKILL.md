---
name: animated-3d-short
description: Fazer um Short 3D no nível RicksClips (personagens-cartão 2D com contorno, mundo 3D low-poly pintado, câmera sempre viva, dissolves na palavra, dados virando objetos do mundo) inteiramente por código no estudio-3d (Remotion + three.js/R3F). Use quando o dono pedir um curto 3D, "estilo RicksClips", um vídeo 3D a partir de narração, ou para deixar um 3D menos "engessado". Cobre roteiro → decupagem com quadros → cenários → elenco e kit de atuação → curvas de câmera → emendas → luz/FX → áudio → verificação com métricas de vida.
---

# Short 3D animado por código (estudio-3d)

Projeto: `<PASTA_DO_PROJETO>\estudio-3d\`. Modelo de referência treinado quadro a quadro: `src/videos/replica20/` (comp `Replica20`, réplica do RicksClips 20_<ID_VIDEO_REF>: **treino, nunca publicar**). Modelo de produção aprovado: `src/videos/roy3d/`.
Leituras de fundo (só quando precisar): `referencias/ricks-clips/LIVRO-DE-REGRAS-v2.md`, `testes/treino-3d/DECUPAGEM_20.md` (exemplo completo de decupagem), `referencias/animacao-estudo/base30/FUNDO_20_<ID_VIDEO_REF>/NOTAS.md`.

## Biblioteca reutilizável (`estudio-3d/src/lib/`)
| arquivo | o que dá |
|---|---|
| `cam.ts` | câmera como **velocidade integrada**: canais z (zoom %/q), x/y (pan/tilt px/q a 720x1280), r (°/q), k/u/s (m/q). `keysV(ch, [[q,v],…])` cola números medidos direto; `asym`, `arrive`, `reveal`, `bell`, `drift`, `truckPx(px, dist, fov)`, `scaleMove`, `rollFollow` |
| `rig.ts` | `assemble(TOTAL, shots, joints)` → `camAt(id,f)`, `layersAt(f)` (dissolve = 2 canvas), `wipeAt`. Em plano `zoom:"fov"` o pan é corrigido pelo zoom atual (px medidos na distância focal do quadro) |
| `acting.ts` | `keyed` (degraus de 1 q), `xc` (troca grande passando por olho fechado), `blinkLid` (calm/nervous), `talkMouth` (boca troca no início de cada palavra), `stepSway` (cabeça em degraus ±5–10 px a cada ~10 q), `anticip` (agacha→estica→mola), `spring`/`lagged` (prop atrasado com overshoot), `sweatRun`, `enterHold`, `arcIn`, `reaction`, `ladder`, `wordFrame` |
| `card.ts` | `Pen` (contorno próprio grosso), `limb2`, `CardLayer` (cartões com cache de textura por chave, faces yaw/bill/flat/fixed, camada NOINK) |
| `captions.tsx` | legenda palavra a palavra (1–2 palavras, branca com contorno, 66 % da altura) |
| `post/` | `ink.ts` (contorno do mundo), `lensblur.ts` (DOF + grão), `grade.ts`, `shade.ts` (two-tone + `untone`) |
| `paint/` | texturas pintadas em canvas: `wallTex`, `woodTex`, `tileTex`, `brickTex`, `fabricTex`, `stuccoTex`, `asphaltTex`, `sidewalkTex`, `glassTex`, `signTex`, `posterTex`, `awningTex`, `moneyTex`, `cloudTex` + `wear`/`grime`/`jit`/`vgrad` |
| `assets.ts` | assets CC0 de `public/assets/` (catálogo `CATALOGO.md`): `useKit(lista)` (segura o render), `place(nome, grupo, {pos, rotY, scale, tint})` → toon + contorno |
Medição: `estudio-3d/scripts/vida.py` e `vida_shots.py` (vida), `detalhe.py` (arte).

## Método (nesta ordem)
1. **Roteiro**: passa pelo Portão (`prompts/00-retencao.md`). Narração → `words.json` (quadro = round(s·30)).
2. **Decupagem com quadros** (escreva antes de codar, como em `DECUPAGEM_20.md`): por plano, faixa de quadros, cenário, personagens e cara/pose por faixa, props, curva de câmera com números, luz, objeto-dado. Regras: plano médio 3–5 s mas com 1–3 movimentos grandes dentro ("corte interno"); **toda emenda é dissolve de 4–6 q com o meio na palavra**; **corte seco só para "entrar"**, no meio de um push (A a ~2 %/q, B nasce a 0,2 e sobe a 1,2 em 30 q); dissolve por moldura (o próximo plano já aparece numa janela/quadro do atual, mesmo lado da tela).
3. **Mundo** (seguir **Direção de arte** abaixo): um cenário por plano, isolados no eixo x (400 m), câmeras olhando −z (+x = direita). Caixas/cilindros com `twoTone`, texturas de canvas, céu em gradiente. **Dados viram objetos do mundo** (placar de LED, prédio em forma do número, andares numerados, pilhas de papel como gráfico, parede rabiscada). Nada de overlay além da legenda.
4. **Elenco**: cartão 600x1000 (sola em 975), cabeça grande, contorno próprio, `Pose` com olhos/boca/sobrancelha/braços/props/suor; resolução 1,5–2x em close. Desenhar a cabeça numa função separada (serve para inserto de lupa/lente).
5. **Atuação (onde mora a "vida")** — por personagem em foco, sempre:
   - **FLUIDEZ primeiro (04/11)**: use `performS`/`keyedS` de `lib/fluid.ts` (beat por FRASE, ≥ 18–20 q entre beats, ease 8–14 q, braços 3 q atrás do tronco com assentamento). A regra antiga "troca de 1 q em todo beat" (`perform`, `stepSway`) gerou tique e foi REPROVADA pelo dono; 1 q só em impacto raro (≤ 1 por plano);
   - piscada calm 40–70 q; expressão troca no máximo a cada 2 beats;
   - troca grande = olho fechado 1–2 q → cara nova; susto = linha 1 q → "O O" + suor + `anticip`;
   - escada de nervoso (4 degraus de ~10 q, cada um via piscada); suor que nasce/escorre/cai em 6 q;
   - personagem fora de quadro age pelo prop (cassetete entra pela borda em 6 q); prop/chapéu atrasa 2 q e passa do ponto;
   - câmera **parada** enquanto o rosto atua; movimento grande começa ~15 q antes da frase que serve.
6. **Câmera** (biblioteca de curvas, copiar números medidos com `keysV`): grua de abertura assimétrica (12 q acelera, 18 freia); grua em arco (tilt atrasa 12 q do zoom); passe de bastão tilt → push (picos 30 q separados); S de 3 pernas (push → recuo → push, ~40 q cada); platô de explicação 0,45 %/q + aceno ±3 px/q; ida e volta lateral (volta ~20 % mais lenta e mais curta, rolagem ∝ velocidade); recuo longo em S (−1,8 → −6,8 %/q); hold final 18–33 q. Truck lateral = `scaleMove(keysV("s",px), truckPx(1, dist, fov))`. Avanço sem subir = canal `k` negativo (não use `z` dolly se a base olha para cima).
7. **Luz/FX + ambiente vivo** (a vida vem do AMBIENTE, não do tique): luz que respira (±6–8 %), chama/fumaça/poeira/tecido em ruído contínuo (`noise1`, `incense`, `motes`), raios de janela (`ray`), poças de luz (`pool`), sombra projetada que treme com a chama (`castShadow`); nada de estado em degrau de 3–8 q. Câmera final sempre por `smoothCam` (σ 5 q), marcha `gearS`, chicote 1–3 por vídeo. Luz conta o que não se mostra (sirene vermelho/azul de 12 q, 3 q depois da palavra); raios de janela aditivos; brilho + sublinhado com lápis (4 q ida, 1 q volta); lupa com inserto de canvas (`drawLens`).
8. **Áudio**: narração em quadro 0; SFX na palavra; música sem copyright (ver CLAUDE.md). Render mudo + `ffmpeg -map` do áudio no fim.
9. **Render**: `TEMP=E:/remotion-tmp npx remotion render src/index.ts <Comp> out.mp4 --codec h264 --crf 16 --gl angle --concurrency 4 --browser-executable "C:/Program Files/Google/Chrome/Application/chrome.exe"`. Prévia: `--scale 0.5`; stills: `COMP=<Comp> REMOTION_TMP=E:/remotion-tmp node scripts/bridge-stills.mjs out/x_ 10,200,… 0.25` + `python scripts/grid.py`.

## Direção de arte (o mundo não pode ser pobre) — detalhes em `estudio-3d/DIRECAO-DE-ARTE.md`
Benchmark: `replica20/world_art.ts` (P2 banco, P4 prédio) · `testes/treino-3d/arte_vs_ref.mp4`/`.jpg`.
- **Densidade**: 3 camadas (1º plano cortado pela borda / meio com personagem + 4–8 props de história / fundo arquitetônico + céu com nuvens e palmeiras). Aberto 25–40 objetos, close 8–15 com fundo desfocado (`cInf` 20–26): o close é mais limpo que o aberto.
- **Modelar em vez de chapar**: frisos, pilastras, molduras, beirais como caixas finas (o InkPass contorna). Pilhas iguais = bloco único (50 caixas soltas = ruído de nanquim).
- **Textura**: toda superfície grande com gradiente de luz + variação por peça + desgaste/sujeira + traço fino em tom escuro da própria cor (não preto). `tbox` p/ UV em metros; `SOFT 0.5`.
- **Paleta**: amostrar 6–10 cores dos quadros da referência num `PAL`; 1 acento quente por plano sobre base fria.
- **Cartão**: rosto com sombreado radial + AO do cabelo + bochecha, cabelo com brilho e fios, roupa com gradiente e 3 dobras, gota com brilho, **contorno externo grosso por cima** (`olk` 1,2 em close de tele — nunca mais fino que o mundo).
- **Enquadramento**: no beat, cabeça ≥ 25–30 % da altura. Ajuste a **base** da câmera (as curvas são deltas); calcule altura do quadro = 2·d·tan(fov/2).
- **Assets CC0** (Kenney, 685 modelos) para fundo/meio-fundo; herói e props de história em código.
- Céu: raio < distância ao set vizinho (≤ 380 m com sets a 400 m).
- **Medir**: `python estudio-3d/scripts/detalhe.py nosso.mp4 --yt --shots … --json n.json` e `--compare ref.json n.json`. Por plano vs referência: edge ±20 %, cent ≥ ref−5 % (≥ 5,0 bits), ink e reg 0,8–1,4×, tex ≤ 2× (indicativa). edge < 4 % ou cent < 4,5 = mundo pobre, não entregar. `face` automático não é confiável: medir cabeça na prancha.

## Verificação (obrigatória antes de entregar)
**As metas de vida valem JUNTO com as de fluidez. Muito movimento com tique é REPROVADO.**
`python scripts/fluidez.py video.mp4 --label x --out pasta` (raiz do projeto; regras em `LIVRO-DE-REGRAS-v2.md` §6):
| fluidez | ref | aceitável |
|---|---|---|
| degraus/s | 27–42 | ≤ 40 |
| jerk câm (média / p95) | 1,0–1,4 / 3,9–5,6 (calmos) | ≤ 1,5 / ≤ 6 |
| tremor câm % | 20–25 | ≤ 30 |
| câm parada % | 14–16 | 8–30 |
| luz viva % | 48–67 | ≥ 40 |
| chicotes | 1–2 | 1–3 por vídeo |
Vida (revisada com a fluidez: as faixas antigas de pop/ev premiavam tique):
`python estudio-3d/scripts/vida.py video.mp4 --nocap --out pasta` (e `vida_shots.py ref.json nosso.json limites` para réplicas). Faixas medidas na referência RicksClips 20 (sem a faixa da legenda):
| métrica | ref | aceitável |
|---|---|---|
| cam_mag (|fluxo da câmera| px/q a 270x480) | 2,3 (ref04: 2,7) | 1,4–2,8 (abaixo de 2 = câmera tímida: subir com sinos mais longos e amplos, nunca escalando curvas prontas, que quebra o enquadramento) |
| loc_mag (energia local = personagem/prop/parallax) | 1,0 | ≥ 0,8 |
| pop (‰ da tela trocando de forma por quadro) | 2,1 | ≥ 0,4 (alto com degraus/s > 40 = tique) |
| ev_per_s (trocas de pose/expressão por s) | 1,55 | 0,7–2,0 |
| still_loc (% quadros sem nada local mexendo) | 0,6 | ≤ 3 |
| corr. pan por plano (réplica) | — | ≥ 0,8 |
E as métricas de **detalhe** acima (`detalhe.py --yt`). Também: folha de 30 fps nos trechos de câmera rápida (atravessamentos), personagem nunca escondido por teto/porta no enquadramento final de um movimento.

## Armadilhas conhecidas
- **LER ANTES: `estudio-3d/LAB-APRENDIZADO.md`**: regras dos desafios de teste (câmera dentro de prédio, água vista por baixo, tremor depois do smoothCam, versão destruída, noite, enxame instanciado, gigante, zoom log, rota de mapa). Toda técnica nova testada vai pra lá.
- **Pilha fixa**: React 18.3 + @react-three/fiber 8.17 + postprocessing 2.16 + three 0.170 + Remotion 4.0.540. R3F 9/React 19 = quadro vazio sem erro.
- `InkPass.dispose` pode não existir: chame `dispose?.()`; descarte `CardLayer` no unmount (texturas de canvas vazam).
- Remotion renderiza fora de ordem: tudo função pura do quadro; integrações em prefix-sum (rig/cam já fazem). `keyed` ordena as chaves.
- `medir.py`/`vida.py`: o fluxo denso sozinho erra pans rápidos (>10 px/q) → usar cantos rastreados (LK) como em `vida.py`; homografia e afim discordam em dolly com perspectiva (zoom medido cai); quadros de dissolve saem como "trans" e ficam fora das médias; queimar legenda infla `pop` (use `--nocap`).
- Pan em plano de zoom ótico: px/q é na distância focal atual; o `rig` já corrige.
- Cartão `flat` (vista de cima): `spin 0` = topo da textura para cima da tela; `spin π` deixa texto de cabeça para baixo.
- Teto/coluna de carro/porta escondem o cartão: confira o quadro final de cada movimento.
- Windows: Git Bash às vezes vira PowerShell; use caminhos absolutos; `rm -rf` só em pastas de `out/`/scratchpad conferidas (guarda contra apagar fora do projeto); bundles do Remotion enchem o TEMP → `E:/remotion-tmp`.
- **Limpar E:/remotion-tmp depois de todo render/still** (cada chamada copia a pasta public: 919 MB por cópia; encheu 56 GB e travou o disco em 25/11): `rm -rf E:/remotion-tmp/remotion-* E:/remotion-tmp/puppeteer_dev_chrome_profile-*`. Nunca pôr vídeo grande no public de projeto com muitos stills.
- Créditos: nada disso usa Higgsfield (render local = 0 crédito).
