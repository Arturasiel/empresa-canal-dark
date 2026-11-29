---
name: prompt-cinematografico
description: Escrever prompts de vídeo e de imagem com direção de câmera e fotografia (plano, ângulo, lente, movimento, luz, cor, profundidade, consistência e sequência de planos) para Flow (Veo 3.1 / Omni), Kling, Seedance, Sora, Runway e geradores de imagem (Nano Banana, GPT Image, Seedream, Midjourney). Use ao montar ou revisar qualquer prompt de clipe ou de imagem de cena, ao decupar um roteiro em planos, ou quando o dono pedir "mais cinema", "mais realismo" ou "direção de câmera".
---

# Prompt cinematográfico

Fonte: estudo de 118 vídeos de 23/11/2026, em `<PASTA_DO_PROJETO>\referencias\estudo-prompt-cinematografico-2026-11-23\ESTUDO.md`, com os links de cada regra. A comparação com os nossos prompts do Flow está em `COMPARACAO.md`, na mesma pasta.

Esta skill não substitui as regras do projeto. No CANAL_B, o `REGRAS-FLOW.md` continua mandando: 1 plano por clipe, contato desenhado, sem texto, quantidade exata de personagens, atuação v3, câmera que respira. Aqui entra só a camada de fotografia.

## 1. Regras de ouro
1. **Câmera sempre escrita.** Sem ela, o modelo escolhe sozinho e muda a cada geração.
2. **Movimento = intenção + alvo + fim.** Ruim: "push-in". Bom: "slow push-in toward her face, ending in a close-up on the word X".
3. **Uma ação dominante por clipe.** Ação demais vira fast-forward ou deformação.
4. **Luz = fonte + direção + qualidade + cor.** "Soft warm 3200K sun from the door on the LEFT, gentle rim light, soft fill". Nunca "nice / cinematic lighting".
5. **DNA visual fixo** (estilo, lente por tipo de plano, luz, grade), igual em todos os prompts da série. Só a ação muda.
6. **Com imagem inicial e referências, o texto cuida de ação e câmera.**
   - Descrição completa do personagem uma vez só.
   - Depois, use uma etiqueta curta ("the girl").
7. **Literal no plano.** Escreva "extreme close-up of the face", não "closeup". Escreva "seen from below", não só "low angle".
8. **Câmera posicionada** vence ângulo genérico: "camera at the girl's eye level, looking up at her".
9. **No tracking, a ação do sujeito vai na mesma frase da câmera.** Senão ele congela.
10. **Prompt em inglês, fala no idioma** ("Brazilian Portuguese"), e "no subtitles".

## 2. Estrutura por modelo
| Modelo | Ordem | Observações |
|---|---|---|
| **Veo 3.1 (Flow)** | formato + plano + luz na 1ª frase → sujeito → ação → cenário → câmera → composição → luz e cor → áudio → diálogo | Sem memória: no texto-para-vídeo, redescreva tudo. Fala ~8 s. Criança pequena = sem áudio. Diálogo em ordem: "First A says: … Then B answers: …" |
| **Omni Flash (Flow)** | o nosso JSON: preserve → style → camera → action (com timeline) → lighting → audio → negative | 4–10 s. Entende "dolly in", "orbit", "tracking" (trava no alvo) e "follow" (mesma velocidade). Troca de plano dentro do clipe erra o enquadramento: corte na edição |
| **Kling** | com imagem: sujeito → ação → "while the camera…". Só texto: câmera primeiro | Multi-shot: até 6 planos, 512 caracteres cada, 15 s no total. "fixed lens" = parado, "rotating lens" = órbita. Zoom out falha: use o quadro final |
| **Seedance** | cabeçalho de global look (lente, profundidade, grão) → refs @image1 → personagem → cena → "Shot 1 [0–3s]…" → som → negativos | 5–7 planos em 15 s. "continuous single shot" = 1 plano. No máximo 3 personagens. "No music" pode ser ignorado |
| **Sora 2** | intenção da cena → planos com tempo → parágrafo "lighting & tone" repetido | Plano, ângulo e luz funcionam bem; movimento de câmera é fraco |
| **Runway** | câmera → ação → ambiente | A ordem das ações no texto = a ordem na tela |
| **Imagem** | sujeito → ação → cenário → composição (plano, terços, camadas) → câmera (ângulo, altura, lente, f-stop) → luz → estilo → exclusões | Nano Banana: até ~6 refs, prompt improver desligado. Midjourney: a palavra que vem antes pesa mais, e JSON piora. Grade 3x3 vai até 9 quadros |

## 3. Checklist antes de mandar
- [ ] **Plano:** wide / medium / close-up / extreme close-up / insert.
- [ ] **Ângulo e altura:** eye level, "seen from below" (poder), high angle (vulnerável), OTS (câmera atrás e acima do ombro), Dutch (raro).
- [ ] **Lente:**
  - 24 mm: grupo, situar;
  - 35 mm: dois, natural;
  - 50 mm: OTS e fundo, íntimo;
  - 85 mm: close;
  - 100 mm macro: detalhe.
  - Junto com a lente, profundidade de campo: "shallow depth of field, face sharp".
- [ ] **Movimento** com emoção, alvo e fim (tabela §4), velocidade ("slow" / "fast") e "single continuous shot".
- [ ] **Profundidade:** algo desfocado em primeiro plano, sujeito no terço, fundo em camadas.
- [ ] **Luz:** key (fonte e lado), rim/back light, fill, temperatura. A mesma em todos os planos do lugar.
- [ ] **Estado fixo** de objeto e figurino nos negativos ("the slice stays on her head").
- [ ] **Gag física:** "normal real-time speed, no slow motion".
- [ ] **Quem não fala:** boca fechada e o que faz.
- [ ] **Negativos específicos da cena**, além dos genéricos.

## 4. Movimento → emoção
| Quero | Use |
|---|---|
| "isso importa", intimidade, perceber | slow push-in / dolly in |
| choque, piada | crash zoom / snap zoom (se não obedecer, faça na edição) |
| pânico, vertigem | dolly zoom (vertigo) |
| solidão, contexto, despedida | dolly out / pull back |
| escala, revelação, fim | crane up / pedestal up |
| apresentar personagem, poder | slow arc ou orbit 180 (melhor que 360) |
| acompanhar, jornada | tracking / following / leading (ação do sujeito na mesma frase) |
| mudar a atenção sem corte | rack focus "from X to Y" |
| observar, tensão | static (mas "the characters keep moving and breathing") |
| realismo cru | handheld: é o que menos sai; prefira tremor na edição |

## 5. Receitas de sequência de planos
- **Cena de diálogo:**
  1. abertura GERAL 24 mm, slow truck com primeiro plano passando;
  2. médio de dois, 35 mm;
  3. OTS / contracampo, 50 mm, com o fundo travado ("door behind A, counter behind B");
  4. close, 85 mm, push-in na fala-chave;
  5. reação muda, 85 mm;
  6. detalhe / ECU do objeto.
- **Ação:**
  1. low angle tracking ("seen from below… while he runs");
  2. extreme close-up do olho ou da mão, em clipe separado;
  3. wide de consequência, pull back.
- **Gancho → contexto → clímax → resolução:**
  1. close com push-in;
  2. inserto com tilt;
  3. OTS médio;
  4. aberto com crane up.
- **Cobertura barata:**
  - clone o prompt-mestre e troque UM item (só câmera e lente) para ter 3–4 ângulos com a mesma luz;
  - corte na ação: gere o mesmo gesto pelos dois lados;
  - repita a última fala no começo do clipe seguinte, para ter sobra no corte.
- **Movimento difícil** (zoom out, órbita, crane): quadro inicial + final, de preferência gerados juntos numa imagem de dois painéis.
- **Antes de gastar vídeo:** storyboard em imagem (grade 3x3 ou um still por plano), conferido.

## 6. Consistência
- **Sheet de 3 painéis:** close + frente + 3/4 de costas, luz chapada, fundo cinza, sem rosto na vista de corpo inteiro. Anexe a sheet mesmo quando já há quadro inicial.
- **Locação** vazia, em 3/4, como referência. Ela trava a grade de cor do episódio.
- **Erro de detalhe:** corrija a imagem, não o prompt de vídeo. Pose nova: gere imagem nova antes.
- **Menos objetos de cena = menos erro.** Descreva o objeto com precisão ("a single white sheet of paper").

## 7. Erros que custam crédito
- Filme inteiro num clipe; câmera sem alvo; redescrever o personagem num prompt com imagem inicial.
- Movimento de corpo rápido e complexo (as mãos derretem); pull back num plano já aberto.
- Nome do sujeito sobrepondo o ângulo: "OTS of a pilot" abre no rosto; "OTS inside a cockpit" acerta.
- Palavra de clima ("romantic", "tense") vaza para a expressão.
- Marca ou evento real (recusa); texto em objeto (sai ilegível).
- "Regenerar" repete quase igual: para mudar, reescreva.
- **Custo:** rascunho em 360/480p ou no modelo Fast, 1 saída por vez, e só o vencedor no final. Mostre o custo ao dono antes de gerar.
