# Empresa de vídeo para canal dark (faceless)

Este pacote é uma "empresa" de produção de vídeo que roda dentro do **Claude Code**. Ela serve para canal sem rosto no YouTube e no TikTok: Shorts 3D, novelinha de IA, longo narrado com imagem e vídeo.

- **Gerente:** o próprio Claude Code. Você conversa com ele e ele distribui o trabalho.
- **Funcionários:** os agentes em `equipe/agentes/`. Cada um tem uma função (roteiro, título, edição, pente fino…) e um manual em `equipe/manuais/`.
- **Ferramentas:** skills em `skills/` (o "como fazer" de cada tarefa) e scripts Python/Node em `ferramentas/`.
- **Regras da casa:** `regras/` (retenção, gancho, título, palavras proibidas, regras do Google Flow).

Tudo aqui foi tirado de uma operação real e limpo de dados pessoais. Nos textos, os canais de origem aparecem como **CANAL_A** (Shorts 3D "e se você…"), **CANAL_B** (novelinha de frutas no TikTok), **CANAL_C** (longo em inglês, narrado com imagem) e **CANAL_D** (longo com stickman em 3D). Troque pelos seus. **O dono** é você.

---

## 1. O que instalar

| Programa | Para quê | Como conferir |
|---|---|---|
| **Claude Code** | o gerente e os agentes | `claude --version` |
| **Python 3.12** | todos os scripts de `ferramentas/` e várias skills | `python --version` |
| **ffmpeg** (no PATH) | corte, mixagem, render final | `ffmpeg -version` |
| **Node 20+** | HyperFrames, estúdio 3D | `node --version` |
| **faster-whisper** | tempo de cada palavra da narração | `pip install faster-whisper` |
| Pacotes Python | `pip install numpy pillow opencv-python onnxruntime` | |
| **Remotion** | só se for usar o estúdio 3D (`ferramentas/estudio-3d`) | `cd ferramentas/estudio-3d && npm install` |

Contas que ajudam:
- **Google Flow** (labs.google): imagem com Nano Banana Pro, vídeo com Veo/Omni.
- **ElevenLabs** (ou outra TTS): narração. Leia o `SEM-HIGGSFIELD.md`, porque a operação original usava o Higgsfield para isso.
- Publer ou o agendador do próprio TikTok e do YouTube Studio para publicar.

## 2. Como instalar a empresa

1. Crie uma pasta para o seu projeto (ex.: `D:\MEU-CANAL\`) e abra o Claude Code nela.
2. **Agentes** → copie `equipe/agentes/*.md` para `D:\MEU-CANAL\.claude\agents\`.
3. **Manuais** → os agentes procuram o manual em `EMPRESA\equipe\<nome>.md`. Copie:
   - `equipe/manuais/*.md` → `D:\MEU-CANAL\EMPRESA\equipe\`
   - `equipe/escola/teoria/` → `D:\MEU-CANAL\EMPRESA\escola\teoria\`
   - `regras/MANUAL-VIRAL.md`, `regras/CHECKLIST-VIRAL.md` → raiz do projeto; `regras/00-retencao.md` → `D:\MEU-CANAL\prompts\`
4. **Skills** → copie cada pasta de `skills/` para `C:\Users\SEU_USUARIO\.claude\skills\` (ou para `.claude\skills\` dentro do projeto).
5. **Troque os caminhos.** Nos arquivos, `<PASTA_DO_PROJETO>` = a pasta do seu projeto e `SEU_USUARIO` = o seu usuário do Windows. Peça ao Claude: *"troque `<PASTA_DO_PROJETO>` por D:\MEU-CANAL em .claude/agents e EMPRESA"*.
6. **Escreva o seu `CLAUDE.md`** na raiz do projeto, com as regras da casa: idioma, canais, orçamento de crédito, o que nunca fazer. Os agentes leem esse arquivo antes de tudo. Pode começar copiando os pontos de `regras/CHECKLIST-VIRAL.md`.

> Alguns agentes citam arquivos que não vieram (ex.: `HISTORIAS-MODELADAS`, `TESTES-CANAL_A.md`, `PUBLICAR.md` de vídeos antigos). Eles eram do canal original. Crie os seus com o tempo, ou peça ao gerente para ignorar essas leituras.

## 3. Quem é quem na equipe

| Agente | Função |
|---|---|
| **Teodoro** | roteiro, premissa, escada, nota do Portão |
| **Lia** | título, capa, 1ª frase, legenda, pergunta final (10 opções, top 3) |
| **Hugo** | humanizar o texto (tirar cara de IA) |
| **Bia** | checar fatos e achar vídeo/imagem livre de direitos |
| **Íris** | prompts de imagem e vídeo (Flow, Nano Banana, Omni) |
| **Vico** | decupagem, edição, som, ritmo |
| **Nico** | animação por código (estúdio 3D, parallax 2.5D) |
| **Clara** | thumb e capa |
| **Caco** | cortes de Short a partir de um longo |
| **Vera** | pente fino antes de publicar |
| **Pedro** | publicação e agenda |
| **Raul** | métricas, radar, decidir testar/matar/escalar |
| **Rui** | revisão nativa de inglês e espanhol |

Para chamar um: *"Teodoro, escreve um roteiro de Short sobre X"*. Ou deixe o gerente escolher.

## 4. O fluxo de um vídeo

1. **Roteiro** (Teodoro): escreva o final antes do começo. Siga as 10 leis de `regras/00-retencao.md`.
2. **Portão:** nota mínima de 16/20. Roteiro reprovado não gasta crédito nem vai para o render.
3. **Embalagem** (Lia + skill `hook-engineering`): 10 títulos/ganchos com nota, top 3, e o vídeo tem que pagar o que promete. Depois o Hugo humaniza o texto.
4. **Checagem** (Bia): todo nome, ano, lugar e número com fonte, senão `[VERIFICAR]`.
5. **Prompts** (Íris + skill `prompt-cinematografico` + `regras/GUIA-PROMPTS-FLOW-OMNI.md`): 1 plano por clipe, câmera, luz e ação.
6. **Geração:** voz (ElevenLabs), imagem e vídeo (Flow). Mostre o custo antes e gere em lotes pequenos.
7. **Edição** (Vico):
   - `ferramentas/edicao/montar.py` + `gera_ep_EXEMPLO.py` para a novelinha;
   - `ferramentas/longo/` e `ferramentas/longo-imagem/` para o longo;
   - `ferramentas/estudio-3d` para o 3D por código;
   - SFX na palavra certa.
8. **Pente fino** (Vera): anatomia quadro a quadro, fala inventada pela IA, palavras proibidas (`regras/REGRAS-PALAVRAS.md`), legenda, duplicado.
9. **Publicação** (Pedro): pelo menos 2 h entre posts da mesma conta e legenda curta com 3 hashtags. Depois o Raul lê os números em 2 h, 24 h, 48 h e 7 dias.

## 5. Mapa da pasta

```
equipe/agentes/       13 agentes (copiar para .claude/agents)
equipe/manuais/       manual de cada agente (para EMPRESA/equipe)
equipe/escola/teoria/ 5 apostilas: copy, psicologia, roteiro, direção/edição/som, plataforma
skills/               16 skills (copiar para ~/.claude/skills)
ferramentas/edicao/   montagem da novelinha, voz por energia, capa pôster, SFX sintetizados
ferramentas/flow/     _helpers.js (atalhos para operar o Google Flow pelo Chrome)
ferramentas/scripts/  acervo livre, SFX sintetizados, tempo de fala, medidor de fluidez
ferramentas/longo/    narração em partes, mix com ducking, âncoras
ferramentas/longo-imagem/ longo com imagem: conferir voz, montagem, mix, thumb, QA
ferramentas/estudio-3d/   biblioteca Remotion + three.js (src/lib), scripts de QA, direção de arte
regras/               manual viral, checklist, retenção, gancho, título, palavras, Flow, Dotti
SEM-HIGGSFIELD.md     o que trocar se você não usa Higgsfield
NAO-INCLUIDO.md       o que ficou de fora e por quê
```

Os scripts de `ferramentas/` são **exemplos reais**: têm caminhos e nomes de arquivo do projeto original. Abra, leia o cabeçalho e ajuste antes de rodar. O mais fácil é pedir ao Claude: *"adapta o montar.py para o meu episódio em D:\MEU-CANAL\ep01"*.

## 6. Regras que valem sempre

- Nunca inventar fato. Na dúvida, `[VERIFICAR]`.
- Palavras de morte (morrer, morte, morto…) levam bipe no áudio e nunca aparecem escritas. A lista completa está em `regras/REGRAS-PALAVRAS.md`.
- Nada de gore. Imagem gerada sai sem texto, e o texto vai por cima na edição.
- Modele a estrutura dos vídeos grandes do nicho, mas nunca copie falas, personagens nem vídeo de outra pessoa. Reupload é proibido.
- Mostre o custo antes de gerar e nunca passe do orçamento sem perguntar.
