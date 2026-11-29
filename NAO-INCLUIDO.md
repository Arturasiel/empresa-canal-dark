# O que ficou de fora (e por quê)

## Skills de terceiro sem licença clara
| Skill | Motivo |
|---|---|
| `make-2d-video`, `new-video`, `render-video`, `video-sound`, `video-styles` | São do plugin comercial **aiTrends 2D Studio** (autor "aiTrends") e vêm sem arquivo de licença. Quem quiser usa o plugin original. O agente Nico e alguns manuais ainda citam o "aiTrends". Ignore essas partes ou instale o plugin por conta própria. |

`yt-script` e `yt-viral` **entraram**: são do pacote `youtube-agent-skill` de Jake Schincariol, com licença MIT, e o `LICENSE` está em cada pasta.

## Dados pessoais e das contas do dono original
- Nome, e-mails, caminhos com o usuário do Windows, contas do Google/Flow, workspaces e tokens do Publer, IDs de voz e de preset do Higgsfield. Foram trocados por `<PASTA_DO_PROJETO>`, `SEU_USUARIO`, `WORKSPACE_A`, `<ID_DA_VOZ>` ou removidos.
- Nomes dos canais e das contas (trocados por CANAL_A–D) e menções a outros negócios do dono (trocadas por "outro projeto" ou "outro negócio").
- Seções com números das contas originais (views, medianas, auditoria de títulos agendados, plano por canal) foram retiradas de:
  - `regras/ESTUDO-TITULOS.md` §1.3, §4 e §5;
  - `regras/ESTUDO-GANCHOS.md` §4.1 e §5;
  - `regras/REGRAS-DOTTI.md` ("O que aplicar nos nossos canais", "Onde ele discorda", "Vídeos deste estudo").
  - Também saíram linhas soltas em `equipe/manuais/raul.md`, `regras/MANUAL-VIRAL.md` e na skill `encontrar-o-que-funciona-canal`.
- `EMPRESA/estudos/ENGAJAMENTO-2026-11-25.md`: estudo de mercado com @ de contas de terceiros e comentários de pessoas reais.
- `EMPRESA/equipe/_versoes/`: versões antigas dos manuais, com o histórico interno.
- `EMPRESA/escola/licoes/`: lições datadas, ligadas às contas e aos testes originais.
- `EMPRESA/ferramentas/` (minerador, leitor do YouTube): tinha logs e buscas das contas originais.
- `skills/motion-edit-hyperframes/templates/primos/data/assets.json`: URLs privadas de arquivos no CDN do Higgsfield (com ID de usuário). Sem esse arquivo, `fetch_assets.sh` e `gen.py` do template não baixam a mídia de exemplo. Gere os seus assets e crie o `assets.json` no mesmo formato.

## Transcrições e conteúdo de terceiros
- `EMPRESA/escola/corpus/` (91 MB): transcrições e fichas de vídeos de outros canais.
- As transcrições do Giovanni Dotti (`referencias/giovanni-dotti-*`). Veio só o resumo `regras/REGRAS-DOTTI.md`, com citações curtas e minuto do vídeo.
- Os IDs de vídeos do YouTube citados nos estudos foram trocados por `<ID_VIDEO>`. As marcas curtas do tipo `[mX1x 16:27]` ficaram, porque não identificam o vídeo sozinhas.
- O modelo de treino `src/videos/replica20` do estúdio 3D é uma réplica quadro a quadro de um vídeo de terceiro, feita só para treino.

## Mídia pesada e binários
- Modelo `depth-anything-v2-small/model.onnx` (99 MB, Apache 2.0) da skill `profundidade-25d`. Baixe do Hugging Face (onnx-community) e ajuste o caminho no `profundidade.py`.
- `.venv`, modelos e `site-packages` da skill `corte-viral` (~427 MB). Instale com `INSTALAR.md` + `requirements.txt`.
- `estudio-3d`: `node_modules/`, `out/`, `public/` (assets e renders), `audio/`, `src/videos/`, `src/era01/`, `src/sandboxes/`, `Root.tsx`/`index.ts` (registram vídeos que não vieram) e os BRIEFs dos lotes. Para usar a `src/lib`, crie o seu `Root.tsx` com as suas composições (`npx create-video` mostra o formato).
- `uai3.wav` (é uma voz, não um SFX sintetizado), vídeos, MP3, imagens e qualquer arquivo acima de 1 MB.

## O que você precisa criar
- O seu `CLAUDE.md` (regras da casa).
- `TESTES-<CANAL>.md` e a planilha de posts que o Raul cita.
- As pastas de cada vídeo (`ROTEIRO.md`, `partes.json`, `voz/`, `PUBLICAR.md`), que os scripts de `ferramentas/` esperam encontrar.
