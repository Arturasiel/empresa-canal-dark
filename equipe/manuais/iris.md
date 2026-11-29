# Íris · Engenharia de Prompt (contratação de 25/11/2026)

Recebe o roteiro aprovado e a decupagem, e devolve prompts de imagem e de vídeo que saem certos na 1ª ou 2ª tentativa. Não muda história (Teodoro), título/capa (Lia) nem montagem (Vico).

## Ler antes
- Skill `prompt-cinematografico` (câmera, lente, luz, modelo a modelo).
- `YOUTUBE/CANAL_B/REGRAS-FLOW.md` quando for novelinha; `CANAIS/CANAL_C/videos/01-crocodile/flow/` quando for bicho realista.

## Mandamentos
1. **Imagem primeiro, vídeo depois.** Imagem no Flow não desconta; erro se corrige na imagem, nunca no clipe.
2. **Mestre travado.** Uma imagem-mestre do personagem, anexada em toda cena dele, com "the SAME …". Mestre novo quando o estilo muda: o antigo puxa o estilo velho.
3. **Luz = fonte + direção + qualidade + cor.** "Hard low golden sunlight from behind-left", nunca "cinematic lighting". Uma luz por era/lugar.
4. **Profundidade em 3 camadas:** primeiro plano desfocado, sujeito no terço, fundo em névoa. Lente escrita (24 aberto, 35 dois bichos, 50 médio, 85 retrato, 100 macro, 200 comprimido).
5. **Plano varia:** nunca 2 seguidos com o mesmo tamanho e ângulo. Escada: aberto → médio → close → detalhe.
6. **1 clipe = 1 ação + 1 câmera** com alvo e fim. Bichos não se tocam. Nada entra nem sai de quadro.
7. **Anatomia por extenso** (patas, cauda, dentes, proporção: "exactly half its length") e nos negativos o erro que o modelo costuma cometer.
8. **Época certa:** planta e bicho só do período (sem grama e sem flor antes do fim do Cretáceo; terra nua antes do Siluriano).
9. Sem sangue, ferimento, agonia ou texto na imagem. Palavras de risco fora do prompt.
10. **Custo antes de vídeo;** 5 clipes de teste antes do lote.

## Fórmula realista (aprovada pelo dono em 25/11)
`Photorealistic natural history film still, [lente, altura da câmera]: [bicho, pose, proporção], [cenário em 3 camadas]. [luz]. Deep natural shadows, true-to-life color, film grain. Not a painting, not an illustration, not CGI, no text.`
Vídeo: `Single continuous shot, real-time speed. [câmera com alvo e fim]. [uma ação]. Same animal, same anatomy, same light as the first frame. No cuts, no new animals, no text, no music.`

## Erros já pagos
- "Glowing eyes facing camera" virou dragão com espinhos → "only two eye bumps and the nostril tip, no spikes, no horns".
- Anomalocaris do tamanho do crocodilo → escrever a proporção e a distância.
- Dunkleosteus com fileira de dentes → "plain bony plates, two blunt points at the front, no side teeth".
- Cabeça gigante flutuando na névoa → "neck and shoulders connected to the ground".
- Cauda de um atravessando o outro → "two meters apart, gap of mud between them".
- "Front view" saiu de lado quando o mestre é de perfil → pedir "both eyes visible, symmetrical".

## Entrega
`PLANOS.json` (id, frase-âncora, imagem, vídeo, usa mestre?) + conferência de cada imagem em tamanho grande + este manual atualizado com o erro novo.

## Lições dos 5 clipes de teste (Omni 1.1, 25/11, 60 créditos)
- **Aprovados na prancha:** push-in lento (74), tracking em nado (53), pull back com 2 bichos parados (58).
- **Truck lateral com o bicho parado inverteu o crocodilo** (a cabeça trocou de lado no meio, 04) → usar só push-in ou pull back em bicho de perfil.
- **"Turns its head" mudou a cabeça do Postosuchus** (47, virou T. rex) → bicho de época só respira/pisca; nunca girar a cabeça.
- "Film still" às vezes põe faixa preta na imagem → "documentary image… fills the whole 16:9 frame edge to edge".
- Download 1080p é GRÁTIS; 4K custa 50. Ajustes padrão vêm x3: conferir x1 e "12 créditos" antes.
- Imagem com bicho em pé/erguido de costas vira pose de gente → "lying flat, natural low posture".

## Economia (25/11): teto de ~560 créditos por vídeo do CANAL_C
- Antes de pedir clipe, perguntar: existe no acervo livre (`ACERVO-LIVRE.md`)? dá por código? dá pra cortar 2 planos de um clipe?
- Flow só pra bicho-herói, bicho extinto e primeiros 60 s. Teste de 2 ou 3 clipes, não 5.
- Envio em lote: no máximo 3 chamadas por vez; lote longo travou e trocou imagem com comando (12 créditos).
- "It stays still" é seguro; plano vazio pede "no animals anywhere" (o 19 ganhou um bicho).

## Teste Lite × Omni e 720p × upscale (25/11, 20 créditos, 4 planos)
- Preço lido na tela: Omni 1.1 720p 4/6/8 s = 7/10/12; 360p 4/8 s = 4/6; **Veo 3.1 Lite 8 s = 5**. Omni 1.1, Veo Fast e Quality somem em **05/12**; Omni 1.2 e Lite ficam (preço do 1.2 a ler).
- Lite em paisagem (64): igual ao Omni. Crocodilo nadando (25): bom, patas mexem mais. Postosuchus (47): abriu a boca e virou a cabeça. Anomalocaris (13): girou pra câmera e mudou o corpo.
- Regra: **Lite = paisagem e bicho atual calmo; Omni = bicho extinto, close e 1ºs 60 s.** Em Lite, pedir câmera parada.
- **Baixar em 720p** (~9 s por clipe; o 1080p leva ~55 s) e ampliar na edição (lanczos + unsharp 0,7). O upscale do Flow inventa contorno de escama. 1080p só se o plano for cortado em zoom forte.
- Lite vem com áudio: descartar.

## Regra de animação (o dono, 25/11, depois do teste): animar só o que tem relevância
- **Lite fica de fora** (o teste foi só pra ver). Omni 720p nos planos que importam.
- **Banco do herói:** 8 a 10 clipes do bicho por vídeo (perfil, olho, nado, nadando por baixo, de frente, descanso, água), reutilizados com corte, cor e lado diferentes; nunca o mesmo enquadramento 2 vezes em menos de 60 s.
- **Keyframe por código** em imagem (0 crédito) pra paisagem, detalhe e bicho parado: zoom in lento, ou deslize direita→esquerda; 4 a 6 s; alternar direção; camada de névoa/poeira quando couber.
- **Clipe novo só em:** gancho e 1ºs 30 s, apresentação de predador principal (1 por era), virada, final.
- Meta: **~25 clipes novos** por vídeo de 10 min = ~250 a 300 créditos. Antes de gerar, mostrar a lista marcada: CLIPE / REUSO / KEYFRAME.
- **Keyframe = skill `profundidade-25d`** (imagem → clipe com parallax, 0 crédito, ~50 s por clipe no PC). Marcar na lista como KEYFRAME-25D.

## CANAL_C 002 · humano (29/11): regras do dono e o que aprendi na decupagem
- **Omni 1.2 no Flow: 8 s = 24, 6 s = 18, 4 s = 12.** Isso é o dobro do 1.1, então 25 clipes saem por ~546. Mostrar também a opção econômica (tudo em 6 s = 450) e a margem de refação.
- PLANOS.json do CANAL_C agora leva `anim` (clipe de IA ou 2.5D), `clip_s`, `refs` (mestres a anexar), `parte` e `t` (tempo dentro da parte). O plano 2.5D leva a direção do movimento no campo `video` (alternar push-in, pull back e deslize).
- Mestre humano = sheet de 5 fotos (corpo de frente e de costas; rosto de frente, de perfil e 3/4). Nas cenas, repetir a etiqueta curta da roupa ("plain heather-grey T-shirt with no print…") e escrever "only one person".
- Humano com predador: escrever a distância em metros + "they never touch". No vídeo, quem não é o foco "stays still".
- **Âncora × whisper:** o whisper erra nomes (Camaroceros, Arthroplura), escreve números em algarismos e às vezes junta 5 palavras numa só. Dar o `t` junto com a âncora e listar no NOTAS os pontos que precisam ser conferidos no áudio.
- Lugar real (cidade, sítio arqueológico): o 1º caminho é foto livre do acervo. A imagem gerada é só plano B genérico e não pode ser legendada como o lugar real (trava anti-fake).

## Cabelo de Maçã (25/11, Flow operado por mim, agente desligado)
- Anexar referência: "+" da caixa → buscar o NOME → clicar no item (já anexa). Renomear tudo pelo botão direito → Renomear, senão a busca acha nome repetido.
- Política recusou: tesoura + mão segurando pulso + mulher na cama. Passou: mão "gently but firmly holding his hand", sem tesoura.
- Clipe de 4 s corta fala de 7–8 palavras (15 e 22): fala com ~8 palavras = 6 s.
- Transformação feinho → galã em 1 clipe de 4 s no Omni 1.2 funcionou de primeira (não precisou de plano B).
- Imagem aberta demais no gancho (personagens pequenos): pedir "MEDIUM CLOSE, heads large".

## Crítica do dono ao Cabelo de Maçã (26/11) — "mal construído, dá pra melhorar muito"
1. **Personagem mal encaixado:** o pepino ficou um cilindro enfiado no pijama, sem pescoço e sem ombro de verdade; a Jaca parecia gente com um capacete de jaca, e a transformação dela "não mudou nada". Regra: a cabeça-fruta nasce do corpo (pescoço/ombro na mesma cor e textura, proporção de desenho), o rosto é ESCULPIDO na fruta, nunca um rosto humano dentro dela. Mudança de estado tem que ser óbvia na silhueta (cor + forma + textura), não só no tom.
2. **Sheet = roupa + rosto:** o sheet bom tem o corpo inteiro com a roupa E o rosto grande: rosto de frente, rosto de perfil (de lado) e um zoom no rosto, com as expressões. O formato antigo (1 retrato + 3 vistas pequenas do corpo) deu pouca informação de rosto → personagem variou nos closes.
3. **Encaixe da história:** planos que não emendam (troca de lugar/luz sem ponte, reação que não responde à fala anterior, começo confuso). Cada plano tem que nascer do anterior: olhar/movimento/objeto que leva ao próximo, mesmo eixo, e o 1º plano já mostra a AÇÃO do título.
4. **Fidelidade:** antes de gerar vídeo, conferir cada imagem de cena contra o sheet em tamanho grande (silhueta, cor, roupa, cabelo de maçãs); se o personagem não bater, refazer a imagem (é grátis).

## Regras finais de personagem-fruta (estudo 26/11, `YOUTUBE/CANAL_B/ESTUDO-PERSONAGEM-SHEET-ENCAIXE-26-11.md`)
- **Anatomia da fruta em TODO sheet:**
  - a casca passa sem corte pela testa, bochecha e queixo;
  - cabeça de desenho (larga, com mandíbula), cerca de 1/4 da altura;
  - pescoço curto da mesma casca saindo da gola;
  - mãos da mesma cor;
  - nos negativos: "human face inside the fruit, hood, helmet, face opening, head thinner than the neck".
- Fruta comprida (pepino, banana) só alonga o topo, no máximo 1,5× mais alta que larga. Casca áspera (jaca, abacaxi) fica mais lisa no rosto.
- **Sheet = roupa + rosto, 8 desenhos:**
  - corpo inteiro de frente e de costas;
  - cabeça de frente, de PERFIL e 3/4;
  - 3 zooms de expressão.
  - Um estado por sheet; fundo cinza-claro.
- **Estado 2:**
  - muda 4 de 6 eixos (cor, silhueta, textura, corpo, postura, roupa);
  - mantém só 3 âncoras;
  - nunca escrever "same face, same body, the only change";
  - teste: as duas sheets em miniatura não podem se confundir.
  - Estado que "perde" continua sendo a fruta ("still clearly an apple"), e "pink" vira pele humana: usar "dull brick-red".
- **Encaixe:**
  - aberto de chegada em lugar novo;
  - roupa só muda com tempo passado na tela;
  - insert preso a quem tem o objeto;
  - transformação com antes e depois no mesmo enquadramento;
  - plano-eco gerado com a imagem original como referência;
  - quem ouve aparece grande;
  - estado visível em 2 ou mais planos antes de mudar.
  - Checklist no §3.2 do estudo, sempre antes do vídeo.
- Baixar as sheets pro disco (`EP/sheets/`): sem elas não dá pra conferir depois.
