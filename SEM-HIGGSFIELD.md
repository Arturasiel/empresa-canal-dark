# Sem Higgsfield: o que usar no lugar

A operação original usava o **Higgsfield** (plano pago, por créditos) para voz, algumas imagens e o link público dos vídeos. Você não precisa dele. A troca é esta:

| Uso no original | Alternativa | Observação |
|---|---|---|
| **Voz / narração** (ElevenLabs pelo Higgsfield, `generate_audio`, `seed_audio`) | **ElevenLabs direto** (site ou API, modelo Turbo/Flash v2.5 ou v3) ou outra TTS (Google TTS, Azure, OpenAI TTS, Piper local grátis) | Exporte em **MP3/WAV 44,1 kHz**. Os scripts só leem o arquivo de áudio (`voz/parteN.mp3`, `voz/narracao.wav`) e não chamam nenhuma API. |
| **Imagem de cena, fundo, cutout** (`nano_banana_pro`, `gpt_image`, Seedream) | **Google Flow → Nano Banana Pro** | Mesma lógica de prompt, com a ficha do personagem anexada. Fundo sem gente: descreva o cenário vazio. |
| **Vídeo** (`generate_video`, Seedance, Kling) | **Google Flow → Veo 3.1 / Omni** | Leia `regras/GUIA-PROMPTS-FLOW-OMNI.md` e `regras/REGRAS-FLOW.md`. Para operar o Flow pelo Chrome, use `ferramentas/flow/_helpers.js`. |
| **Thumb / capa** (Nano Banana Pro pelo Higgsfield + sheets) | **Flow (Nano Banana Pro)** para a arte e **`ferramentas/edicao/capa_cinema.py`** para o título por cima (pôster de cinema) | O `capa_cinema.py` é local (Pillow) e não gasta crédito. Também tem `ferramentas/longo-imagem/montagem/thumb.py` e `ferramentas/estudio-3d/scripts/thumb_texto*.py`. |
| **Link público do vídeo para o Publer** (`media_upload` do Higgsfield → URL do CloudFront) | Suba direto no Publer, ou use um link público seu (Google Drive "qualquer pessoa com o link", Dropbox, R2/S3) | Também dá para postar pelo app do TikTok ou pelo YouTube Studio. |
| **Remover fundo** | `rembg` local (`pip install rembg`) ou o remove-bg do Canva | |
| SFX / música | O Higgsfield nunca fez isso | Use `ferramentas/scripts/sintetizar_sfx.py`, os SFX de `ferramentas/edicao/sfx/`, a Biblioteca de Áudio do YouTube ou música gerada local (ACE-Step). Evite Pixabay (risco de Content ID). |

## Onde o Higgsfield aparece nos arquivos

**Nenhum script de `ferramentas/` chama o Higgsfield.** Todos recebem o áudio, a imagem ou o vídeo já baixados. As menções estão em textos (skills, manuais, agentes). Troque a linha pela alternativa da tabela acima.

| Arquivo | Linha | O que diz | Trocar por |
|---|---|---|---|
| `skills/motion-edit-hyperframes/SKILL.md` | 3, 6, 16, 27, 29, 44, 46 | VO por `generate_audio_batch` (`seed_audio`), cutouts e b-roll no Higgsfield, render no sandbox do Higgsfield | VO = ElevenLabs; cutout = Nano Banana Pro + `rembg`; b-roll = Flow; render local |
| `skills/motion-edit-hyperframes/references/asset-prompts.md` | 1, 3, 5, 6, 13, 19 | modelos, custos e voz do Higgsfield | os prompts continuam valendo; troque modelo e custo pelos do Flow/ElevenLabs |
| `skills/motion-edit-hyperframes/references/hyperframes-notes.md` | 7, 21 | dica de rodar no sandbox do Higgsfield | rode local (Node + Chrome) |
| `skills/motion-edit-hyperframes/references/sound-design.md` | 23 | "o Higgsfield não tem SFX" | (só informativo) |
| `skills/motion-edit-hyperframes/scripts/transcribe_words.py` | 3 | comentário: rodar no sandbox do Higgsfield | rode local com faster-whisper |
| `skills/motion-edit-hyperframes/README.md` | 3, 11, 16 | descrição do pacote | (só informativo) |
| `skills/editor-de-video/SKILL.md` | 18 | imagens com Higgsfield `gpt_image_2_5` | Nano Banana Pro no Flow |
| `skills/stickman-storytelling/SKILL.md` | 3, 89 | opção B: imagem, vídeo e narração pelo Higgsfield | imagem e vídeo no Flow, narração no ElevenLabs |
| `skills/prompt-cinematografico/SKILL.md` | 3 | lista o Higgsfield entre as plataformas | os prompts servem para qualquer gerador |
| `skills/animated-3d-short/SKILL.md` | 87 | "nada disso usa Higgsfield" | (só informativo, render local) |
| `equipe/agentes/iris.md` | 3 | prompts para "Flow/Nano Banana/Omni, Higgsfield" | só Flow |
| `equipe/manuais/clara.md` | 6 | "Higgsfield só se o Flow não servir" | só Flow |
| `equipe/manuais/lia.md` | 163, 330 | capa pôster com Higgsfield `nano_banana_pro` + sheets do Flow | Nano Banana Pro **dentro do Flow** + `capa_cinema.py` |
| `equipe/manuais/pedro.md` | 16 | link público pelo upload do Higgsfield | upload direto no Publer, ou link público do Drive/Dropbox |
| `equipe/manuais/raul.md` | 253 | custo: 3 mil créditos/mês do Higgsfield, voz ~2–3,5 por Short | custo do seu plano ElevenLabs (por caractere) |
| `equipe/manuais/vico.md` | 251 | tabela de custo por clipe | troque pelos custos do seu plano no Flow |
| `equipe/CONTRATACOES-2026-11-26.md` | 10, 40 | Íris "Flow, Higgsfield"; dublagem "ElevenLabs, Higgsfield" | Flow; ElevenLabs |
| `equipe/escola/teoria/04-direcao-edicao-som.md` | 491, 791, 838, 860 | guia de prompt do Seedance (via Higgsfield), fundos com Seedream | o princípio vale para Veo/Omni; fundos com Nano Banana Pro |
| `equipe/escola/teoria/05-plataforma-negocio.md` | 446, 800 | rótulo de IA para fundo fotorrealista (Seedream) | a regra do rótulo vale para qualquer gerador |

Regra prática: quando um texto disser "Higgsfield", leia **"Flow"** se for imagem ou vídeo e **"ElevenLabs"** se for voz.
