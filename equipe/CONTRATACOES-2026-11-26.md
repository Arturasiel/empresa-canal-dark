# Contratações · estudo de 26/11/2026

Mesmo método do outro projeto (`E:\outro projeto\ESPORTES\EMPRESA.md`): ver o que falta na empresa e separar quem dá pra contratar já (o conhecimento já existe em skill, estudo ou regra) de quem precisa de estudo por fora antes (vídeos, cursos). **A 2ª lista fica pra depois** (decisão do dono, 26/11).

## Equipe atual (5)
| Funcionário | Cargo |
|---|---|
| Teodoro | História e roteiro (Portão v2) |
| Lia | Copy e embalagem (título, capa/1º quadro, gancho, legenda) |
| Íris | Engenharia de prompt (Flow, Higgsfield) |
| Vico | Edição (decupagem, montagem, ritmo, som) |
| Raul | Dados e radar (métricas, minerador, segurança da conta) |

**Furos que apareceram nas últimas semanas:**
- Ninguém cuida da thumb e da capa como arte. A Lia escreve o texto; a arte foi feita por mim.
- Ninguém revisa o inglês do CANAL_C como nativo.
- Ninguém faz o pente fino final: anatomia, bipe de morte, anti-fake, duplicado.
- Agendar e publicar (Publer, TikTok Studio, YouTube Studio) depende de mim de cabeça.
- A animação por código e o 2.5D não têm dono.
- A checagem de fatos e o acervo livre não têm dono.

## A. Dá pra contratar JÁ (o conhecimento já existe)
| # | Nome sugerido | Cargo | De onde vem o conhecimento | Ganho |
|---|---|---|---|---|
| 1 | **Clara** | Designer de thumb e capa | `capa_cinema.py`, thumb.py do CANAL_C, memórias thumb-longo-ia / capa-poster-cinematografica / thumb-shorts-ia, ESTUDO-TITULOS (thumb de 3 elementos) | tira a arte da Lia e de mim; uma thumb A/B por longo |
| 2 | **Rui** | Revisor nativo EN/ES | já existe no outro projeto (`ESPORTES/.claude/agents`) | título, descrição e roteiro do CANAL_C sem cara de tradução; prepara o PT→ES→EN do Dotti |
| 3 | **Vera** | Pente fino antes de postar | CHECKLIST-VIRAL, qa-anatomia, censura de morte, trava anti-fake, duplicado = excluir, selo de IA | nada sai com erro bobo (Duda sem perna, maçã rosa, fala inventada pelo Omni) |
| 4 | **Bia** | Pesquisa, checagem e acervo | ACERVO-LIVRE.md + scripts/acervo.py, CHECAGEM-v3 do crocodilo, regra [VERIFICAR] | fatos com fonte; mídia livre antes de gastar crédito |
| 5 | **Nico** | Animador por código | estudio-3d, skills animated-3d-short, make-2d-video, profundidade-25d, LAB-APRENDIZADO | longos com keyframe e parallax a 0 crédito; tira os takes "só zoom" do Flow |
| 6 | **Pedro** | Publicação e agenda | regras do Publer (workspaces), intervalo de 2 h, descricao-youtube-simples, legenda-CANAL_B, PUBLICAR.md, lições do TikTok/YouTube Studio | agenda certa, comentário fixado, nada no dia errado (o erro de 27 × 26 de hoje) |
| 7 | **Hugo** | Humanizador | skill `humanizador` | narração e legenda sem cara de IA |
| 8 | **Caco** | Cortes (Shorts a partir dos longos) | skill `corte-viral` (pipeline completo de cortes) | cada longo do CANAL_C / CANAL_A vira 3–5 Shorts de graça |

**Ordem sugerida:** Vera → Clara → Pedro → Rui (os 4 corrigem erros que já aconteceram). Depois Nico, Bia, Caco e Hugo.

## B. Precisa estudar por fora antes de contratar (DEPOIS, sem pressa)
| Cargo | O que falta estudar |
|---|---|
| **Estrategista de YouTube / canal novo** | ler YouTube Analytics de longo (CTR × impressões × retenção), o que fazer nas 48 h, quando trocar thumb ou título; ir além das leis do Dotti |
| **Localizador e dublagem** | dublagem por IA (ElevenLabs, Higgsfield) com voz consistente, legenda multi-idioma do YouTube, o "método malandro" na prática |
| **Gestor de comunidade** | responder comentário pra puxar engajamento, posts da aba Comunidade, fixados; transformar comentário em pauta |
| **Música e trilha** | fontes livres sem Content ID (Biblioteca do YouTube e outras), já que o ACE-Step local travou a GPU |
| **Compliance e monetização** | políticas de conteúdo de IA e "inautêntico" do YouTube e do TikTok, YPP 2027, um AdSense por grupo de risco (lei 60 do Dotti) |
| **Diretor de arte por canal** | um mini design system por canal (paleta, fonte, logo, estilo de thumb) pra cada canal novo nascer com cara própria |

## Próximo passo
O dono escolhe quem da lista A entra agora. Cada contratado ganha uma ficha em `EMPRESA/equipe/<nome>.md` e um agente em `.claude/agents/<nome>.md`, no mesmo molde dos 5 atuais.
