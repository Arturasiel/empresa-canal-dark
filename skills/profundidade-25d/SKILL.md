---
name: profundidade-25d
description: Transforma uma imagem parada em clipe com profundidade (efeito 2.5D/parallax) localmente, sem crédito e sem GPU, usando Depth Anything V2 Small. Use para planos de paisagem, bicho parado ou cenário em vídeo longo (CANAL_C, canal dark, CANAL_D), quando o dono falar em "keyframe", "zoom lento", "direita pra esquerda", "não precisa animar", "economizar crédito do Flow" ou "profundidade/parallax".
---

# Profundidade 2.5D (imagem → clipe, 0 crédito)

Aprovado pelo pedido do dono (25/11/2026): "muitos vídeos são literalmente um keyframe… zoom in lento ou da direita pra esquerda". Medição dos 73 clipes do crocodilo: o 66 (crocodilo e cobra) era só zoom out, e uns 6 clipes quase não tinham movimento próprio. Esses saem daqui de graça.

## Como roda
- Modelo: `C:/Users/SEU_USUARIO/modelos/depth-anything-v2-small/model.onnx` (99 MB, Apache 2.0, onnx-community no Hugging Face, sha256 `afb6a5c2…a1df10c`). Roda no processador com o `onnxruntime` que já está instalado. Nada de torch, nada de GPU.
- ~50 s por clipe de 5 s em 1080p.
```
python C:/Users/SEU_USUARIO/.claude/skills/profundidade-25d/profundidade.py IMAGEM.png SAIDA.mp4 --mov in --seg 5
```
| opção | uso |
|---|---|
| `--mov in / out / esq / dir / sobe / desce` | `esq` = câmera indo da direita pra esquerda (a cena desliza) |
| `--seg 5` | duração (4 a 8 s; casar com a fala) |
| `--forca 1.0` | 0,6 sutil · 1,0 padrão · 1,3 forte (acima disso estica a borda) |
| `--nevoa 0.3–0.7` | névoa que anda, mais forte no fundo |
| `--poeira 0.3–0.6` | partículas no ar (floresta, deserto, debaixo d'água) |
| `--plano` | keyframe comum sem profundidade (só pra comparar) |
| `--prof` | salva o mapa de profundidade em `SAIDA_prof.png` |

## Como funciona (pra corrigir quando der problema)
1. Mapa de profundidade (perto = branco).
2. Corta em 2 camadas: **frente** (Otsu no mapa, só manchas > 0,4% da tela) e **fundo** com o buraco da frente reconstruído (inpaint só dentro do contorno + 11 px).
3. Cada pixel anda conforme a profundidade: perto mexe ~5× mais que longe (zoom 1,2%→5,5%, deslize 10→52 px por força 1).
4. Névoa e poeira por cima, saída 1920x1080 24 fps sem áudio.

## Quando usar / quando não
- **Usar:** paisagem, céu, mar, floresta, deserto, lava; bicho **parado** em plano aberto ou médio; foto do acervo livre (`ACERVO-LIVRE.md`).
- **Não usar:** bicho que precisa se mexer (nadar, piscar, atacar) → clipe do Flow; close extremo de olho (o mapa erra em textura fina); imagem com água em primeiro plano grande (a água "dobra").
- Mesma imagem pode render 2 planos: `in` agora e `esq` 2 minutos depois.

## Conferência (sempre)
- Olhar o 1º e o último quadro ampliados na borda do bicho: halo borrado = frente grande demais (reduzir `--forca` ou trocar `--mov`).
- Se a "frente" passar de ~45% da tela, o efeito vira zoom de bloco: usar `--forca 0.7` ou `--mov esq`.
- Pele e escama não podem "derreter": se acontecer, a imagem não serve, use clipe.

## Lições
- 1ª versão (deslocar a imagem inteira pelo mapa) deixou fantasma no focinho → trocado por camadas.
- 2ª versão: fundo reconstruído numa faixa de 45 px aparecia como mancha borrada → reconstruir só o buraco (11 px).
- Testes em `<PASTA_DO_PROJETO>/_acervo/teste-profundidade/`.
