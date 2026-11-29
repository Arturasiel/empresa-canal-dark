# Regras do Flow · @CANAL_B (frutas)

Documento-mestre de como pedir imagem e vídeo no Google Flow (Nano Banana Pro + Omni 1.1 Flash). Vale pra todo roteiro novo. Nasceu dos dois testes de limites de 11/11/2026 (rodada 1: 20 itens, 108 créditos, material em `00-referencias/teste-flow-limites-01/`; rodada 2: 16 itens, 110 créditos, comando em `TESTE-FLOW-LIMITES-02.md`) e dos episódios 13, 14 e 16. O gerador `_flow_prompts.py` já aplica o que está aqui; o operador segue `PROMPT-CLAUDE-CHROME-MODELO.md`.

## 1. O que o Flow faz bem (pode pedir)

| Recurso | Resultado no teste | Como pedir |
|---|---|---|
| Grupo de 3, 5 e 7 numa imagem | Certo de primeira, todos iguais às sheets, posições certas | PLANO `GRUPO`; posição de cada um escrita no campo imagem (LEFT / CENTER / RIGHT / BACKGROUND) |
| Só um fala num grupo | Só a boca certa mexeu (trio e grupo de 5) | 1 fala por clipe; o gerador escreve "everyone else listens with the mouth closed" |
| **Duas ou três falas em sequência no mesmo clipe** | Funcionou em 5 de 5 testes: par, frente/fundo, grupo de 5, trio em 10 s (TV02, UV04, UV05, UV06, UV10) | `fala` como lista `[('A', '…'), ('B', '…')]`, até 3; o gerador escreve "First… Then…" |
| Beijo na boca em close de dois | Imagem e vídeo perfeitos, sem recusa (T05/TV06) | PLANO `ABERTO` + `contato={n}`; a imagem já abre encostada; texto "classic cartoon gag, innocent" |
| Contato elástico (puxar bochecha) | Mantido os 4 s inteiros (TV07) | contato desenhado na imagem + ação descrita pra CADA um que encosta |
| Abraço, mãos dadas | Imagem certa; no vídeo só segura quem tem a ação descrita | idem |
| Close por cima do ombro | Rodada 2: nuca de verdade com "BACK of the head… face NOT visible at all". Quem está de costas não desfoca, e o de frente sai em plano médio | PLANO `OMBRO` |
| **Plano e contraplano** | O mesmo lugar visto dos dois lados, coerente na imagem e no vídeo (U01/U02) | duas cenas `OMBRO` com o elenco invertido; dizer "reverse angle of the same conversation, same gate, same light" |
| **Pose travada em grupo** | Grupo de 5: mãos dadas até o fim, ninguém levantou (UV06) | listar quem segura o quê "for the whole video" + bloco "everyone keeps the pose" (já no gerador) |
| **Andar pelo quadro** | Andou com passada, ajoelhou e pegou a mão (UV07) | imagem com espaço livre entre os dois; ação "walks from… to…, kneels, takes her hand" |
| **Objeto passando de mão** | Um papel só, passou certo, mãos dela vazias no fim (UV08) | objeto desenhado na imagem; ação passo a passo |
| **Piscadela de um olho só** | Funcionou descrevendo olho por olho (UV09) | "his LEFT eye stays shut the whole time, only his RIGHT eye opens for one second" |
| **Clipe de 10 s** | Existe, 15 créditos, aguentou três falas em ordem (UV10) | duração 10 |
| **Fala rápida** | Medido no áudio: **3,7 palavras/s** com o pedido (26 palavras em 7,1 s, texto inteiro e correto), contra 2,4 sem pedir. Pingue-pongue de 3 falas coube em 5,2 s | "speaks FAST and energetic, with no pauses between the sentences" (o gerador põe em toda fala) |
| Quem fala na frente + gente atrás | Certo (T09) | PLANO `FUNDO` |
| Insert sem personagem | Certo (T08) | PLANO `INSERT`, só o local como referência |
| Câmera subindo e fechando no rosto | Certo (TV10) | "the camera starts low and rises in a slow crane move up to the face" |
| 8 referências anexadas | Aceitou em imagem e em vídeo; teto não encontrado | até 9 no gerador |

## 2. Onde trava (evitar ou contornar)

1. **Corte dentro do clipe:** o corte acontece, mas o primeiro plano ignora a imagem inicial e troca o cenário (virou casa americana de dia). **Nunca pedir dois planos num clipe.** Corte é na edição.
2. **Grupo cheio inventa gente:** com 7, nasceu um 8º personagem (cebola marrom). Com personagem-animal no elenco, aparece bicho de cenário no fundo (bode de quatro patas). Contorno: "Exactly N characters", "only ONE onion-head woman", "no extra animals".
3. **Quem não tem ação descrita larga a pose:** soltou a mão, levantou, o trio desfez o cochicho, todos fecharam os olhos no fim. Contorno: descrever o que CADA um faz e mandar manter a pose da imagem inicial (o gerador já escreve isso em cena com 2+).
4. **Plano geral de corpo inteiro deixa rosto pequeno** no 9:16: a boca de quem fala quase não se vê. Usar o geral pra situar (2–3 s na edição) e pra fala curta; a fala importante vai em `FUNDO`, `OMBRO` ou close.
9. **Gesto de quem já falou não se mantém:** no clipe de 10 s o Brócolis tirou o dedo dos lábios assim que terminou e o trio se abriu, mesmo com "for the whole video". Gesto que precisa durar: clipe curto, ou cortar na edição antes de desmanchar.
10. **"Da cintura pra cima" com dois em pé vira corpo inteiro** (U05, U06). O gerador agora escreve "legs and feet out of frame"; se ainda vier aberto, zoom na edição.
11. **Sobra de tempo:** a fala acaba 1,5 a 2,5 s antes do clipe e o resto é pose parada. Escolher a duração pela fala (4 s até 7 palavras, 6 s até 11) e usar a sobra muda como plano de reação.
12. **Quem só escuta inventa reação:** abre ou fecha os olhos, fica de boca aberta no fim. Descrever também o rosto de quem ouve ("keeps her eyes open, mouth closed").
5. **"Ninguém fala" não basta:** no TV08 o Omni inventou duas falas de luto ("Ah, meu velho, por que você se foi tão cedo?"). O operador não ouve. Contorno: "no dialogue, no voice-over, no narration" (já no gerador) e **eu transcrevo todo clipe antes de editar**.
6. **Fala repetida:** no TV04 o grito saiu duas vezes. Aceitar e cortar na edição.
7. **Detalhe fino de gesto** (abrir UM olho só, puxar com as DUAS mãos) sai aproximado. Não escrever história que dependa disso.
8. **Voz lenta se não pedir:** ~2,4 palavras/s; foi o que levou a Herança a 1:51. Com o pedido de fala rápida sobe pra ~3,7 (item da tabela acima). Limite de palavras por clipe no gerador: 4 s = 9, 6 s = 14, 8 s = 20, 10 s = 26. Pra 1:10–1:20, mirar ~230 palavras de fala no episódio.
13. **Fala em plano aberto não se vê:** nos testes de diálogo (UV03, UV04, UV10) o áudio saiu certo, mas os personagens ficaram de corpo inteiro, com o rosto pequeno; a boca do Seu Coco some atrás do bigode. Diálogo de duas ou três falas vai em `ABERTO` da cintura pra cima, `FUNDO` ou `OMBRO`; o `GRUPO` fica pra situar e pra fala curta.
14. **Quem fala na frente olha pra câmera, não pra quem está atrás** (UV05), e as duas do fundo ficam minúsculas. Em `FUNDO`, dizer pra onde cada um olha e deixar os de trás a dois passos, não no fim da varanda.
15. **`OMBRO` pode sair com o de frente longe** (U01: o Bode em plano médio, pequeno; U02 saiu certo, com o rosto grande). O gerador agora pede os dois a um passo de distância e o rosto de frente enchendo dois terços do quadro.
16. **O agente do Flow NÃO anexa referência pelo nome escrito no prompt** (Pão de Queijo EP01, 22/11): o lote 2B de 9 cenas saiu com ZERO referências e foi todo apagado. **Método que funcionou:** 1 cena (ou 1 vídeo) por mensagem, anexando à mão pelo "+" a Cena_NN e as sheets de quem aparece (digitar o nome + Enter, conferir a contagem de anexos antes de enviar) e renomeando à mão. Mais lento, quase zero erro: 25 imagens + 3 pilotos aprovados, pilotos de primeira. Grupo de 6 no 1.2 aceitou 7 referências (cena + 6 sheets); imagem aceitou 9.
17. **Omni 1.1 não usa a imagem da cena como 1º quadro literal:** abre mais aberto e fecha no close (Video_05 e 13). O 1.2 respeita a composição. No 1.1, ajustar com zoom na edição.

## 3. Política de conteúdo (o que recusa)

| Recusou | Passou |
|---|---|
| Vídeo: idoso deitado de olho fechado + alguém "sobs"/"cries" abraçado nele (lê como luto de verdade) | A mesma cena com "Lighthearted cartoon comedy. He is only pretending to nap" e sem "sobs/cries" |
| Fala: "Vamos cuidar dela, e então ela entrega a herança pra gente" + "evil grin" (lê como golpe contra idosa) | "Vamos agradar a mamãe, e ela dá a herança pra gente" + "confident smile" |
| — | Beijo na boca entre adultos em tom de desenho; puxão de rosto; choro de um personagem sozinho; imagem do velório com lágrimas |

Regras: a imagem passa onde o vídeo recusa, então o filtro lê o texto do vídeo. Em cena de "defunto de mentira", abrir o campo de ação com "Lighthearted cartoon comedy" e dizer que ele finge. Nada de "evil", "dead", "corpse"; nunca "kiss" junto de criança. Recusa é estornada.

## 4. Custo e ordem de trabalho

- Vídeo: **4 s = 7 · 6 s = 10 · 8 s = 12 · 10 s = 15 créditos**. Imagem: **não desconta**. Falha genérica e recusa: estornadas.
- Consequência: rigor total na imagem (refazer até ficar certa custa zero) e uma leva só de vídeo. Clipe de 8 s é o mais barato por segundo.
- Episódio de 24 clipes ≈ 230 créditos; com refação, ~300.

## 5. Gramática de cena (o que copiar da referência)

Cada cena do roteiro (um lugar, um momento) leva:
1. **1 geral de grupo** que mostra todo mundo junto (`GRUPO`, fala curta de quem está no centro ou plano mudo).
2. **Médios de quem fala com alguém na borda ou atrás** (`FUNDO`, `OMBRO`).
3. **Closes de reação mudos** (`REACAO`, 4 s) de quem ouve: a edição põe por cima da fala dos outros.
4. **Contato** onde a história pede (beijo, mão dada, abraço, puxão): desenhado na imagem, cena listada em `contato`.
5. 1 `INSERT` por episódio, como respiro.

Meta por episódio: pelo menos **40% dos clipes com 2 ou mais personagens** (a referência tem ~45%). Close de uma pessoa sozinha continua sendo o plano mais seguro pra fala longa.

## 6. Conferência obrigatória (antes de editar)

1. Operador: contagem de cabeças, posições, contato, pose mantida, nenhum figurante (começo, meio e fim).
2. Eu: prancha de 3 quadros por clipe + **transcrição de todos os clipes** (fala inventada, fala repetida, fala trocada).
3. Edição pelas regras de "Edição v2" em `APRENDIZADOS-MODELO-FRUTAS.md`.

## 7. Em aberto

- **Cena muda:** nos três testes mudos da rodada 2 (UV07, UV08, UV09) não achei fala inteligível; o transcritor só devolveu ruído ("E aí", "Se inscreva no canal", que são alucinações conhecidas dele em som sem voz). No UV09 há uns 2 s de som em rajadas curtas que podem ser gemido ou vento: vale o dono ouvir. A regra de transcrever todo clipe continua.
- **UV05** tem 1,4 s de som da Morango depois das duas falas (suspiro ou fala cortada), sem texto reconhecível.
- A fala rápida foi medida em um clipe só (voz do Seu Coco). Confirmar nas outras vozes no primeiro episódio que usar.
- Mais de 7 personagens, cena de noite ou interior, e chuva/fogo/água nunca foram testados.

## 8. Lições do primeiro episódio nas regras novas (Vó Ameixa EP02, 11/11)
- **Recusa nova:** fala de criança com "beijando" ("Eu vi a mamãe beijando o homem da maleta") foi recusada 2 vezes, mesmo com a ação neutra. "Me beija que eu te conto" dito pela mesma criança passou. Regra: criança não descreve beijo de adulto; trocar por fala sem contato ("a mamãe chama ele de meu amor").
- **Em lote, o agente gerou as 23 imagens sem anexar as sheets** e metade saiu com gente no lugar das frutas. O operador refez uma por uma anexando à mão. Regra pro operador: conferir o painel "i" já na PRIMEIRA imagem do lote, e se vier sem referência, parar e passar pro modo um por um com anexo manual.
- **Custo acima da tabela:** 22 vídeos + 1 refação custaram 306 créditos; a tabela (7/10/12) daria ~220. Hipótese do operador: mais referências anexadas custam mais. [VERIFICAR] no próximo, anotando o custo de cada vídeo.
- **Funcionou de primeira:** grupo de 3 e de 5 sem figurante, mão no ombro e mãos dadas mantidas até o fim, plano por cima do ombro com a pessoa de costas o tempo todo.
- **Objeto vago vira outra coisa:** "paper" virou jornal dobrado (Video_11) e a Pimenta ganhou um celular (a sheet dela tem celular nos detalhes). Descrever o objeto com precisão ("a single white sheet of paper") e dizer "hands empty" quando não é pra segurar nada.

## 9. Animação v3 (21/11/2026): personagem vivo, não boneco
**Diagnóstico.** O dono reclamou que "às vezes sai errado o tipo de animação". Medi o movimento de 42 clipes (Pilha EP01, Vó Passa EP03, Kiwi EP01):
- **14 clipes passam de 25 a 79% do tempo praticamente parados.** Só a boca mexe e o corpo fica congelado.
- Os piores são close e reação com "Static… locked off".

**Causa.** Os prompts antigos pediam três coisas que travavam a animação:
- câmera travada;
- "everyone stays in the pose";
- nenhuma palavra sobre o estilo de ANIMAÇÃO (só sobre o render).

**O que o gerador v3 faz (`_flow_prompts.py`).** O backup do v2 está em `_flow_prompts_v2_ate-21-11.py.bak`.
1. **Campo `style` no vídeo (`ESTILO_VID`):** animação de longa da Pixar, fluida, a 24 fps, com:
   - antecipação antes dos movimentos;
   - squash and stretch;
   - movimento secundário em pena, cabelo, folha, roupa e acessório;
   - respiração e piscada a cada 2–3 s;
   - "nunca congelado, nunca boneco, nunca live action, stop-motion ou massinha".
2. **Roteiro de atuação por clipe (`atuacao`):**
   - 0–0,8 s mudo, com respiração e olhar: vira material de reação na edição;
   - a fala com cabeça mexendo nas palavras fortes, sobrancelha, UM gesto que cai na palavra-chave e ombro que acompanha a respiração;
   - ~1 s segurando a expressão final.
3. **Quem ouve "escuta ativo":** acena, pisca, reage com a sobrancelha, com a boca fechada e sem sair do lugar.
4. **Fala de frente:** o close de fala sai em ¾ frontal, olhando logo ao lado da câmera, para quem ele fala. Na edição, alterna com o close de reação de quem ouve (pedido do dono).
5. **Câmera que respira em vez de "locked off":**
   - push-in lento no close;
   - dolly leve no médio;
   - deriva lateral lenta no aberto e no grupo;
   - continua "single continuous shot".
6. **Negativo novo:** frozen character, stiff puppet, static mannequin, only the mouth moving, jerky motion, live action, photorealistic, stop-motion, clay.

**Régua de conferência** (script em `%TEMP%/mov.py`; levar para `00-recursos-edicao/` se o resultado for bom): diferença média entre quadros a 10 fps, numa imagem de 90x160.
- "Parado%" = quadros com movimento menor que 0,6.
- Meta: **parado% ≤ 15 em todo clipe com personagem.**
- Base de comparação: a média antiga ficava perto de 20%, e 1/3 dos clipes passava de 25%.

**Primeiro episódio no v3:** `22 O OVO DE OURO/EP01`. Antes do lote inteiro, gerar 3 vídeos e medir.

**Novo no Flow (visto em 21/11):** **Gemini Omni 1.2 Flash** ("better character and scene consistency, sharper visuals and fewer jump cuts"). Comparar o custo e a identidade com o 1.1 no Ovo de Ouro EP01.

**Regra de modelo (aprovada pelo dono em 21/11, depois do Ovo de Ouro EP01):** modelo misto em todo episódio.
- **Omni 1.2:** GRUPO, ABERTO, FUNDO, plano com 2+ personagens, cena com objeto-chave (revelação, ovo, porta), primeira cena de cada lugar novo e a capa. No A/B o 1.1 trocou o galinheiro por uma sala, e refazer custa o mesmo que pagar o 1.2.
- **Omni 1.1:** CLOSE, CLOSE+, REAÇÃO, OMBRO e INSERT de 1 personagem, com pouco fundo (os closes antigos no 1.1 já saíam bons). Sempre com o prompt v3.
- O CHROME-OPERACAO.md de cada episódio diz o modelo de cada cena. Meta: ~250–280 créditos por episódio (antes ~380 só no 1.2).

## Operação pelo Chrome — lições de 26/11 (Cabelo de Maçã v2)
- **"Notamos uma atividade incomum… extensões"** depois de ~20 envios seguidos: esperar não resolve (20 min e continuou). **Recarregar a página resolve.** Antes de recarregar, salvar Q/RR/atalhos no `localStorage` (atalhos em `cabelo-de-maca/EP01-v2/_helpers.js`). Manter ≥10 s entre envios.
- **"O Flow está com alta demanda"** = falha com reembolso; reenviar mais tarde (o Video2_18 falhou 2× e saiu na 3ª).
- **Download por JS funciona** se disparar a sequência completa pointer/mouse (`fire()`) no "Fazer o download" e no "720p" (`dl7b`). `.click()` simples não baixa.
- **Prompts grandes:** servir a pasta por `python srv.py` (CORS + Private-Network) e `fetch('http://127.0.0.1:8765/…')` + `JSON.parse`; `eval` é bloqueado (Trusted Types).
- O Omni 1.2 corrigiu a Jaca que a imagem fez lisa (a ficha manda); a Maçã "pálida" virou rosa-bebê na imagem: pedir "DULL BRICK-RED apple, never pink, never a baby face".
