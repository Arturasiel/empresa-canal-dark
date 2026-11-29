# Checklist viral — passar em TODO vídeo antes de gerar/renderizar (19/11/2026)

Tirado dos 9 estudos (`MANUAL-VIRAL.md`) + estudo de volume. Cada item diz **onde já está aplicado** no nosso processo.

## Todo vídeo (os 3 canais)
| # | regra | de onde | onde está aplicado |
|---|---|---|---|
| 1 | **1º quadro conta a situação MUDO** (é também a capa) | 04: 75% dos virais × 20% dos flops | Portão item 1 (`prompts/00-retencao.md`); briefs dos agentes |
| 2 | **1ª fala no 0 s já é o problema**; nada de "olá", "E se…?", "continuando" | 04: 0 de 20 virais abrem neutro | Portão item 1; `_flow_prompts.py` avisa se a cena 01 não tem fala |
| 3 | Imagem + texto + fala fazem a **mesma pergunta** em ≤ 3 s | 02 | Portão item 1 |
| 4 | Gancho de apoio até 5 s + **1 despiste** antes da resposta | 02 | Portão item 5 |
| 5 | Corte só com **informação nova**; silêncio só se a imagem contar | 02, 04 | Lei de ritmo |
| 6 | **Pagou, acabou**: Short ≤ 2 s depois da resposta; novela corta ANTES | 02, 04 | Portão item 9 |
| 7 | **Fim em cliff, loop ou soco**. Final feliz fechado = flop | 04 | Portão item 8 |
| 8 | **Pergunta de lado colada no soco**. Nunca "segue pra parte 2" / pedir like | 03 (diretriz TikTok) | Portão item 8; `capcut_montar.py` usa `pergunta` |
| 9 | Emoção de **raiva, ansiedade ou espanto** (é o que faz compartilhar) | 03 | Lei 10 |
| 10 | Nunca 2 vídeos parecidos em sequência no mesmo dia | volume | `TESTES-CANAL_A.md` |

## @CANAL_B (novela de frutas)
| # | regra | onde está aplicado |
|---|---|---|
| 1 | **Esteira de série:** P2 em até 24 h da P1 | agenda / `PLANO-15-DIAS` |
| 2 | Tema: **traição de casal, pai/mãe cruel, rico × pobre** | escolha da história |
| 3 | O personagem **é o material** (a fruta vira a metáfora na fala) | roteiro |
| 4 | **Ironia dramática até 12 s** (o público sabe o segredo) | Escada da Injustiça (`MANUAL-VIRAL` §5) |
| 5 | **75–95 s, ~230 palavras**, plano de 5–6 s, 3–4 vozes | `_flow_prompts.py` avisa < 180 palavras |
| 6 | **Som simples:** corte seco, 1 trilha contínua, SEM whoosh, SEM sax de meme, sem zoom em todo plano | `capcut_montar.py` modo `simples` (padrão desde 19/11) |
| 7 | Postar em **1080p** (testar pelo app com o arquivo original) | teste do EP03 |
| 8 | Capa = 1 quadro, título na zona segura | `capa.py` |

## CANAL_A (Shorts 3D)
| # | regra | onde está aplicado |
|---|---|---|
| 1 | O **tema decide**: corpo por dentro, objeto com segredo, golpe antigo, "e se" com o corpo | lote 46–51 (`estudio-3d/BRIEF-LOTE-19-11.md`) |
| 2 | Régua Zack: ~180 palavras/min, imagem nova a cada 1–1,3 s, pico visual a ~55% | brief 19/11 |
| 3 | Luz de cinema (receita MinaLuz) em golpe e história | brief 19/11 (48, 50) |
| 4 | 1 variável por post, régua 2 posts × mediana | `TESTES-CANAL_A.md` |

## CANAL_D (longo)
| # | regra | onde está aplicado |
|---|---|---|
| 1 | Catástrofe física real + "isso é real" | `longos/hz-calor/` |
| 2 | 7 primeiros segundos confirmam a thumb; cartela de tempo a cada 60–90 s | `longos/hz-calor/capitulos.md` |
