# LAB de aprendizado: 10 desafios (13/11/2026)

Código em `src/videos/lab/` (comp `Lab`, sandbox `src/sandboxes/lab`). O vídeo de teste fica em `out/lab/lab.mp4` (meia resolução, 40 s). É treino e **não deve ser postado**.
Cada desafio tem 120 q e mostra o título no topo. Render: `TEMP=E:/remotion-tmp npx remotion render src/sandboxes/lab/index.tsx Lab out/lab/lab.mp4 --scale 0.5 …`.
**Regra:** tudo o que for aprendido vai pra este arquivo, sempre no formato *o que testei → o que quebrou → regra*.

## Regras gerais que saíram do LAB (valem pra todo vídeo)
1. **A câmera nunca pode ficar dentro de geometria.**
   - Na 1ª prancha, 5 dos 10 planos estavam com a câmera dentro de um prédio. A parede aparecia como um bloco de cor chapada na frente, ou escondia o sujeito.
   - Regra: deixe o lado da câmera aberto (praça ou rua larga) ou confira `cam.pos` contra as caixas. Uma parede lisa de uma cor só ocupando meia tela é sinal disso.
2. **Plano (PlaneGeometry) visto por baixo some.**
   - A água subia acima da câmera e ficava invisível.
   - Regra: use `side: DoubleSide` em água/superfície que a câmera possa cruzar, ou mantenha a câmera acima do nível máximo.
3. **O `smoothCam` (gaussiano σ 3–6) apaga tremor.**
   - Tremor de explosão e de impacto tem que ser somado DEPOIS do filtro: `S.describe = (id,f) => { d = SM(id,f); d.cam.look += A·noise }`.
   - Use decaimento exponencial (A·e^(−t/k)): k 6 q pra impacto, 10 q pra explosão.
4. **Objeto que explode precisa de "versão destruída".**
   - O carro inteiro continuava lá depois do BOOM.
   - Regra: o mundo guarda as duas versões e troca pela flag `d.boom.t ≥ 2`, escondida pelo clarão.
5. **Noite não é só fundo escuro.**
   - O céu é uma esfera NOINK, então `bg` escuro não aparece. Fiz 2 céus (dia/noite) com troca pela flag `d.night`.
   - Também precisa de `sun` baixo (0,3) e brilho quente em cartão (`puffCard` laranja) perto do fogo.
   - Ainda falta: as fachadas continuam claras demais. Na próxima, escurecer o `uLitCol` em ~0,15 e deixar as janelas acesas fazerem o trabalho.
6. **Coisa minúscula e real (mosquito) precisa de escala de leitura, não de escala real.**
   - Com raio 3,5 cm ficou "pimenta-do-reino" gigante cobrindo o rosto. Com 1,4 cm e 1.200 instâncias, lê como enxame.
   - `InstancedMesh` com 1.200–2.400 instâncias renderiza sem custo perceptível. Posição = função pura de (i, f). Ponha `frustumCulled = false`.
7. **Dado no mundo + física real convencem.**
   - Queda: 40 m em `√(2h/g)` = 2,86 s.
   - Gravidade: 10 m dá 1,43 s com g e 1,01 s com 2g.
   - A câmera acompanha `y(t)` com atraso de 5 q (média de y(f) com y(f−5)). Vê-se a aceleração sem perder o personagem.
8. **Gigante: câmera baixa e longe, FOV 60, gente normal desfocada em 1º plano.**
   - Esse é o truque de escala que mais funcionou (o DOF faz o trabalho).
   - O quadro precisa caber inteiro: altura visível = 2·d·tan(fov/2). Pra 60 m: d ≈ 70 m e fov 62.
9. **Zoom cósmico (potência de 10) expõe o "fim do cenário".**
   - Subindo até 600 m, a cidade virou uma faixa no meio de um gramado infinito.
   - Regra: cada escala precisa de conteúdo próprio (bairro → cidade em textura → nuvens passando → mapa). A altura vai em escala log: `h = h0·exp(ln(h1/h0)·u)`.
10. **Rota em mapa: desenhe no MESMO canvas do mapa** (ou nas mesmas coordenadas px→m).
    - O cartão da rota em escala diferente da textura dá linha grossa demais (30 px num cartão de 40 m = 1,2 m de largura) e desencontra da estrada pintada.
    - Use linha de 6–11 px e tracejado de 14/9.

## Desafio por desafio
| # | desafio | técnica | ficou | usar em |
|---|---|---|---|---|
| 1 | Queda 40 m | física `y = h − 4,9t²`, câmera seguindo com atraso, linhas de velocidade ∝ v, squash + poeira no impacto, tremor | bom. Linhas de velocidade fracas em fundo claro (use opacidade alta ou linha escura) | "e se você caísse de…", gravidade, paraquedas |
| 2 | Explosão | clarão 3 q, bola de fogo (blobs que escurecem em fumaça), anel de choque `flat` no chão, 70 destroços instanciados balísticos, fumaça subindo, troca carro→queimado, tremor, FOV abre 6° | **o melhor do LAB** | qualquer "e se explodisse", vulcão, meteoro |
| 3 | Mapa | mapa de mesa em canvas 2048 (fictício), voo de cima → oblíquo, rota se desenhando, pinos caindo com mola | funciona; corrigir escala da rota | viagens, distâncias, "quanto tempo levaria" |
| 4 | Gigante 60 m | escala por câmera baixa e longe + gente normal desfocada | **muito bom** | "tamanho de um prédio" (vídeo 36!) |
| 5 | Enxame | `InstancedMesh` 1.200, órbita + ruído por índice, raio fechando | bom com o ponto pequeno | "mosquitos somem" (vídeo 37), abelhas, formigas |
| 6 | Água subindo | grade 80×40 com ondas na CPU (2 senos), translúcida, personagem boia acima de 1,3 m | funciona. Falta espuma na borda e reflexo | enchente, derretimento do gelo, tsunami |
| 7 | Gravidade 2× | 2 bolas lado a lado, régua de 10 m, tempo aparece no pouso | **didático e claro** | "gravidade dobra" (vídeo 35) |
| 8 | Chicote | `whipOut`/`whipIn` do `shot3` (70 px/q) | ok, mas a métrica conta como "chicote" qualquer movimento rápido (17 detectados) | transições de "mas…" |
| 9 | Fogo à noite | 3 chamas em camadas defasadas, brilho quente, fumaça `incense`, faíscas `motes`, luz tremendo com `noise1` | chama boa, noite fraca (ver regra 5) | acampamento, incêndio, vulcão |
| 10 | Zoom cósmico | subida em escala log 1,5 → 600 m | movimento lindo, cenário pobre no alto (ver regra 9) | "visto do espaço", escala |

## Métricas do LAB (`scripts/fluidez.py`, meia resolução)
- `cam_jerk` 0,77 / p95 2,9: ✅ suave.
- `cam_tremor` 34 %: um pouco acima de 30. Vem do tremor de impacto e da explosão, aceitável nesses planos.
- `cam_hold` 59 %: ❌ câmera parada demais (meta 8–30). Gravidade, água, chicote e enxame estão com a câmera fixa.
  - Lição: até plano "didático" precisa de deriva lenta (push 0,05–0,08 %/q ou órbita 3°).
- `luz_viva_pct` 33,5: ❌ abaixo de 40. Só o fogo e o céu respiram.
  - Lição: ponha `noise1` na luz de todo set (±3–6 %), não só na noite.

## Formato de 1 min monetizável (14/11, a partir da skill "Bonecos 2d - Zac Dark")
O TikTok só paga vídeo com mais de 1 minuto. Por isso o absurdo de 30–45 s precisa de uma versão de **62–70 s**.

**De onde veio:** o modelo é o exemplo José no Egito, com 70 s e cerca de 3,7 palavras/s (`referencias/skill-animated-shorts/exemplos/jose-no-egito/`). A fórmula de roteiro seguida pelos 20 vídeos de referência está em `STYLE_BIBLE.md`.

**Ordem do roteiro:**
1. **Gancho** = paradoxo afirmado como fato, na 1ª frase e sem preparação (10–16 palavras).
2. **Cenário** em 1–2 linhas, com hora, nome e número.
3. **Escada** de 3–6 batidas: os outros duvidam ou riem, e o que está em jogo sobe.
4. **Batida-mistério:** "Peraí…?"
5. **Virada "Sabe por quê?"** → o mecanismo real, explicado com uma analogia do dia a dia.
6. **"Felizmente… / Infelizmente…"**, a dupla seca.
7. **Ponte com você:** "com você é igual…".
8. **Soco final curto** que ecoa o gancho. O vídeo termina na última palavra.

**Regras de produção:**
- Narração rápida e contínua (3,5–4,1 palavras/s), com menos de 1 s de pausa somada no vídeo inteiro.
- Câmera parada em ~80 % dos quadros, mexendo em rajadas que freiam em 8–10 q.

**Versão em outro idioma:**
- Mesma imagem, remapeada para o tempo da nova fala (`ptmap.ts` no exemplo).
- O exemplo usa a voz grátis `edge-tts` (AndrewMultilingual +25 %). Não está instalada aqui. Use como plano B, se faltar crédito de voz.

**Comparação com o nosso código:** os templates são **idênticos** a `src/videos/bridge/` e a `scripts/`. A única diferença é o `Settle` no `Bridge.tsx`, que corrige o still vazio em headless. Nossos stills já funcionam, então a correção não foi aplicada.

## Vídeo "1 ano sem banho" (14/11, teste de humor nº 1): o que o dono corrigiu
1. **Personagem VC sem a linha azul do cinto.** O `VC.torso` (formiga/cast) desenhava um risco azul na calça, e o dono percebeu.
   - Use o `torsoNB` de `sembanho/cast.ts`, ou tire a `p.line([[214,700],[386,700]])`.
2. **Legenda:**
   - nunca com símbolo (♪) no canto; o canto aparece normal;
   - posição `top="75%"`, mais baixa que o padrão de 66 %, que ficava no meio da tela.
3. **Placa, carimbo e cartão nunca saem do quadro.** "PÉSSIMA IDEIA", "LOTADO", "IRÃ", o bipe e o sabonete saíram na 1ª prancha.
   - Antes de renderizar, rode a prancha com o quadro do MEIO e o do FIM de cada plano.
   - Close a 1,8–2 m com fov 42 (a 1,2 m o rosto estoura o quadro).
   - Carimbo de close: `size` ≤ 0,2 e y abaixo do topo do quadro.
4. **Câmera no ônibus:** pegue da frente olhando pra trás. De trás, o encosto do banco esconde o personagem sentado.
5. **Fedor na frente do rosto esconde a reação.** As linhas vão pros lados (x ±0,4) e ficam atrás (z −0,15).
6. **O que funcionou (manter):**
   - balada com piso de material próprio por ladrilho, que troca de cor a cada batida (`BEAT = 30·60/128`);
   - tint colorido nos cartões no ritmo;
   - bactérias com pulo na batida;
   - canto com holofote (`beamCard`) e corte seco pro "Enfim.";
   - trilha cortada no canto.

## Próximos testes (fila)
- Espuma na borda da água + reflexo (cartão espelhado com opacidade 0,3).
- Noite de verdade (regra 5).
- Zoom cósmico com 3 camadas de escala.
- Câmera lenta (bullet time) no meio da explosão: renderizar o mesmo `t` esticado (t' = t·0,2 entre 2 palavras).
- Personagem sendo arremessado pela onda de choque com arco balístico e rotação.
