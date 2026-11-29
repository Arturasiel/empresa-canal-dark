# Guia de prompts: Google Flow (Omni Flash 1.1/1.2 + Nano Banana Pro)

Estudo de 09/11/2026 para o @CANAL_B (micro-dramas 3D estilo Pixar, cabeças de fruta, falas em PT-BR).
Base: nosso guia (`guia_producao_video_ia_flow_replicavel.txt`), os erros do `APRENDIZADOS-MODELO-FRUTAS.md` e o `PROMPT-4C-REFAZER-E-CONTINUAR.txt`. Ler junto com o APRENDIZADOS.

**Força da evidência** (vai em cada regra):
- **[OFICIAL]**: help do Flow, docs da Google (AI Studio, Cloud, DeepMind).
- **[VÁRIOS]**: vários criadores ou guias independentes dizem o mesmo.
- **[UM]**: um relato só, ou um fornecedor terceiro que usa a API.
- **[NOSSO]**: aconteceu nos nossos lotes (EP01 do Teste do Vô).
- **[HIPÓTESE]**: dedução nossa. Testar antes de virar regra.

---

## 0. As 6 descobertas que mudam o jogo

1. **O Flow tem "Characters": personagem salvo com 1 ou 2 imagens + uma VOZ fixa.** Você chama no prompt com `@Nome`, e a voz vai junto. Isso ataca o problema 1 (identidade) e o 4 (voz) de uma vez. [OFICIAL] https://support.google.com/labs/answer/16935308 · https://support.google.com/flow/answer/16894016
2. **A voz pode ser fixada.** Existem vozes prontas e vozes custom (voz base + "Voice Performance" descrevendo sotaque e timbre). No prompt: `@Voice: Nome`. **Só funciona no modo Ingredients**; nos outros modos, dá erro. [OFICIAL] https://support.google.com/flow/answer/16894016
3. **O agente tem uma opção "Confirm before generating" = Always/Never.** Com **Never**, ele gera e gasta crédito sem pausar. Isso resolve o problema 5 na raiz. Também dá pra salvar "Agent Instructions" valendo pro projeto inteiro. [OFICIAL] https://support.google.com/labs/answer/17093911
4. **No R2V/Ingredients, a imagem da cena NÃO é o primeiro quadro: ela é só mais uma referência.** Na API, referências e frames não se combinam na mesma chamada. Composição travada exige o modo Frames. Por isso o R2V "não respeitou" a composição (problema 6). [UM: Runware, docs da API 1.1; a doc oficial trata os dois como modos separados] https://runware.ai/docs/models/google-gemini-omni-flash-1-1/guides/reference-driven-video.md · https://aistudio.google.com/docs/omni.md.txt
5. **O limite oficial do Omni 1.2 é de 6 imagens de referência, até 3 por personagem, para no máximo 2 personagens referenciados.** O Video_08 (5 personagens + cena = 6 refs) estava fora do que o modelo garante. [OFICIAL, API] https://aistudio.google.com/docs/omni.md.txt
6. **O Omni corta a cena sozinho, por padrão.** Para um plano só, é preciso pedir "single continuous shot, no scene cuts". Também não existe campo de negative prompt: o nosso `"negative_prompt"` vira texto comum dentro do prompt. [OFICIAL] https://aistudio.google.com/docs/omni.md.txt · [UM] https://runware.ai/docs/models/google-gemini-omni-flash-1-1/guides/prompting.md

---

## 1. Regras práticas

### A. Como o Omni lê o prompt

1. **Use os 5 blocos: enquadramento e movimento de câmera, estilo, luz, local, ação.** São um checklist, não uma ordem obrigatória. Se a cena não precisa de um bloco, ele sai. [OFICIAL] https://deepmind.google/models/gemini-omni/prompt-guide/
2. **Abra pela câmera.** As primeiras palavras definem a "gramática" do resto. É o mesmo padrão do Veo 3.1: Cinematografia → Sujeito → Ação → Contexto → Estilo. [UM, Runware] + [OFICIAL, Veo] https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1
3. **Prompt curto: 3 ou 4 frases de cena, mais a fala.** O Omni "não precisa de instruções precisas": descreva a intenção e ele completa. Prompt longo é mais difícil de iterar e raramente sai melhor. [OFICIAL] DeepMind + [UM] Runware
4. **Uma instrução de câmera por clipe, com o nome do movimento.** "Naming a move gets you that move": nomeie o movimento em vez de descrever o efeito. O vocabulário que a Google cita para o Omni:
   - parado: `static`, `locked off`, `fixed`;
   - movimento: `push in`, `punch in`, `dolly zoom`;
   - plano contínuo: `one continuous shot`, `oner`;
   - posição: `over the shoulder`.
   No Veo vale também `tracking`, `crane`, `slow pan`, `POV shot`, `two-shot`, `close-up`, `low angle`, `shallow depth of field`. [OFICIAL] DeepMind Omni + Cloud Veo 3.1 · [VÁRIOS] uma instrução só
5. **Para um plano só, escreva `single continuous shot, no scene cuts`.** Sem isso, o modelo pode cortar dentro do clipe, e personagens trocam de lugar no corte. [OFICIAL] AI Studio. Que o corte interno cause troca de identidade é [HIPÓTESE].
6. **Não existe negative prompt no Omni.** As exclusões vão no próprio texto, de preferência em forma positiva ("empty street" em vez de "no cars"). Exceção útil, citada pela própria Google: `No music`, `No subtitles`. [OFICIAL] AI Studio + Cloud Veo/Nano Banana
7. **JSON ou texto corrido?** Não há teste confiável mostrando que JSON funciona melhor. Os exemplos oficiais da Google são todos em texto corrido. O modelo lê tokens, e as chaves do JSON viram ruído. **Decisão:** manter a tabela/JSON no nosso script (organização), mas mandar ao Flow um prompt em texto corrido curto, com rótulos simples (`Audio:`, `SFX:`, `Ambient noise:`), que é o formato da Google. [VÁRIOS] https://www.morphstudio.com/article/ai-video-generation-are-json-prompts-really-better-than-natural-language · https://chasejarvis.com/blog/does-json-prompting-actually-work-tested-with-nano-banana/ · [OFICIAL] rótulos `SFX:`/`Ambient noise:` no guia do Veo 3.1. Que texto corrido supere o nosso JSON é [HIPÓTESE]: testar A/B em 3 cenas.
8. **Cite TODOS os ingredientes pelo @nome e diga o papel de cada um.** O prompt precisa bater com as referências anexadas. Ingredient anexado e não citado, ou citado e não anexado, gera conflito. [OFICIAL] https://support.google.com/flow/answer/16353334
9. **Não descreva a aparência de quem já tem referência.** Diga só o que ele faz. A referência carrega o visual, e re-descrever faz o modelo reinterpretar. Feche com uma "pin clause" curta: o que não pode mudar. [UM] useapi (testes com @character) + Runware · [NOSSO] guia atual
10. **Timecodes funcionam** (`[0-3s] … [3-6s] …`, ou `[00:00-00:02]` no Veo). Servem para vários planos num clipe só. [OFICIAL] AI Studio + Cloud Veo 3.1
11. **Para corrigir: mude uma coisa e escreva "Keep everything else the same."** Prompt de edição deve ser simples, porque prompt descritivo demais muda coisas sem querer. [OFICIAL] AI Studio

### B. Ingredientes, limites e versões

12. **Limites de referência (API, Omni 1.2):**
    - até 6 imagens, até 3 por personagem, no máximo 2 personagens;
    - até 3 vídeos de referência de até 3 s (só 1 vídeo se o clipe passar de 10 s);
    - o áudio dos vídeos de referência é ignorado.
    No Flow, um Character aceita 1 ou 2 imagens. O limite exato do Flow não está publicado. [OFICIAL] AI Studio + help Labs. O terceiro useapi fala em 7 slots e 5 vozes no Flow [UM].
13. **Referências boas para identidade:**
    - imagem limpa, fundo liso, rosto e roupa visíveis;
    - o melhor tipo é o meio corpo (cintura pra cima);
    - corpo inteiro, grupo e fundo cheio enfraquecem a identidade;
    - todas as imagens com o mesmo "look" (luz e estilo).
    [OFICIAL] help do Flow ("plain or segmented backgrounds", "consistent look") + [UM] Runware (meio corpo)
14. **Omni 1.1 × 1.2:**

| | 1.1 | 1.2 |
|---|---|---|
| Duração | 4, 6, 8 ou 10 s | 3 a 15 s, qualquer segundo inteiro (assinante; sem assinatura, 3 a 10 s) |
| Extend | não | sim: +3 a 10 s por vez, só na web; na API, até 30 s no total |
| Upscale | — | 360p → 1080p (4K no Ultra) |
| Custo | 360p = 1/3 do 720p | cobrança por duração; a API diz −30% (US$ 0,07/s em 720p). O custo em créditos do Flow não está publicado, conferir na caixa de prompt |
| Fim | desligado em 05/12/2026 (na API, redireciona pro 1.2 em 03/12) | atual. Google: "higher visual quality and consistency" |

[OFICIAL] https://support.google.com/flow/answer/16352836 + AI Studio · custo 1.2: [UM] https://letsdatascience.com/news/google-launches-gemini-omni-12-flash-with-15-second-video-ch-678ef595

15. **Migrar para o 1.2 já.** O 1.1 sai em 26 dias. Com o 1.2, a duração passa a ser exata (5 s, 7 s…), sem arredondar pra 6/8 e pagar segundo à toa. [OFICIAL]

### C. Identidade com 2 ou mais personagens (problema 1)

16. **Cada personagem do elenco vira um Character no Flow** (sheet + voz), chamado no prompt por `@Nome`. Nada de anexar a sheet como imagem solta. [OFICIAL] existência e uso · que isso reduz a troca de identidade é [UM] useapi + [HIPÓTESE]
17. **No máximo 2 personagens referenciados por clipe** (limite oficial do 1.2). Personagem a mais: fica de fora do quadro, vira silhueta ou fundo desfocado, ou a cena se divide em planos. [OFICIAL] limite · [NOSSO] o Video_08 com 5 personagens errou
18. **Ancore cada personagem por 3 coisas: `@Nome` + lado da tela (LEFT/RIGHT) + uma ação só dele.** O terceiro que testou o Omni com 2 characters usou exatamente "@character_1 on the LEFT side of the frame…", e funcionou. [UM] https://useapi.net/blog/260609 · [NOSSO] posição fixa já ajudou
19. **Sem contato físico e sem rostos sobrepostos.** Grupo e contato enfraquecem a identidade. A interação fica com distância (inclinar, apontar). [NOSSO] abraço fundiu 2× · [UM] Runware "group shots weaken identity locking" · [VÁRIOS] guias de consistência
20. **Personagens visualmente bem diferentes em cor e silhueta.** Quando são parecidos, o modelo "espalha" a fala e a identidade entre os dois. Abacaxi × Goiaba é ótimo; Uva × Amora seria perigoso. [VÁRIOS] guias de diálogo do Veo
21. **Câmera parada (`static`) em cena com 2.** Movimento de câmera junto com 2 identidades = mais deriva. [NOSSO] + [HIPÓTESE]
22. **Se a composição com 2 é crítica, use Frames (First) com a imagem da cena, em vez de Ingredients.** Os personagens já nascem certos no quadro 1. O custo: voz fixa não funciona nesse modo (regra 2). [OFICIAL] voz só em Ingredients · ganho de identidade: [HIPÓTESE] (testar)

### D. Personagem de costas (problema 2)

23. **Evite o personagem principal de costas.** Use perfil, ¾ ou ¾ de costas, que deixa a lateral da fruta visível. Mudança forte de pose (de frente para de costas) é ponto fraco conhecido. [NOSSO] a Uva virou amora · [VÁRIOS] https://dreamina.capcut.com/ai-video/same-character-across-video-scenes-workflow
24. **Se a cena PRECISA dele de costas, a 2ª imagem do Character deve ser uma vista de costas/¾ de costas conferida.** Cuidado: vista de costas gerada por IA inventa detalhe, então confira antes de salvar. [VÁRIOS] turnaround com costas · que isso resolva no Omni é [HIPÓTESE]
25. **Em over-the-shoulder, o ombro do primeiro plano não precisa ser o personagem.** Prefira o plano subjetivo (POV) sem ninguém no quadro (ver template "espião"). [HIPÓTESE]

### E. Voz (problema 4)

26. **Crie 1 voz custom por personagem.** No Flow: Omni Flash → Add → Voices → Create New Voice → Base Voice → nome → "Voice Performance" (ex.: "deep raspy old man, slow, Brazilian countryside accent") → Sample Dialogue com uma fala real em PT-BR → Sync → Save New Voice. **Ouça o preview antes de salvar:** um guia diz que não dá pra editar depois. [OFICIAL] passos · [UM] não editável
27. **Ligue a voz ao Character** ("Select a voice" → "Add to Character"). Daí `@Nome` já traz a voz. Se não usar Character, escreva `@Voice: Nome` no prompt. [OFICIAL]
28. **A voz de referência só serve para 1 falante.** É mais um motivo pra 1 fala por clipe. [OFICIAL] "single-speaker voice reference"
29. **Riscos conhecidos:**
    - a voz preset pode soar "limpa de estúdio" demais;
    - houve relato de regressão na continuidade de voz após um update;
    - um usuário não conseguiu salvar a voz;
    - não dá pra subir um áudio como referência de voz.
    Plano B: manter a mesma descrição de voz palavra por palavra em todo prompt (o que já fazemos) e corrigir na edição. [UM] https://discuss.ai.google.dev/t/critical-regression-gemini-omni-1-1-flash-update-destroyed-conversational-voice-continuity-for-ugc-creators/182433 · [OFICIAL] sem áudio de referência na API

### F. Diálogo e lip-sync em PT-BR

30. **Um falante por clipe.** O outro personagem reage em silêncio. Diálogo de 2 = 2 clipes (campo/contracampo), montados na edição. [VÁRIOS] https://magichour.ai/blog/how-to-prompt-for-speaking-in-veo-3 · https://oakgen.ai/blog/ai-video-wrong-character-speaking
31. **Formato da fala:** quem fala (`@Nome`, mais o lado da tela) + como fala + a fala entre aspas. Exemplo: `@Uva, on the left, says in a cold whisper: "Velho pobre dá trabalho."` Comece a linha pelo nome de quem fala. [OFICIAL] aspas (Cloud Veo 3.1) · [VÁRIOS] nome primeiro
32. **Escreva em forma positiva para quem não fala:** "@Melao listens with his mouth closed". Instrução negativa ("o outro não fala") costuma ser ignorada. [UM] relato do Reddit (via busca) + [OFICIAL] princípio de framing positivo
33. **Tamanho da fala:** cerca de 2,5 palavras por segundo, com folga de ~1 s no fim.
    - 4 s: até 7 palavras;
    - 6 s: até 11;
    - 8 s: até 15;
    - 10 s: até 18.
    Os guias de Veo falam em "menos de 12 palavras em 8 s" (conservador) até 20–30 (arriscado). Fala comprida sai corrida ou cortada. [VÁRIOS] intervalo · nosso número é [HIPÓTESE] para PT-BR. O EP01, com falas de 4 a 8 palavras, bateu 100% [NOSSO].
34. **Idioma:** escreva "speaks in Brazilian Portuguese" por extenso (nunca só "PT"). A Google diz que só o inglês foi avaliado; outras línguas "não foram avaliadas". Sempre confira a pronúncia. [OFICIAL] AI Studio · [UM] tutorial PT-BR
35. **Pontuação:**
    - reticências (…) dão pausa;
    - "?" e "!" mudam a entonação;
    - números por extenso ("dois mil", não "2000");
    - nada de sigla nem CAIXA ALTA dentro da fala.
    [HIPÓTESE] boa prática de TTS · [NOSSO] as reticências do EP01 saíram certas.
36. **Para o lip-sync funcionar, o enquadramento ajuda:**
    - plano médio-fechado;
    - quem fala de frente ou em ¾;
    - pouco movimento durante a fala;
    - boca grande o bastante no quadro.
    Prompt de áudio mais elaborado não conserta boca pequena na imagem. [VÁRIOS] magichour + oakgen
37. **Sempre feche com `No music. No subtitles.`** Sem isso, o modelo tende a pôr música, e a legenda tapa a boca. Descreva o ambiente com `Ambient noise:` e os efeitos com `SFX:`. [OFICIAL] AI Studio/Cloud · [VÁRIOS] legendas
38. **Dá pra pedir sincronia explícita:** "Her lips stay in sync with every word". Faz parte do exemplo do Runware. [UM]

### G. Composição da imagem inicial (problema 6)

39. **Composição obrigatória = modo Frames → First frame (a Cena_XX).** No Ingredients, a imagem da cena só "sugere" local e elenco. [OFICIAL] modos separados · [UM] referência e frame não combinam
40. **No Ingredients, não escreva "Use @Cena_XX as the opening frame".** É uma instrução que o modo não cumpre e conflita com as entradas. Escreva "@Cena_XX is the location and lighting reference". [OFICIAL] "prompt deve bater com as entradas" · formulação: [HIPÓTESE]
41. **Regra de escolha por clipe:**

| Situação | Modo |
|---|---|
| 1 personagem falando, voz importa | Ingredients: `@Character` + `@Cena_XX` como local |
| 2 personagens, 1 fala, composição importa | Frames First (`@Cena_XX`), voz por descrição |
| Sem fala (reação, objeto, POV) | Frames First |
| Clipe que errou a composição 2× no Ingredients | Frames First |

[HIPÓTESE] combinando as regras oficiais 2 e 39.

### H. Nano Banana Pro (sheets e imagens de cena)

42. **Limites (Gemini 3 Pro Image = Nano Banana Pro):** até 14 referências no total, sendo até 5 imagens de personagens (consistência), até 6 de objetos e até 3 de estilo. [OFICIAL] https://aistudio.google.com/docs/image-generation
43. **Dê um papel a cada imagem:** "Use Image A for the character, Image B for the background…". O padrão oficial é `[Referências] + [Relação entre elas] + [Cenário novo]`. [OFICIAL] https://blog.google/products-and-platforms/products/gemini/prompting-tips-nano-banana-pro/ · https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana
44. **Narrativo, não lista de palavras-chave.** "A simple list of keywords won't cut it." Comece com um verbo forte (Create/Place/Show). [OFICIAL] Cloud Nano Banana
45. **Cena complexa: passo a passo** ("Step 1: place X on the left… Step 2…"). [OFICIAL] AI Studio "Use Step-by-Step Instructions"
46. **Negativo semântico:** "empty background" em vez de "no people". [OFICIAL]
47. **Diga o formato no texto também** ("vertical 9:16 frame"), além do seletor. [OFICIAL] blog.google ("A cinematic 21:9 wide shot")
48. **Character sheet para virar Character do Flow (1 ou 2 imagens):**
    - **Imagem 1, identidade:** busto/meio corpo de frente, fundo liso, luz uniforme. É o melhor recorte para identidade [UM, Runware].
    - **Imagem 2, turnaround:** corpo inteiro com frente, perfil e costas, no mesmo fundo.
    - Label: no máximo 1 palavra, ou nenhuma. Texto na imagem pode vazar pro vídeo [HIPÓTESE].
    - Todas as sheets com a mesma luz e estilo. [OFICIAL] "consistent look"
49. **Cena com vários personagens:** é oficial que o Pro mantém "multiple characters, even in a group". Mesmo assim:
    - posição por lado;
    - personagens sem se tocar;
    - no máximo 5 personagens com sheet (o limite);
    - a sheet de cada um citada pelo nome e pelo papel.
    [OFICIAL] limite e capacidade · resto [NOSSO]
50. **Encadeie:** use imagens já aprovadas como referência das próximas ("include previously generated images in subsequent prompts"). [OFICIAL] AI Studio
51. **A consistência entre edições "pode variar".** Se a imagem errou 2×, recomece com um prompt limpo em vez de editar em cima. [OFICIAL] "may vary" · recomeçar: [HIPÓTESE]

### I. Agente do Flow em lote (problema 5)

52. **Antes do lote, configure: Agent ligado → Settings → "Confirm before generating" = Never.** Também ali: modelo de vídeo padrão (Omni Flash 1.2), orientação 9:16, número de saídas = 1. [OFICIAL] https://support.google.com/labs/answer/17093911
53. **Salve as regras fixas em "Agent Instructions"** (valem pro projeto inteiro): um por vez, na ordem, nomeando, sem perguntar, elenco explícito. Isso evita repetir o cabeçalho a cada lote. [OFICIAL]
54. **Mesmo com a opção ligada, repita no prompt:** "Do not ask me anything between items. Continue to the last one." [NOSSO] funcionou no 2B · reforço = [HIPÓTESE]
55. **Lote de até ~10 itens, um por vez, nomeando na hora.** Lote longo embaralha cenas. Há relato de falha em lote do agente ("Something went wrong") com crédito descontado. Se travar, mande retomar do item X, sem refazer o lote. [NOSSO] + [UM] https://discuss.ai.google.dev/t/ultra-subscriber-google-flow-agent-mode-batch-generation-failing-with-something-went-wrong-for-5-days-credits-deducted-zero-output/173355
56. **As consultas ao agente não gastam crédito, mas têm limite diário por plano.** A geração gasta crédito normal. [OFICIAL]

### J. O que evitar (piora o resultado)

57. **Re-descrever o personagem que tem referência.** [NOSSO] + [UM] useapi
58. **Instrução que o modo não cumpre:** "opening frame" no Ingredients; voz `@Voice` fora do Ingredients (dá erro). [OFICIAL]
59. **Lista grande de "never swap, merge, morph…" e negative com "character morphing, face change".** O Omni não tem campo de negativo, então essas palavras entram no prompt como conceito, e o framing positivo é a recomendação oficial. Troque por uma frase positiva curta: "Each character keeps exactly the look of their reference from first to last frame." [OFICIAL] framing positivo · que a lista negativa piore é [HIPÓTESE] (testar A/B)
60. **Duas instruções de câmera, ou corte + plano contínuo no mesmo prompt.** [VÁRIOS] + [UM] Runware
61. **Mais de 2 personagens referenciados, contato físico, rostos colados, personagem de costas, foco que muda entre pessoas.** [OFICIAL] limite + [NOSSO]
62. **Adjetivos cinematográficos empilhados no lugar de ação concreta,** e descrever física óbvia ("wet asphalt reflects"). [UM] Runware
63. **Fundo da sheet com cenário ou segunda pessoa.** [OFICIAL]
64. **Usar um clipe que errou como base do próximo.** [VÁRIOS]

---

## 2. Templates

Prompts em inglês, falas em PT-BR. `{chaves}` = preencher. Os nomes `@Abacaxi`, `@Uva` etc. são Characters do Flow (sheet + voz). Se o Character não estiver criado, troque por `@Sheet_X` e ponha a descrição de voz por extenso.

### T1. Character sheet (Nano Banana Pro, 2 imagens por personagem)

**Imagem 1, identidade (16:9 ou 1:1):**
```
Create a character identity portrait for an animated Pixar-style 3D film: {NOME}, a {anthropomorphic {fruta}-head {idade/gênero}} with {2-3 traços fixos: textura da casca, cor, olhos, sobrancelha, acessório}. Waist-up, facing the camera, neutral expression, {roupa com cores}. Plain light-gray seamless background, soft even studio lighting, no props, no other characters, no text.
```
**Imagem 2, turnaround (16:9), com a imagem 1 anexada:**
```
Using the attached image as the exact identity of {NOME}, create a full-body turnaround sheet of the same character in the same Pixar-style 3D render: three views side by side on one plain light-gray background — front view, left profile, and back view. Same proportions, same {fruta} head shape and color, same outfit in every view. Neutral standing pose, arms relaxed, even studio lighting, no text, no other characters.
```
Depois, no Flow: Characters → New → sobe as 2 imagens → nome `{Nome}` → Select a voice → voz custom (T7) → Add to Character → Done.

### T2. Imagem de cena com 1 personagem (Nano Banana Pro, 9:16)
```
Create a vertical 9:16 frame from a Pixar-style 3D animated film. Use @{Nome} (attached) as the exact character — same {fruta} head, face, colors and outfit. Use @{Local_X} (attached) as the location.
Shot: {medium close-up / close-up / medium shot}, {eye-level / low angle}, character {centered / on the left third}, {facing camera / three-quarter view}.
Action: {pose e expressão neste quadro exato}.
Lighting: {fonte + qualidade + cor}. Mood: {1-2 palavras}.
Only this one character in the frame. Clean image with no text, logos or captions.
```

### T3. Imagem de cena com 2+ personagens (Nano Banana Pro, 9:16)
```
Create a vertical 9:16 frame from a Pixar-style 3D animated film. Build it step by step:
Step 1 — Location: use @{Local_X} as the background, {2 elementos concretos}.
Step 2 — On the LEFT: @{NomeA} (attached image A), exactly as in the reference, {pose/expressão}, {facing right / three-quarter view}.
Step 3 — On the RIGHT: @{NomeB} (attached image B), exactly as in the reference, {pose/expressão}, {facing left / three-quarter view}.
Step 4 — Keep a clear gap between them: they do not touch and their faces do not overlap. Both faces fully visible.
Shot: {medium two-shot}, eye-level. Lighting: {…}. Exactly {2} characters in the frame, each with their own {fruta} head as in their reference. Clean image with no text or logos.
```
Para 3–5 personagens: mesmo formato, um Step por personagem (LEFT / CENTER-LEFT / CENTER / …). Nunca mais de 5 com sheet.

### T4. Vídeo com 1 personagem falando (Omni 1.2, Ingredients, 9:16)
**Refs:** `@{Nome}` (Character com voz) + `@Cena_XX` · **Duração:** {segundos} (regra 33)
```
Static medium close-up, single continuous shot, no scene cuts. Pixar-style 3D animation. @{Nome} in the setting and lighting of @Cena_XX, {posição na tela, ex.: centered, facing camera}.
{1-2 frases de ação: o que muda durante o clipe}.
@{Nome} says in Brazilian Portuguese, {tom: cold whisper / proud and slow}: "{fala ≤ limite de palavras}"
Lips stay in sync with every word. @{Nome} keeps exactly the look of the reference from the first to the last frame.
Ambient noise: {…}. SFX: {…}. No music. No subtitles.
```
Sem Character criado: troque `@{Nome}` por `@Sheet_X` e adicione `@Voice: {NomeDaVoz}` antes da fala.

### T5. Vídeo com 2 personagens (Omni 1.2): UM fala, o outro reage
**Opção A, Ingredients (voz fixa):** refs `@{A}` + `@{B}` + `@Cena_XX`.
```
Static medium two-shot, locked off, single continuous shot, no scene cuts. Pixar-style 3D animation in the setting and lighting of @Cena_XX.
@{A} stands on the LEFT side of the frame; @{B} stands on the RIGHT side. They keep a clear distance and never touch.
@{A}, on the left, {ação curta} and says in Brazilian Portuguese, {tom}: "{fala}"
@{B}, on the right, listens with mouth closed and {reação visível: raises an eyebrow / pinches his nose}.
Each character keeps exactly the look of their own reference from the first to the last frame.
Ambient noise: {…}. No music. No subtitles.
```
**Opção B, Frames First (composição travada):** primeiro quadro = `@Cena_XX`, sem refs de personagem.
```
Static medium two-shot, locked off, single continuous shot. Animate this exact frame: same characters in the same positions.
The {fruta A}-head {velho/moça} on the LEFT {ação} and says in Brazilian Portuguese, {descrição de voz idêntica à do roteiro}: "{fala}"
The {fruta B}-head {…} on the RIGHT listens with mouth closed and {reação}.
Ambient noise: {…}. No music. No subtitles.
```
Diálogo com as 2 falando = 2 clipes: (1) A fala, B reage; (2) contraplano, B fala, A reage. Na edição, corte seco.

### T6. Plano "espião": 3 clipes curtos, 1 personagem cada
O segredo e o espião nunca dividem o quadro.

| # | Plano | Modo | Dur. | Quem |
|---|---|---|---|---|
| 22a | Close dos olhos da espiã, atrás da cortina/fresta | Ingredients `@Uva` | 3–4 s | só ela, de frente/¾ |
| 22b | POV: o que ela vê pela fresta (vô de costas ou de perfil, pequeno, mexendo em algo) | Frames First, ou texto sem ref | 3–4 s | ninguém em primeiro plano |
| 22c | Insert: close da mão com a chave/objeto | Ingredients `@Sheet_Chave` | 3 s | só a mão + objeto |
| (23) | Reação dela + fala | T4 | 4–6 s | só ela |

**22a:**
```
Extreme close-up on @Uva's eyes peeking through a gap in a lace curtain, locked off, single continuous shot. Her face is half hidden, eyes wide, slowly narrowing with suspicion. Dim warm interior light on her face. Ambient noise: wind, distant clock. No dialogue. No music. No subtitles.
```
**22b:**
```
POV shot through a narrow gap in a lace curtain, the curtain edges soft and out of focus at the frame borders. Inside a farmhouse room, an old pineapple-head man in profile, small in the frame, glances around and lifts a floorboard. Static camera, single continuous shot. Ambient noise: creaking wood. No dialogue. No music. No subtitles.
```
**22c:**
```
Macro close-up of an old wrinkled hand lifting @Sheet_Chave out of a hidden hole in the floor; the key catches a glint of light. Shallow depth of field, slow push in, single continuous shot. SFX: metal clink. No dialogue. No music. No subtitles.
```
Alternativa a testar [HIPÓTESE]: no Omni 1.2, um clipe de 9–10 s com timecodes (`[0-3s] … [3-6s] … [6-9s] …`), que é oficial. O risco: os personagens trocarem nos cortes internos. Prefira os 3 clipes.

### T7. Voz custom (uma por personagem)
Add → Voices → Create New Voice
- **Base Voice:** ouça os presets e escolha o timbre mais perto (grave e rouco pro vô, agudo pra vó).
- **Name:** `{Nome}_voz`
- **Voice Performance:** `{Old man, deep raspy voice, slow and sly delivery, Brazilian countryside accent, speaks Brazilian Portuguese}`
- **Sample Dialogue:** uma fala real do roteiro, em PT-BR → Sync → ouvir → só então **Save New Voice** → ligar ao Character.

### T8. Cabeçalho de lote para o agente (colar no começo de todo lote)
Uma vez por projeto: Agent → Settings → **Confirm before generating: Never** · Video model: **Omni Flash 1.2** · Orientation: **9:16** · Outputs: **1**. Cole o bloco abaixo em **Agent Instructions** e também no topo do lote.
```
BATCH RULES — follow exactly, for every item:
1. Do ONE item at a time, in the order listed. Name the result immediately with the given name (e.g. Video_05).
2. Do NOT ask me anything between items and do not wait for approval. Continue on your own until the last item. Report only at the end (list of names created) or if an item fails.
3. Use the exact mode, duration and references listed for each item. Attach EVERY reference listed; never generate with only the scene image.
4. Use each prompt exactly as written. Do not rewrite, shorten or add descriptions of the characters.
5. If an item fails or a character clearly changes face/fruit/outfit, regenerate that item once; if it fails again, note it and move to the next item.
6. Resolution {720p}, aspect ratio 9:16, 1 output per item, no music, no subtitles.
```
E depois, um bloco por item:
```
ITEM 05 → name: Video_05 | Omni Flash 1.2 | Ingredients | 6s
REFS: @Abacaxi + @Melao + @Cena_05
PROMPT: {T5 preenchido}
```

---

## 3. O que mudar no nosso formato atual (comparando com o PROMPT-4C)

| # | Hoje no PROMPT-4C | Problema | Mudar para | Força |
|---|---|---|---|---|
| 1 | Modelo "Omni Flash 1.1", durações 6/8 | O 1.1 sai em 05/12; a duração não é exata | **Omni Flash 1.2**, duração exata pela fala (regra 33) | OFICIAL |
| 2 | `@Sheet_X` como imagem solta + voz descrita por texto em cada prompt | Identidade e voz derivam (o vô grave/agudo) | **Characters do Flow** (2 imagens + voz custom), chamados por `@Nome` | OFICIAL (recurso) / HIPÓTESE (ganho) |
| 3 | "Use @Cena_XX as the opening frame" no R2V | O Ingredients não usa a cena como 1º quadro (problema 6) | "@Cena_XX is the setting and lighting reference"; composição crítica vai pro **Frames First** | OFICIAL + UM |
| 4 | `preserve` com ~90 palavras, "CHARACTER CONSISTENCY IS THE TOP PRIORITY", "Never swap, merge, morph…" | Prompt longo, CAIXA ALTA e lista negativa; o Omni não tem negative | Uma frase positiva: "Each character keeps exactly the look of their own reference from the first to the last frame." | OFICIAL (framing positivo) / HIPÓTESE (ganho) |
| 5 | Campo `negative_prompt` com "character swap, morphing, face change…" | Não existe negativo: as palavras entram como conceito | Tirar. Manter só "No music. No subtitles." no fim | OFICIAL |
| 6 | JSON com `flow_setup` dentro do prompt | As chaves viram ruído; o agente pode colar o JSON inteiro como prompt | Script gera o JSON (organização) e **exporta texto corrido** (T4/T5); setup em linha separada (ITEM / REFS) | HIPÓTESE (testar A/B) |
| 7 | Video_08 com 5 personagens e 6 refs | Acima do limite (2 personagens referenciados) | Wide em **Frames First** (sem refs) com só o vô se mexendo, ou dividir em planos de 1–2 | OFICIAL |
| 8 | Sem "single continuous shot" | O modelo corta dentro do clipe | Sempre "single continuous shot, no scene cuts" | OFICIAL |
| 9 | Fala sem dono visual ("speaker": nome) | Fala pode ir pra boca errada | `@Nome, on the LEFT, says…` + o outro "listens with mouth closed" | VÁRIOS |
| 10 | Video_22: Uva de costas + vô + chave num plano | Identidade de costas some; 3 focos | **T6: 3 clipes** de 1 personagem cada | NOSSO + VÁRIOS |
| 11 | Sheet 16:9 frente + ¾, com label de texto | Sem vista de costas; texto pode vazar | Imagem 1 busto + imagem 2 turnaround com costas; sem label | UM + HIPÓTESE |
| 12 | Pedido de "não pergunte" só no texto | O agente pausou mesmo assim | **Settings → Confirm before generating = Never** + Agent Instructions + o texto | OFICIAL |
| 13 | Voz em inglês misturado "Brazilian Portuguese" no fim | Ok, mas se repete e pode variar | A voz fica na voz custom; no prompt, só "says in Brazilian Portuguese, {tom}" | OFICIAL |
| 14 | `camera` como campo separado | Ok | Mover a câmera pra **primeira frase** do prompt | UM + OFICIAL (Veo) |

### Exemplo: o Video_05 reescrito no formato novo
```
ITEM 05 → name: Video_05 | Omni Flash 1.2 | Ingredients | 5s
REFS: @Abacaxi + @Melao + @Cena_05

Static medium two-shot, locked off, single continuous shot, no scene cuts. Pixar-style 3D animation in the farmyard setting and warm golden light of @Cena_05.
@Abacaxi stands on the LEFT side of the frame; @Melao stands on the RIGHT side, a clear gap between them.
@Melao, on the right, sniffs twice toward the old man, pulls his head back with a grimace and pinches his nose, then says in Brazilian Portuguese, loud and goofy: "Vô… por que o senhor tá fedendo?"
@Abacaxi, on the left, listens with mouth closed and a proud grin.
Each character keeps exactly the look of their own reference from the first to the last frame.
Ambient noise: farm, chickens. SFX: loud sniffing. No music. No subtitles.
```

### Testes A/B sugeridos antes de virar regra (baratos, em 360p)
1. **Video_05 em três versões, 3 gerações cada:** JSON atual × texto corrido (T5-A) × Frames First (T5-B). Contar quantas saem com identidade certa.
2. **Video_01:** Character com voz × `@Sheet` + voz descrita. Comparar a voz do vô entre 3 clipes.
3. **Uva de ¾ de costas,** com o Character tendo a vista de costas × sem ela.
4. **Lista negativa** ("never swap, merge…") × frase positiva única, na mesma cena de 2 personagens.

Anotar os resultados no `APRENDIZADOS-MODELO-FRUTAS.md`.

---

## Fontes principais
- Flow: criar vídeos, ingredients, voices, frames: https://support.google.com/flow/answer/16353334 · https://support.google.com/flow/answer/16894016
- Flow: modelos e recursos (1.1 × 1.2, durações, extend, 360p, aposentadoria): https://support.google.com/flow/answer/16352836
- Flow: Characters, collections: https://support.google.com/labs/answer/16935308
- Flow: Agent (Confirm before generating, Agent Instructions): https://support.google.com/labs/answer/17093911
- Gemini Omni: prompt guide (DeepMind): https://deepmind.google/models/gemini-omni/prompt-guide/
- Omni API (limites de referência, single shot, idiomas, timecodes): https://aistudio.google.com/docs/omni.md.txt
- Veo 3.1: ultimate prompting guide: https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1
- Nano Banana Pro: https://blog.google/products-and-platforms/products/gemini/prompting-tips-nano-banana-pro/ · https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana · https://aistudio.google.com/docs/image-generation
- Terceiros: Runware (prompting e referências do Omni 1.1); useapi (Characters/@character na API do Flow, https://useapi.net/blog/260605 e /260609); fórum Google sobre a regressão de voz; magichour e oakgen (diálogo); morphstudio e chasejarvis (JSON × texto).
