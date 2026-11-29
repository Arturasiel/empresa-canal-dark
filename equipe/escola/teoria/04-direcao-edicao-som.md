# 04 · Direção, decupagem, atuação, montagem, ritmo e som (Escola · teoria, 22/11/2026)

**Para quem:** quem escreve roteiro, pede plano para a IA, anima no 3D por código ou monta no `montar.py`/`ese.py`/CapCut.
**Não repete:** o `MANUAL-VIRAL.md` (gancho, re-hook, Escada da Injustiça, tetos), a §9 do `REGRAS-FLOW.md` (Animação v3), o estudo 04 de engenharia reversa (o 1º quadro, cortes de 5–6 s na novela) e o `LIVRO-DE-REGRAS-v2.md` do RicksClips (curvas de câmera, dissolves, atuação no cartão). Quando uma lição encosta nesses documentos, ela aponta para eles e só acrescenta o que é novo.

**Frentes:**
- **CANAL_A** = Shorts 3D "e se você…" animados por código (three.js/Remotion), com narrador (CANAL_A).
- **NOV** = novelinha de IA (Flow/Omni), 60–75 s, montada por script com ffmpeg (@CANAL_B).
- **LON** = YouTube longo, 8–15 min.

**Unidades:** q = quadro a 30 fps (CANAL_A). Na NOV e no LON, segundos.

**Peso da evidência** (vai entre colchetes em cada fonte):
- **[E]** estudo empírico publicado;
- **[P]** prática consagrada do ofício (livro, mestre, manual de plataforma);
- **[H]** heurística de comunidade ou de fornecedor, sem estudo;
- **[N]** dado nosso, medido nos estudos internos.

---

## 1. Mapa em 10 linhas

1. **A emoção decide o corte.** A continuidade vem por último (Murch: 51% contra 4%). Só se refaz clipe por erro de história, nunca por erro de espaço.
2. **O sentido nasce da vizinhança** (Kuleshov, Eisenstein). Rosto neutro mais contexto dá emoção barata, e o choque entre o plano A e o B cria uma ideia.
3. **Ritmo não é velocidade.** É informação nova a cada corte, em ondas (1/f), e o close dura menos que o geral.
4. **O corte some quando cai no movimento e o som atravessa** (Smith). É o som contínuo que costura a montagem.
5. **Decupar é dar tamanho pela importância** (Hitchcock) e guardar o close mais fechado para o pico.
6. **Eixo, olhar e ângulo dizem onde cada um está e quem manda.** Na IA, isso precisa estar escrito no prompt, porque o modelo não conhece o eixo.
7. **O filme é de quem escuta.** A emoção mora na reação, que tem 3 tempos: atraso, registro e decisão.
8. **Atuação = verbo + gatilho + 2–4 sinais visíveis.** Animação = antecipação, arco, acomodação e pausa segurada.
9. **O som conta a história:** ponto de vista, assinatura por personagem, no máximo 2,5 camadas, silêncio antes do soco e música que troca só na virada.
10. **Plataforma:** quadro 0 sem fade, loop sem cartão, legenda fora da interface. Na IA, um plano e um movimento de câmera por clipe; o corte é sempre na edição.

### 1b. O que este estudo corrige ou tensiona nos nossos documentos
- **"Planos de 2–4 s" (novelinha, 18/11) × "plano de 5–6 s" (estudo 04).** As duas coisas valem juntas. O que se cortou em 18/11 foi a **pausa morta**, não o tamanho do plano. A meta é média de 4–6 s, **em ondas**: briga com planos de 1,2–2,5 s e exposição com 5–8 s (DE-07, DE-44).
- **"2+ músicas" (CapCut, 12/11) × "1 trilha contínua" (autópsia, 19/11).** A regra que concilia: **1 trilha por ato**, no máximo 2 a 3 por episódio, e a troca só acontece na virada ou numa revelação (DE-40).
- **"Static / locked off" é vocabulário oficial do Gemini Omni,** mas no nosso teste congelou o corpo dos personagens. A Animação v3 continua valendo, com push-in lento em vez de câmera travada (DE-52).
- **Kuleshov existe, mas é moderado.** O efeito depende de rosto neutro; uma expressão forte vence o contexto (DE-04).
- **A regra dos 180° tem pouca prova empírica.** Mesmo assim, seguimos: no celular, com corte rápido e com uma IA que não sabe onde fica o eixo, perder a direção custa caro (DE-15).
- **O padrão 1/f é de atenção, não de qualidade.** O próprio Cutting avisa (DE-07).
- **"80% mais chance de assistir até o fim com legenda" é autodeclaração** numa pesquisa, não retenção medida (DE-50).
- **Cortes por minuto:** nenhum estudo independente liga mais cortes a mais retenção. Os dados que temos apontam o contrário: os flops do estudo 04 cortam mais, e o MrBeast caiu de 38 para 23 cortes num minuto amostrado (DE-44).

---

## 2. Lições

### Bloco A · As leis do corte

#### DE-01 · Regra dos seis: quando não dá para ter tudo, sacrifique de baixo para cima
- **Princípio:** Murch ordena seis critérios do corte ideal:
  1. emoção (51%);
  2. história (23%);
  3. ritmo (10%);
  4. trilha do olhar (7%);
  5. plano 2D da tela (5%);
  6. espaço 3D da ação (4%).

  Se for preciso abrir mão de algo, comece pelo espaço 3D e **nunca entregue a emoção para salvar a continuidade**.
- **Por que funciona:** quem está sentindo não repara na cadeira que trocou de lugar. Já um corte que mata a emoção, todo mundo sente. A emoção sozinha pesa mais que os outros cinco critérios somados.
- **Aplicar:**
  - **CANAL_A:** a ordem do controle de qualidade por plano é:
    1. a cara do herói diz a emoção da frase?
    2. o plano mostra o fato que está sendo dito?
    3. o corte cai no tempo?
    4. o olho acha o foco?

    Um salto de 5–10% na posição do herói entre dois planos não justifica re-renderizar se a atuação é a melhor.
  - **NOV:** **ordem de refação** (custa crédito):
    - refazer só por erro de **história**: personagem errado, objeto-chave sumido, fala inventada ou trocada, boca errada falando;
    - **não** refazer por erro de espaço: a mão mudou de lugar, o fundo variou, a xícara sumiu.

    Entre dois takes, fica o de melhor atuação.
  - **LON:** se um corte "no tempo da música" atrasa a revelação, o corte vai para a fala e a música se ajusta.
- **Erro comum:** gastar crédito corrigindo continuidade que ninguém vê no celular e manter o clipe de atuação morta "porque está certinho".
- **Fonte:** Murch, *In the Blink of an Eye* (ed. bras. *Num piscar de olhos*, Zahar, 2004), via StudioBinder e NoFilmSchool [P] — F1, F4.

#### DE-02 · Corte no piscar: o corte é o ponto final de um pensamento
- **Princípio:** Murch reparou que Gene Hackman, em *A Conversação*, piscava quase no mesmo quadro em que ele decidia cortar. John Huston já comparava o corte à piscada que damos ao trocar o foco da atenção. A piscada é a pontuação do pensamento, e o corte deve cair **onde uma ideia termina e a próxima começa**.
- **Por que funciona:** quem assiste também "pisca" por dentro ao mudar de ideia. Um corte nesse ponto não parece interrupção. Um corte no meio da ideia parece um tropeço.
- **Aplicar:**
  - **CANAL_A:** o corte, ou o meio do dissolve, cai no fim da oração do narrador, nunca dentro de um sintagma ("o seu / coração"). O herói pode piscar 2–4 q antes do corte, como se fechasse o pensamento.
  - **NOV:** o clipe v3 segura a expressão final por ~1 s. Corte **6–12 q (0,25–0,5 s) depois que a expressão assenta**, e não no fim do clipe, porque o resto é pose parada e vira boneco. Na reação, o corte vem quando a sobrancelha "decide" (DE-29).
  - **LON:** a troca de bloco cai na respiração do narrador, num silêncio real de ≥ 0,3 s medido na energia do áudio (regra da Edição v2: nunca pelo fim de palavra do whisper).
- **Erro comum:** cortar no fim do clipe, quando sobra pose parada, ou no meio da palavra. Usar o próprio quadro da piscada do personagem como quadro de corte também é erro: Murch avisa que o corte vem **antes** da piscada, nunca nela.
- **Fonte:** Web of Stories (Murch), Paris Review (Huston), NoFilmSchool [P] — F3.

#### DE-03 · Trilha do olhar: o foco do plano B nasce onde o olho já está
- **Princípio:** é preciso saber onde está o olho de quem assiste no fim do plano A e pôr o ponto de interesse do plano B no mesmo lugar, ou levá-lo de propósito para outro.
- **Por que funciona:** a cada corte, o olho procura o assunto. O tempo de busca é tempo sem informação. Em plano curto e tela pequena, esse critério pesa **mais** que os 7% de Murch, como argumenta a NoFilmSchool.
- **Aplicar:**
  - **CANAL_A:** o "ponto quente" fica no terço superior, ao centro (x ≈ 50%, y ≈ 35–42% da altura). Quando o assunto precisa mudar de lugar, a câmera o leva **durante** o plano, não no corte. A legenda fica logo abaixo dos olhos (y ≈ 60–68%), para o olho descer pouco. O match de posição < 3% da largura nas emendas já está no Livro v2 §1.1.
  - **NOV:** quem fala e quem reage ficam com **os olhos na mesma altura** (±5% da altura do quadro). No prompt de imagem: `face in the upper third of the frame, eyes about one third from the top`. Se o clipe vier torto, o `zoom` com `desde` da edição realinha.
  - **LON (16:9):** no plano e contraplano, o foco alterna entre esquerda e direita de forma previsível. Gráfico e texto aparecem **onde o olho já está**, nunca no canto oposto.
- **Erro comum:** corte de 1 s do geral para o close com o rosto do outro lado da tela.
- **Fonte:** Murch (F1); NoFilmSchool, "eye trace" (F2) [P].

#### DE-04 · Kuleshov: a emoção vem do que está do lado
- **Princípio:** um rosto neutro seguido de outra imagem faz o público projetar uma emoção. Hitchcock mostrou isso em 1964: o mesmo sorriso dele depois de um bebê vira "homem gentil"; depois de uma moça de biquíni, vira "velho safado". Ele **termina a demonstração na reação**.
- **Por que funciona:** o cérebro conecta planos vizinhos numa causa. O que o público deduz pesa mais do que o que vê escrito na cara.
- **Ressalva científica:** o filme original se perdeu. Prince e Hensley (1992) não replicaram o efeito. Mobbs et al. (2006, ressonância), Barratt et al. (2016) e Calbi et al. (2017) acharam um efeito real e moderado, mais forte com **rosto neutro ou ambíguo**. Uma expressão forte e contrária vence o contexto.
- **Aplicar:**
  - **CANAL_A:** não é preciso animar medo em todo plano. O herói VC com cara neutra-tensa e depois o corte para o perigo (a onda, o buraco) já se lê como medo, o que economiza rig. Ordem: perigo → rosto. O rosto vem por último e segura 0,8–1,2 s.
  - **NOV:** crie um **banco de reações neutras**. O trecho mudo de 0–0,8 s dos clipes v3 vira reação reutilizável. A mesma "olhada" da Pera serve de desconfiança depois de "eu fui ao mercado" e de choque depois do insert do batom na camisa. Molde: insert do objeto (1,0–1,5 s) → rosto neutro (1,2–2,0 s).
  - **LON:** o narrador diz o dado, o corte mostra o stickman olhando, e a emoção vem do dado.
- **Erro comum:** reação exagerada que contradiz o contexto, ou reação **antes** do estímulo, que fica sem sentido.
- **Fonte:** Wikipedia; Barratt 2016; Calbi 2017 [E]; Hitchcock em Open Culture [P] — F6, F7.

#### DE-05 · Montagem por colisão: A + B = C
- **Princípio:** para Eisenstein, o sentido nasce do **choque** entre dois planos. Ele descreve cinco métodos:
  - métrico (pela duração);
  - rítmico (pelo movimento dentro do quadro);
  - tonal (pelo clima emocional);
  - sobretonal (a soma dos anteriores);
  - intelectual (a colisão que gera uma ideia).
- **Por que funciona:** o espectador completa a relação sozinho, e a ideia que ele "descobre" fica mais forte do que a que alguém fala para ele.
- **Aplicar:**
  - **CANAL_A:** colisão de escala ou de contexto. Plano A literal (1,0–1,5 s), plano B com a consequência absurda (1,0–1,5 s). **O narrador não explica a metáfora.**
  - **NOV:** é a ironia dramática feita na montagem.
    - Vilã em close: "Eu faria tudo por você, amor" (2 s).
    - Corte seco para o insert da mão dela trocando o pote de açúcar (1,2 s, sem fala).

    O público vê o segredo sem ninguém dizer nada.
  - **LON:** contraste na narração. "O governo disse que estava tudo sob controle" → plano da cidade em chamas (2–3 s, sem música).
- **Erro comum:** um plano B que repete o A (redundância), ou o narrador explicando a colisão.
- **Fonte:** Eisenstein, "Métodos de montagem" (1929), via Videomaker e StudioBinder [P] — F8.

#### DE-06 · Montagem métrica: encurtar até o impacto, depois segurar
- **Princípio:** quando a duração dos planos encolhe em sequência, a tensão sobe, seja qual for o conteúdo (montagem métrica). Depois do impacto, vem um plano **longo**.
- **Por que funciona:** a aceleração se sente no corpo, como pulso. O plano longo depois do impacto dá tempo de sentir (DE-01).
- **Aplicar:**
  - **CANAL_A:** escada do clímax:
    - planos de 1,6 → 1,2 → 0,9 → 0,7 s;
    - impacto;
    - **hold** de 1,5–2,5 s, com a câmera quase parada.

    Junta com a "quietude antes do clímax" do Livro v2 §1.2.
  - **NOV:** na briga:
    - 3 falas curtas em closes alternados, com planos de 2,0 → 1,6 → 1,2 s;
    - o tapa ou a revelação em 0,8–1,0 s;
    - a reação de quem levou, segurada por 2,0–2,5 s.

    A média do episódio continua em 5–6 s, porque o resto respira.
  - **LON:** antes do grande reengajamento (~3 min), 8–10 cortes encolhendo de 2,0 a 0,8 s, com a música subindo, e então o espetáculo.
- **Erro comum:** acelerar o vídeo **inteiro** (vira ruído, DE-08) ou esquecer o hold depois do pico.
- **Fonte:** Eisenstein (F8) [P]; Cutting (F9) [E].

#### DE-07 · Ondas, não metrônomo (padrão 1/f)
- **Princípio:** Cutting, DeLong e Nothelfer (2010) mediram 150 filmes de 1935 a 2005. A duração de cada plano foi ficando **parecida com a dos vizinhos**, formando ondas de várias escalas (grupos de planos curtos, depois grupos de longos), que se aproximam de 1/f. A média caiu para ~4 s. Um estudo de 2018, com 295 filmes de 1915 a 2015, confirma a convergência.
- **Ressalva:** Cutting diz com todas as letras que o resultado não mede se o filme é bom, nem tem relação com a nota no IMDb.
- **Por que funciona:** a atenção oscila em ondas, de dezenas de segundos a dezenas de minutos. Uma montagem em ondas acompanha esse pulso; a montagem constante cansa.
- **Aplicar:**
  - **CANAL_A:** no Short de ~40 s, desenhe 3 ondas:
    - gancho (0–6 s) com planos de 1,0–1,3 s;
    - explicação com planos de 1,5–2,5 s;
    - escalada rápida;
    - **hold** no pico (~55%);
    - rápido de novo;
    - soco.
  - **NOV:** com média de 5–6 s, varie: exposição com planos de 4–8 s, briga com 1,2–2,5 s, revelação com hold de 2,5–3 s. **Teste no script:** liste as durações da timeline e reprove qualquer sequência de 4 ou mais planos com a mesma duração (±0,3 s).
  - **LON:** blocos de 60–90 s alternam explicação densa (troca a cada 2–4 s) com espetáculo (planos de 6–15 s).
- **Erro comum:** "corte a cada X s" fixo; ou achar que imitar o padrão 1/f garante qualidade.
- **Fonte:** Cornell News; *Psychological Science* 2010; Cutting et al. 2018 [E] — F9, F10.

#### DE-08 · Corte relacionado × não relacionado: o teto de sobrecarga
- **Princípio:** no modelo de Annie Lang (LC4MP), todo corte dispara um reflexo de orientação, uma atenção involuntária.
  - O corte **dentro da mesma cena** (relacionado) ajuda.
  - O que **troca de assunto ou de lugar** (não relacionado) gasta recursos e some da memória quando chega rápido.
  - Uma citação secundária de Lang et al. (1999) põe a sobrecarga em **~10 ou mais trocas não relacionadas em 30 s** [VERIFICAR no original].
- **Por que funciona:** a capacidade de processar é limitada, e o que se gasta para se reorientar não vai para entender e guardar.
- **Aplicar:**
  - **CANAL_A:** o corte rápido (1,0–1,3 s) só vale **dentro do mesmo assunto**: mesmo objeto, mesmo lugar, punch-in no eixo. Troca de lugar ou de ideia: **no máximo 1 a cada ~3 s**, com match ou dissolve (Livro v2). Teto: ≤ 9 trocas não relacionadas por 30 s.
  - **NOV:** troca de lugar com fusão de 0,3 s (Edição v2) e 4–6 lugares no episódio (manual). Dentro da cena, corte seco à vontade.
  - **LON:** cada bloco de B-roll fica num tema só. A mudança de tema vem marcada (cartela de tempo, mudança de luz ou de música).
- **Erro comum:** colagem de imagens soltas a cada 1 s, que parece ritmo e é ruído.
- **Fonte:** LC4MP; Niederdeppe 2005, que cita Lang 1999 [E, secundária] — F13.

#### DE-09 · Cegueira de corte: corte no movimento, com o som atravessando
- **Princípio:** Smith e Henderson (2008) mostraram que ~1/3 dos cortes no meio da ação passam **despercebidos**, contra ~1/10 dos cortes entre cenas. Smith e Martin-Portugues Santacreu (2017) acharam que:
  - o movimento **depois** do corte pesa mais que o de antes;
  - **sem som, a cegueira quase some**.
- **Por que funciona:** o movimento e a continuidade do som puxam a atenção por cima da emenda, e o cérebro costura o espaço.
- **Aplicar:**
  - **CANAL_A:** corte no meio do gesto, com o braço a 40–60% do arco. O plano B nasce **já andando** (Livro v2: "B decide"). Um som contínuo (ambiente ou whoosh suave) atravessa o corte.
  - **NOV:** o Omni não faz match de ação entre dois clipes, mas dá para pedir. No clipe B: `starts mid-turn, her head already turning toward him`. Corte no giro dos dois. **Nunca corte a cama de som junto com a imagem dentro da mesma cena** (DE-43).
  - **LON:** stickman andando: o quadro de saída tem a perna no ar, e o de entrada também.
- **Erro comum:** cortar com tudo parado **e** cortar o som junto. Foi o "corte seco/grotesco" que o dono reclamou em 11/11.
- **Fonte:** Smith & Henderson 2008 (JEMR); Smith & Santacreu 2017 [E] — F12.

#### DE-10 · Duração pelo tempo de leitura: close dura menos, geral dura mais
- **Princípio:** Cutting e Armstrong (2016) mediram ~31 mil planos de 24 filmes (1940–2010):
  - **os closes são mais curtos** e os planos abertos, mais longos;
  - **rosto pequeno leva mais tempo para ter a emoção lida**;
  - fundo poluído piora a leitura nos rostos distantes.

  Na divulgação da Cornell, a diferença chega a ~3 s.
- **Por que funciona:** o plano precisa durar o tempo de ler o que ele mostra. O close se lê rápido, e o geral pede mais tempo.
- **Aplicar:**
  - **CANAL_A:** close de rosto 0,8–1,5 s; médio 1,2–2,0 s; geral de situar 2,0–3,5 s. A régua Zack de 1,0–1,3 s é média; o geral é a exceção que respira.
  - **NOV:**
    - CLOSE e REACAO: 1,2–2,5 s;
    - médio, OMBRO e FUNDO com fala: 3–6 s;
    - GRUPO de situar: 2–3 s;
    - fala importante nunca em plano geral, porque o rosto fica pequeno (REGRAS-FLOW, itens 4 e 13).
  - **LON:** close 2–3 s; geral 4–8 s; mapa ou gráfico até o dado ser lido, mais 0,5 s.
- **Erro comum:** geral curto demais (ninguém entende onde está) ou close longo e parado.
- **Fonte:** Cutting & Armstrong 2016; Cornell News [E] — F11.

### Bloco B · Decupagem e câmera

#### DE-11 · Tamanhos de plano no 9:16: um só vocabulário do roteiro à edição
- **Princípio:** roteiro, gerador e edição precisam usar a **mesma palavra** para o mesmo enquadramento. No 9:16, a pessoa em pé cabe, mas o rosto encolhe, então o tamanho do rosto vira a régua.
- **Por que funciona:** o modelo responde a termos de cinema (os guias do Veo, do Kling e do Seedance usam esse vocabulário), e a edição precisa saber o que vai receber.
- **Tabela de equivalência** (a fração de rosto é heurística nossa [H], medida a conferir na prancha):

| Nosso termo (gerador) | Nome em PT | Rosto na altura do quadro | Termo em inglês no prompt |
|---|---|---|---|
| `GRUPO` | plano geral / conjunto | < 8% (não dá para ler) | `wide shot, full bodies of all N characters` |
| `ABERTO` | plano médio (cintura para cima) | 12–18% | `medium shot from the waist up, legs and feet out of frame` |
| `FUNDO` | médio com alguém atrás | 15–20% (o da frente) | `medium shot, A in the foreground, B two steps behind` |
| `OMBRO` | sobre o ombro / contraplano | 25–35% (o de frente) | `over-the-shoulder shot, back of A's head in the foreground, B's face fills two thirds of the frame` |
| `CLOSE` | primeiro plano (ombros e rosto) | 35–45% | `medium close-up, head and shoulders` |
| `CLOSE+` | close / primeiríssimo plano | 55–75% | `close-up, the face fills the frame` |
| `REACAO` | close mudo de quem ouve | 35–45% | `reaction close-up, mouth closed` |
| `INSERT` | detalhe | objeto ocupando 60–80% | `extreme close-up of [object] filling most of the frame` |

- **Aplicar:**
  - **CANAL_A:** use a mesma tabela no `shots.json`, com a altura do rosto como alvo da câmera virtual.
  - **NOV:** a tabela já é a do gerador; vale conferir a fração do rosto na prancha antes de gerar o vídeo.
  - **LON (16:9):** o rosto ocupa menos (close ≈ 30–40%), mas as mesmas palavras valem.
- **Erro comum:** chamar de "close" o que o modelo entende como médio, ou esquecer `legs and feet out of frame` com dois personagens em pé (REGRAS-FLOW, item 10).
- **Fonte:** guias do Veo 3.1 e do Kling (F35, F37) [P]; Cutting & Armstrong (F11) [E].

#### DE-12 · Escada de planos: abra para situar, aperte com a tensão, guarde o close mais fechado para o pico
- **Princípio:** o close dá "soco dramático" (Mascelli) e perde força se usado o tempo todo. A Adobe recomenda guardá-lo para a ação marcante e o momento emocional. A escala do plano acompanha a temperatura da cena.
- **Por que funciona:** o público entende a intensidade pelo tamanho do rosto. Se tudo é close, nada é pico.
- **Aplicar:**
  - **NOV:**
    - a cena começa no meio da ação, em ABERTO ou FUNDO (o estudo 04 mostra que abrir no geral é sinal de flop);
    - o GRUPO de situar entra **depois** do gancho (6–12 s);
    - depois vêm OMBRO/FUNDO, o CLOSE na ameaça e o **CLOSE+ reservado para a revelação e o cliff**;
    - no máximo 2–3 CLOSE+ por episódio.
  - **CANAL_A:** o primeiríssimo plano extremo (olho, boca, poro) só aparece no pico (~55%) e no soco final. Nos outros momentos, médio e close alternados.
  - **LON:** cada capítulo tem a sua própria escada. O close mais fechado do vídeo fica no clímax (salvar alguém).
- **Erro comum:** CLOSE+ em toda fala, que achata tudo, ou abrir o vídeo com plano geral neutro.
- **Fonte:** Mascelli, *The Five C's of Cinematography* (resenha em F16); Adobe (F16) [P].

#### DE-13 · Regra de Hitchcock: o tamanho na tela é a importância naquele instante
- **Princípio:** o tamanho de um objeto no quadro deve ser proporcional à importância dele **naquele momento** da história. Em *Interlúdio* (Notorious), a grua desce da festa inteira até a chave na mão de Ingrid Bergman.
- **Por que funciona:** o olho dá peso ao que é grande. Um objeto decisivo mostrado pequeno some, e um objeto banal mostrado grande engana.
- **Aplicar:**
  - **CANAL_A:** na palavra que nomeia o objeto ou o dado, ele ocupa ≥ 50% do quadro (o "dado como objeto filmado" do Livro v2 §1.5). Depois que já foi pago, volta a ser pequeno no cenário.
  - **NOV:** o objeto da trama com nome próprio (storylock do manual) ganha um `INSERT` de 1,0–1,5 s **na palavra que o nomeia**. Depois, reaparece pequeno na mão ou no fundo, como lembrete. Prompt: `extreme close-up of the golden egg filling most of the frame, shallow depth of field, the hen's worried face blurred behind it`.
  - **LON:** o número da thumb (60 °C, 100 horas) aparece gigante na tela no momento em que é falado.
- **Erro comum:** o objeto que decide a trama nunca é mostrado de perto, ou o close vai para um detalhe que não importa.
- **Fonte:** NoFilmSchool, "Directing Lessons from Hitchcock"; Reverse Shot sobre *Notorious* [P] — F14.

#### DE-14 · A bomba debaixo da mesa: decupar o suspense
- **Princípio:** Hitchcock contou a Truffaut a diferença:
  - se a bomba explode sem aviso, é **surpresa** (alguns segundos de choque);
  - se o público **sabe** da bomba, é **suspense**, e o público sofre a cena inteira.

  Na decupagem, isso vira três regras: mostrar o perigo **antes**, voltar a ele em inserts curtos e deixar a vítima sem saber.
- **Por que funciona:** a plateia vira cúmplice e torce, e cada volta à bomba renova a pergunta "vai explodir?".
- **Aplicar:**
  - **NOV:** a ironia dramática do manual (≤ 12 s) vira plano:
    - insert do perigo (1,0–1,5 s) no começo da cena;
    - um lembrete a cada 8–12 s, que serve de re-hook;
    - um `FUNDO` com a vítima na frente, alheia, e a vilã atrás, agindo.

    Prompt do FUNDO: `in the background, two steps behind her, the sister quietly swaps the envelope; the woman in front does not notice and keeps smiling`.
  - **CANAL_A:** o contador na tela (manual §7) é a bomba visível. Ele aparece cedo e volta a cada degrau.
  - **LON:** a cartela de tempo (manual §8) é o relógio da bomba. Cada volta a ela fica mais curta e mais tensa.
- **Erro comum:** guardar o segredo para revelar só no fim, como surpresa: dura 1 s e o meio do vídeo fica sem tensão.
- **Fonte:** Hitchcock/Truffaut (USC Scalar); Futility Closet [P] — F15.

#### DE-15 · Eixo de 180° e direção de tela fixa por personagem
- **Princípio:** numa conversa, a câmera fica de um lado da linha imaginária entre os dois. Assim, A olha sempre para a direita da tela e B para a esquerda. A direção de quem viaja também se mantém. Para cruzar o eixo, é preciso um plano neutro em cima da linha ou um movimento contínuo de câmera que atravesse.
- **Ressalva:** a evidência empírica de que quebrar a regra confunde é **limitada** (Wikipedia). Seguimos por dois motivos práticos: no celular, com corte rápido, a desorientação custa caro, e **a IA não sabe onde fica o eixo** se ninguém disser.
- **Aplicar:**
  - **NOV:** a bíblia de cada cena define o lado de cada personagem, por exemplo: "Pera sempre à ESQUERDA, olhando para a DIREITA; Maçã sempre à DIREITA, olhando para a ESQUERDA". Cada prompt repete: `She stands on the left side of the frame, facing screen-right toward him`. No contraplano, junte com o que já funciona (`reverse angle of the same conversation, same gate, same light`) e acrescente os lados. Quem vai embora sai sempre pelo mesmo lado (casa à esquerda, rua à direita).
  - **CANAL_A:** grave o eixo no `shots.json` ("eixo: herói à esquerda, olhando para a direita"). Para cruzar, use uma órbita contínua ou um plano frontal no eixo.
  - **LON:** o herói CANAL_D avança sempre da esquerda para a direita (progresso), e o recuo vai da direita para a esquerda.
- **Erro comum:** dois closes com os dois olhando para o mesmo lado, que parece que falam com uma terceira pessoa.
- **Fonte:** StudioBinder (180°, direção de tela); Wikipedia, "Reverse angle" [P, evidência empírica limitada] — F17.

#### DE-16 · Linha de olhar e plano/contraplano: quem ouve olha para o lado certo
- **Princípio:** no close, o olhar passa **logo ao lado da lente**, do lado em que o outro está no plano aberto e na altura dele. O olhar direto na lente quebra a quarta parede e só se usa com intenção.
- **Por que funciona:** a direção do olhar costura o espaço entre dois planos separados (eyeline match). Sem ela, a conversa vira dois monólogos.
- **Aplicar:**
  - **NOV:** a Animação v3 já pede "olhando logo ao lado da câmera". Falta dizer **o lado e a altura**: `looking just off-camera to the RIGHT, toward him off-screen right, eyes slightly up because he is taller`. O olhar na lente fica para a ameaça ao público ou para o cliff, uma vez por episódio. Fora disso, o olhar na lente (o "efeito selfie", que o Omni faz por padrão) conta como erro de conferência.
  - **CANAL_A:** no rig, o olhar mira o objeto real da cena (`lookAt`), nunca a câmera. No close, o desvio é de 10–20° em relação à lente.
  - **LON:** o narrador-personagem pode olhar na lente no "isso é real". É o único olhar para a câmera do vídeo.
- **Erro comum:** todos os closes olhando para a câmera, ou o olhar subindo quando o outro é mais baixo.
- **Fonte:** StudioBinder (eyeline match); NoFilmSchool (olhar do ator) [P] — F18.

#### DE-17 · Ângulo = status: câmera baixa para quem manda, câmera alta para quem perde
- **Princípio:** é convenção do ofício:
  - câmera baixa olhando para cima (contra-plongée) dá poder ou ameaça;
  - câmera alta olhando para baixo (plongée) dá fragilidade;
  - na altura dos olhos, o tom é neutro.

  Quem domina também fica mais perto e ocupa mais área; a vítima fica menor, com espaço vazio em volta.
- **Por que funciona:** lemos a altura relativa como hierarquia. Um adulto se agiganta diante de uma criança.
- **Aplicar:**
  - **NOV:**
    - ameaça: `low-angle medium close-up, camera at chest height looking up at her`;
    - humilhação: `high-angle close-up looking down at him, he looks small in the frame`.
    - **A virada inverte os ângulos**: quem era filmado de cima passa a ser filmado de baixo, e a virada fica visível mesmo sem som.
  - **CANAL_A:** câmera na altura do joelho quando o gigante ou o perigo aparece. Câmera alta (drone, que o dono aprovou em 12/11) para mostrar o herói pequeno diante do absurdo.
  - **LON:** o stickman CANAL_D é filmado de cima nos momentos de fundo do poço (67–75%) e de baixo no clímax.
- **Erro comum:** todo plano na altura dos olhos, que deixa a cena chapada, ou ângulo extremo sem motivo dramático.
- **Fonte:** vocabulário dos guias do Veo e do Kling (F35, F37) [P]. **[VERIFICAR]**: o limite de buscas acabou antes de eu ler um estudo sobre o efeito do ângulo; trate como convenção do ofício.

#### DE-18 · J-cut: o som do próximo plano chega antes
- **Princípio:** o áudio do plano seguinte começa **antes** da imagem dele (o desenho na timeline lembra um J). É o som puxando o olho.
- **Por que funciona:** o som anuncia e cria expectativa, e o corte chega como resposta, sem tranco. É também o que esconde a emenda (DE-09).
- **Aplicar:**
  - **NOV:**
    - **troca de cena:** o som da cena seguinte (porta, galinhas, chuva) começa **0,5–0,8 s antes** da fusão;
    - **na conversa:** a primeira sílaba da resposta pode entrar **0,1–0,3 s antes** do corte para quem responde;
    - **na briga:** quem interrompe começa a falar 0,2–0,4 s antes do corte, uma sobreposição curta.

    Sugestão para o `montar.py`: parâmetro `j` (s) por plano, que adianta o áudio em relação ao vídeo.
  - **CANAL_A:** o SFX ou a palavra do plano seguinte entra **4–8 q** antes do corte. Na troca de lugar, o ambiente novo começa 0,5–1,0 s antes, subindo de −30 dB até o nível em 0,5 s.
  - **LON:** a abertura de capítulo traz o som do lugar 1–2 s antes da imagem (vento no escuro, depois a imagem).
- **Erro comum:** som e imagem sempre cortando juntos, o "picote".
- **Fonte:** StudioBinder (J-cut), PremiumBeat; Smith (som na cegueira de corte) [P/E] — F19, F12.

#### DE-19 · L-cut: a fala continua sobre quem escuta (refino da Edição v2)
- **Princípio:** o áudio de A continua depois que a imagem passou para B (desenho em L). O nosso `reacoes` da Edição v2 já é um L-cut. Esta lição diz **quando** usar.
- **Por que funciona:** o público ouve a informação e, ao mesmo tempo, vê o efeito dela. É assim que se monta uma cena emocional.
- **Aplicar (NOV):**
  1. **Fala que fere ou revela:** vá para quem ouve **0,2–0,5 s antes da palavra-chave**, para pegar o impacto chegando.
  2. **Fala de mais de 4 s:** no máximo 3–4 s no rosto de quem fala, e o resto sobre a reação.
  3. **Ameaça:** volte para o falante na **última palavra**, porque o soco é dele.
  4. **Fala com nome, número ou ordem:** fica na boca, porque a informação precisa da boca.
  5. **Régua heurística [H]:** em cena emocional, 30–50% do tempo de fala passa sobre quem escuta.
- **Aplicar (outras frentes):**
  - **CANAL_A:** narração sobre o rosto do herói que reage: o narrador conta e o herói sente. O plano de reação é o "L".
  - **LON:** narração sobre B-roll é um L-cut permanente. Volte ao personagem nos picos emocionais.
- **Erro comum:** L-cut em fala informativa, que perde a boca que dá a informação, ou nunca voltar ao falante.
- **Fonte:** StudioBinder (L-cut, cena de diálogo); Larry Jordan; Videomaker [P] — F19, F20.

#### DE-20 · Comece no meio, saia cedo
- **Princípio:** uma das regras de Ed Hooks: "A cena começa no meio, não no começo". O adágio de roteiro e montagem completa: entre tarde e saia cedo. A cena começa com a ação já andando e acaba assim que a informação foi paga.
- **Por que funciona:** cumprimento, chegada e "sentar para conversar" são tempo sem conflito. No estudo 04, abrir neutro foi o sinal de flop mais limpo (0 de 20 virais, 6 de 10 flops).
- **Aplicar:**
  - **NOV:**
    - o trecho mudo de 0–0,8 s de cada clipe só entra se for usado como reação;
    - nada de personagem entrando pela porta, sentando ou cumprimentando;
    - a cena acaba 0,3–0,5 s depois da última informação;
    - na troca de lugar, a cena nova entra **com a fala já em curso** (J-cut).
  - **CANAL_A:** cada degrau começa com o herói já caindo, já inchando, já congelando. Nunca "agora imagine que…".
  - **LON:** o MrBeast manda "parar de dizer o que vão ver e começar a mostrar". O capítulo começa na ação.
- **Erro comum:** deixar o clipe inteiro "porque custou crédito".
- **Fonte:** Hooks (F22) [P]; documento MrBeast (F29) [P]; estudo 04 [N].

### Bloco C · Atuação (animação e IA)

#### DE-21 · Antecipação → ação → acomodação
- **Princípio:** dos 12 princípios de Thomas e Johnston (*The Illusion of Life*, 1981), a antecipação é o movimento contrário que prepara o principal. Depois da ação vem a acomodação: o corpo passa do ponto e volta. Os 12 em uma linha cada, com onde mais importam:

| Princípio | O que é | Onde mais pesa |
|---|---|---|
| Comprimir e esticar | o volume se deforma e se conserva | CANAL_A (cartão, objeto), NOV (prompt v3) |
| Antecipação | preparo contrário antes da ação | todas |
| Encenação | uma ideia clara por plano | todas (DE-23) |
| Direto × pose a pose | animar em sequência ou por poses-chave | CANAL_A (pose a pose no rig) |
| Continuidade e sobreposição | partes soltas atrasam e passam do ponto | CANAL_A, NOV (pena, folha, cabelo) |
| Aceleração e desaceleração | entra e sai devagar | CANAL_A (curvas), NOV (prompt) |
| Arcos | o movimento orgânico faz curva | CANAL_A |
| Ação secundária | gesto menor que reforça o principal | NOV (mão, respiração), CANAL_A |
| Timing | a quantidade de quadros dá peso e emoção | todas (DE-24) |
| Exagero | mais que o real, para ser lido | CANAL_A, NOV (comédia) |
| Desenho sólido | volume e peso críveis | CANAL_A |
| Apelo | personagem que se quer olhar (não é "fofo") | elenco e design |

- **Por que funciona:** a antecipação avisa o olho do que vem, e a acomodação dá peso. Sem as duas, o movimento dá um tique (a reclamação de "Fluidez do 3D", 04/11).
- **Aplicar:**
  - **CANAL_A (30 fps, heurística [H]):**
    - antecipação de 4–8 q no gesto pequeno e de 8–16 q no pulo ou no susto grande;
    - ação de 2–6 q;
    - acomodação de 6–12 q, passando 5–10% do ponto e voltando.
    - Na comédia, a antecipação pode durar o dobro da ação.
  - **NOV:** o nome do princípio já está no estilo v3, mas o modelo obedece mais à **ação descrita** que ao nome. Escreva: `he crouches slightly and pulls his arm back, then throws the egg forward; his body follows through and he wobbles before settling`.
  - **LON:** a mesma regra no rig do stickman. O sentar, o pular e o virar têm preparo.
- **Erro comum:** um movimento que começa e para sem preparo nem acomodação.
- **Fonte:** Wikipedia; StudioBinder (12 princípios) [P] — F21.

#### DE-22 · Ninguém se move em linha reta nem em velocidade constante
- **Princípio:** aceleração e desaceleração mais arcos. As partes do corpo aceleram, freiam e descrevem curvas. As partes soltas (pena, rabo, folha, cabelo, alça) chegam **depois** e passam do ponto (continuidade).
- **Por que funciona:** a interpolação linear é a assinatura do robô, e o arco é a do vivo.
- **Aplicar:**
  - **CANAL_A:**
    - nada de interpolação linear em parte do corpo; use easeInOut cúbico ou quíntico;
    - a cabeça que vira desce 2–4° no meio do giro e sobe no fim, desenhando um arco;
    - as partes soltas atrasam 2–6 q (a atuação dos objetos no cartão já está no Livro v2 §1.3: 6–30 q).
  - **NOV:** `smooth arcing head turn`, `she eases into the pose`, `the leaf on his head keeps swaying for a moment after he stops`.
  - **LON:** o braço do stickman descreve arco no aceno e no apontar.
- **Erro comum:** cabeça girando como uma maçaneta, ou o cabelo parando no mesmo quadro que o corpo.
- **Fonte:** F21 [P].

#### DE-23 · Encenação e silhueta: uma ideia por plano, legível de longe
- **Princípio:** encenar é dirigir a atenção dentro do quadro (staging). O teste clássico: pintada de preto, a pose ainda se lê? O braço que faz a ação fica **fora** do contorno do tronco.
- **Por que funciona:** no celular, o que se lê primeiro é a silhueta e o contraste. O detalhe vem depois, se vier.
- **Aplicar:**
  - **CANAL_A:** teste automático. Renderize a máscara do personagem em preto no 1º quadro de cada plano e reprove se o gesto-chave estiver dentro do tronco. Uma ação por plano.
  - **NOV:** no prompt de imagem, `clear silhouette, arms away from the body, the gesture reads against the simple background`. Uma ação principal por clipe (no grupo cheio, o modelo inventa ação; REGRAS-FLOW, item 3).
  - **LON:** o stickman é uma silhueta por natureza: braço e cabeça precisam contar a emoção sozinhos.
- **Erro comum:** mão na frente do peito, onde o gesto some, ou duas ações competindo no mesmo quadro.
- **Fonte:** F21 [P].

#### DE-24 · Exagero e timing de comédia: a pausa depois da piada
- **Princípio:** na comédia, o tempo é tudo. A piada pede a **pausa da reação** (o "take"): a pose congela por 0,5–1,0 s para a plateia registrar. O exagero passa do real para ser lido. Ed Hooks lembra que a realidade teatral não é a realidade comum.
- **Por que funciona:** a risada precisa de espaço, e música ou fala por cima comem a piada.
- **Aplicar:**
  - **CANAL_A:**
    - nas piadas do narrador (o "canta do nada", o palavrão com bipe; memória Humor do canal), segure a cara do herói por **12–24 q** com a câmera parada (Livro v2: pouso cômico com câmera em 0,00);
    - na pose, exagere 20–40% além do real: olho maior, corpo mais inclinado.
  - **NOV:**
    - fala da piada;
    - 0,4–0,8 s com a música abaixada ou fora;
    - reação muda de quem ouviu (deadpan), 1,0–1,5 s;
    - corte.

    Prompt: `after the line he freezes in a wide-eyed deadpan stare`. Como o gesto desmancha (REGRAS-FLOW, item 9), corte antes.
  - **LON:** o alívio cômico no longo de sobrevivência ganha o mesmo hold de 0,8 s.
- **Erro comum:** cortar a piada sem respiro, ou música alta por cima do soco.
- **Fonte:** F21; Hooks (F22) [P].

#### DE-25 · A emoção leva à ação: cada plano tem um verbo, não um adjetivo
- **Princípio:** o primeiro princípio de Ed Hooks: "Pensar leva a conclusões; a emoção leva à ação". O segundo diz que só criamos empatia com emoção. O ator não "fica triste": ele **faz** algo por causa da tristeza.
- **Por que funciona:** um verbo produz movimento observável. Um adjetivo produz careta parada, ou nada.
- **Aplicar:**
  - **NOV:** o campo `atuacao` do gerador abre com um **verbo transitivo + o objetivo**. Em vez de `she is sad`, escreva `she tries to hide that she is hurt: grips the table edge, swallows, eyes fill but she refuses to look away from him`.
  - **CANAL_A:** um campo `verbo` por plano no `shots.json` (o herói "se agarra", "recua", "examina", "tenta tapar"). A animação nasce do verbo.
  - **LON:** um verbo por plano do stickman. Plano sem verbo vira B-roll.
- **Erro comum:** o prompt descrever o estado ("angry", "nervous") e não a ação.
- **Fonte:** Hooks, *Acting for Animators* (resumos em F22) [P].

#### DE-26 · Jogue a ação até que algo mude: toda troca de expressão tem gatilho
- **Princípio:** outro princípio de Hooks: o personagem joga uma ação até que algo aconteça e o faça jogar outra. Entre dois gatilhos, ele **persiste**, sem ficar parado: respira, pisca, ajusta o peso.
- **Por que funciona:** troca sem motivo parece defeito, e troca com gatilho parece pensamento.
- **Aplicar:**
  - **NOV:** o roteiro de atuação de cada clipe segue `[estado inicial] → [gatilho: palavra ou som X] → [reação] → [nova tática]`. Teto: **1 troca em clipe de 4–6 s, 2 em clipe de 8–10 s** (o guia do Seedance pede uma mudança principal por etapa). Quem ouve não muda de cara sem gatilho (REGRAS-FLOW, item 12: o modelo inventa reação).
  - **CANAL_A:** a cara troca só na palavra-gatilho do narrador (o `ese.py` já usa a palavra-gatilho nos takes), escondida por uma piscada (Livro v2 §1.3).
  - **LON:** a expressão do stickman muda só em palavra-chave do roteiro.
- **Erro comum:** personagem que muda de expressão três vezes em 4 s, ou que fecha os olhos sem motivo no fim do clipe.
- **Fonte:** Hooks (F22); guia do Seedance (F38) [P].

#### DE-27 · Cena é negociação: cada fala é uma tática e cada batida mexe no status
- **Princípio:** para Hooks, toda cena é uma negociação: A quer algo de B. Cada fala é uma tática (ameaçar, seduzir, implorar, provocar, humilhar), e as batidas são as trocas de **status** (quem está por cima).
- **Por que funciona:** um diálogo sem negociação é conversa de elevador. Com ela, cada fala muda a balança.
- **Aplicar:**
  - **NOV:** no roteiro, marque em cada fala `quer / tática / status (↑↓)`. A virada é a inversão de status. A decupagem segue a marcação: quem está ↑ é filmado de baixo e mais perto (DE-17), e quem está ↓, de cima e mais longe.
  - **CANAL_A:** a negociação é com a física ou o perigo. O status do herói cai a cada degrau da escada e sobe só no truque final.
  - **LON:** cada capítulo é uma negociação do herói com o ambiente. O status sobe no clímax.
- **Erro comum:** fala que só informa ("ontem eu fui ao mercado") sem querer nada do outro.
- **Fonte:** Hooks (F22) [P].

#### DE-28 · O filme é de quem escuta
- **Princípio:** Larry Jordan resume: o diálogo leva informação e a reação leva emoção. Muitas cenas são mais sobre quem ouve do que sobre quem fala (StudioBinder). Hooks diz que atuar também é reagir. A demonstração de Hitchcock termina na reação.
- **Por que funciona:** o público sente através do receptor. A injustiça dói no rosto da vítima, não na boca do vilão.
- **Aplicar:**
  - **NOV:**
    - **toda revelação corta para o receptor até 0,5 s depois da palavra-chave** (ou 0,2 s antes, DE-19);
    - meta de 6–10 planos `REACAO` por episódio, ~25–35% do tempo de tela;
    - a vítima **reage** com raiva, recusa ou espanto, e não só chora (manual §5).
  - **CANAL_A:** o narrador revela e o corte vai para a cara do VC. O herói é o receptor. Figurantes reagem em cascata (+1 a +6 q de atraso; Livro v2 §1.3).
  - **LON:** quem ouve o dado é o stickman. Corte para ele nos números que doem.
- **Erro comum:** ficar no falante a cena inteira (fala-fala-fala).
- **Fonte:** Larry Jordan; StudioBinder (plano de reação); Hooks; Open Culture [P] — F20, F22, F7.

#### DE-29 · A reação em 3 tempos: atraso, registro, decisão
- **Princípio:** uma reação crível tem três tempos.
  1. **Atraso:** a informação chega, e o corpo fica parado 0,1–0,2 s (no Livro v2, +1 a +6 q depois do evento).
  2. **Registro:** primeiro o olho, depois a sobrancelha (+2 q) e por fim a boca (+6 q). É a troca em camadas do Livro v2.
  3. **Decisão:** o corpo age (recua, avança, agarra) 0,4–1,0 s depois.

  O plano de reação inteiro dura **1,2–2,0 s** (até 2,5 s na revelação grande).
- **Por que funciona:** sem atraso, a reação parece telepatia; com atraso demais (> 0,5 s), parece lerdeza. A exceção é o "slow burn" cômico, de propósito.
- **Aplicar:**
  - **NOV (prompt de `REACAO`):** `For the first half second she keeps listening, still. Then her eyes widen and her eyebrows shoot up; a beat later her lips part slightly. Finally she pulls her head back and grips her apron. Her mouth stays closed, no words.`
  - **CANAL_A:** anime as camadas com os atrasos acima. O "choque segurado" (zero piscada por 20–37 q) está no Livro v2.
  - **LON:** stickman: a cabeça vai para trás (registro) e o corpo recua um passo (decisão).
- **Erro comum:** a reação inteira no mesmo quadro (olho, boca e corpo juntos), que vira careta de emoji.
- **Fonte:** Livro v2 [N]; guia do Seedance (padrão gatilho → reação → final) (F38); princípio do timing (F21) [P].

#### DE-30 · Atuação no prompt: emoção = 2 a 4 sinais visíveis, em sequência
- **Princípio:** o guia do Seedance (Higgsfield) manda juntar a palavra da emoção com **sinais observáveis**: olho, tensão da sobrancelha, respiração, direção do olhar, boca, mão. O ideal são **2 a 4 sinais por transição**, no padrão `emoção inicial → gatilho → reação imediata → mudança gradual → expressão final`. O Kling recomenda focar em 1 ou 2 detalhes faciais específicos, e a Artlist relata que prompt lotado de microexpressão falhou.
- **Por que funciona:** o modelo realiza o que se vê, e "furioso" sozinho vira média genérica. Com sinais demais, ele escolhe ao acaso ou faz careta.
- **Aplicar:**
  - **NOV (molde):** `[Name] starts [calm], [gatilho: hears "the inheritance is mine"], [reação: eyes narrow, jaw tightens], [mudança: slow breath through the nose], ends [cold half-smile, chin slightly up].` São no máximo 4 sinais, em ordem.
  - **CANAL_A:** os mesmos 2–4 sinais viram canais do rig (olho, sobrancelha, boca, corpo) com os atrasos de DE-29.
  - **LON:** stickman sem rosto detalhado: os sinais são a cabeça, os ombros e as mãos.
- **Erro comum:** 10 microexpressões num clipe de 4 s, ou só o adjetivo.
- **Fonte:** Higgsfield, guia do Seedance (F38); Kling, técnicas avançadas (F37); Artlist sobre o Veo 3 (F39) [P/H].

### Bloco D · Composição, luz e cor

#### DE-31 · Composição no 9:16: olhos no terço de cima, fora da zona da interface, com espaço de olhar
- **Princípio:** os olhos ficam no terço superior. O lado para onde o personagem olha tem mais espaço (espaço de olhar). No close, sobra pouco espaço acima da cabeça. E nada importante vai para baixo dos botões e da descrição do TikTok ou do Shorts.
- **Por que funciona:** a interface cobre parte da tela, e o rosto atrás dos botões é rosto perdido. O espaço de olhar diz para onde a cena vai.
- **Aplicar:**
  - **Zonas a evitar** [H, **VERIFICAR** com um print do app sobre um quadro nosso; o limite de buscas acabou antes da diretriz oficial]:
    - ~20–25% de baixo (descrição e legenda do app);
    - ~12–15% da direita (botões);
    - ~8–10% de cima (abas).
  - **CANAL_A:** sobreposição dessas zonas na prancha de controle. O herói e a legenda ficam no retângulo livre.
  - **NOV:** prompt de imagem `subject centered horizontally, face in the upper third, empty space on the side she is looking at`. Na edição, a legenda (se houver) vai em y ≈ 60–68%, entre o queixo e a zona da descrição.
  - **LON (16:9):** regra dos terços; texto fora do canto inferior direito, onde ficam a tela final e os cartões.
- **Erro comum:** rosto centralizado na vertical (no meio da tela), que deixa o queixo na zona da descrição, ou legenda atrás dos botões.
- **Fonte:** prática de composição [P]; números de zona [H].

#### DE-32 · Profundidade em 3 camadas e fundo limpo atrás do rosto
- **Princípio:** o quadro tem frente, meio e fundo (técnica 1 do blog do Kling). Atrás do rosto, o fundo é **limpo**: Cutting e Armstrong mostram que o fundo poluído atrasa a leitura da emoção nos rostos menores.
- **Por que funciona:** a camada dá volume e a separação dá leitura. Um fundo com o mesmo valor de luz do rosto compete com ele.
- **Aplicar:**
  - **CANAL_A:** neblina mais desfoque de profundidade (a receita MinaLuz) e luz de recorte separando o herói. Atrás da cabeça, nada de padrão de alto contraste.
  - **NOV:**
    - close: `shallow depth of field, the background softly blurred`, `rim light separating her from the background`;
    - plano aberto: `foreground: [objeto]; middle: [personagens]; background: [lugar]`.
  - **LON:** stickman preto sobre fundo médio a claro, com contraste de figura e fundo sempre maior que 3:1 [H].
- **Erro comum:** cozinha cheia de detalhes atrás do close, ou um personagem com a mesma cor do fundo.
- **Fonte:** Kling (F37) [H]; Cutting & Armstrong (F11) [E].

#### DE-33 · A luz conta a emoção, e muda na virada
- **Princípio:** **luz de chave baixa** (sombra, contraste alto) é medo, desconfiança e segredo. **Luz de chave alta** (clara, pouca sombra) é alegria e calma. A luz tem fonte e qualidade com nome (o guia do Omni pede isso).
- **Por que funciona:** a luz é lida antes do texto e do som, e a troca de luz marca a troca de mundo.
- **Aplicar:**
  - **NOV:**
    - **ameaça ou segredo:** `low-key lighting, a single warm lamp from the left, deep shadow on the right side of her face`;
    - **comédia:** `bright soft high-key daylight`.
    - Cada lugar tem **uma** luz definida na bíblia, repetida em todos os prompts (o modelo varia se não for dito). **Na virada, a luz muda de propósito**: de quente e clara para fria e de contraste, ou o inverso na redenção.
  - **CANAL_A:** a luz troca dentro do plano em vez de cortar (Livro v2 §1.4: 6–20 q em S, a partir da palavra +2 a +3 q).
  - **LON:** a luz segue as fases da catástrofe (dia → calor laranja → noite azul), com a cartela de tempo.
- **Erro comum:** luz que muda de clipe para clipe sem motivo, porque o prompt não deu o nome da fonte.
- **Fonte:** StudioBinder (chave alta e baixa); NoFilmSchool (luz e emoção) (F27); guia do Omni (F36) [P].

#### DE-34 · Paleta por personagem e roteiro de cor
- **Princípio:** em *Divertida Mente*, cada emoção tem uma cor. A Pixar planeja o arco de cor do filme inteiro (o *color script*). A cor é personagem e é ato.
- **Por que funciona:** a cor se identifica em ~1 quadro, antes da forma e do rosto, e um personagem com cor própria se reconhece de longe e entre episódios.
- **Aplicar:**
  - **NOV:**
    - a fruta já é a cor, então o elenco precisa de **matizes distantes** (vermelho × verde × amarelo), nunca duas protagonistas da mesma cor;
    - o vilão ganha uma **cor de acento** (roupa, luz) que "invade" o fundo quando ele ganha;
    - o **roteiro de cor** do episódio tem 4 faixas: abertura, ironia, virada e cliff.
  - **CANAL_A:** o herói VC tem cor fixa. Perigo = laranja ou vermelho; seguro = azul (a thumb "dentro seguro × fora mortal" do manual §8).
  - **LON:** a paleta muda por fase e aparece na thumb.
- **Erro comum:** vilão e vítima com a mesma cor, ou uma grade de cor diferente em cada clipe.
- **Fonte:** Creative Bloq; Pixar, SIGGRAPH (F28) [P/H].

### Bloco E · Som

#### DE-35 · O som conta a história: ponto de vista e som fora de quadro
- **Princípio:** Randy Thom (Skywalker Sound) diz que as grandes sequências de som são de **ponto de vista**, de um personagem ou da câmera. Como o som é interpretado pela emoção, ele funciona bem para esconder e sugerir. A técnica: mostre a fonte **uma vez** em close, e depois o som sozinho já evoca a fonte, fora de quadro.
- **Por que funciona:** o que não se vê imagina-se, e imaginar dá medo e curiosidade. Ouvir o que o personagem ouve põe o público dentro dele.
- **Aplicar:**
  - **NOV:** **a chegada da ameaça é ouvida antes de ser vista**. O clac do salto da vilã, fora de quadro, vem 1–2 s antes de ela aparecer (J-cut), e a vítima reage ao som. O close do salto entra uma vez; daí em diante, só o som.
  - **CANAL_A:** som subjetivo. Quando a câmera entra no corpo, o mundo abafa (passa-baixa ~800 Hz) e o coração sobe. Ao sair, tudo volta.
  - **LON:** o perigo cresce primeiro no som (vento, rachadura, motor) e só depois aparece.
- **Erro comum:** todo som dentro do quadro e no mesmo volume, sem nada que o som conte e a imagem não.
- **Fonte:** Thom, "Designing a Movie for Sound" (F23) [P].

#### DE-36 · Assinatura sonora orgânica por personagem e objeto
- **Princípio:** Ben Burtt construiu o som de *Star Wars* a partir de sons **orgânicos** gravados e manipulados (o sabre de luz nasceu do zumbido de um projetor). O WALL-E é feito de dezenas de sons, achados e sintetizados. O personagem **é** o som dele.
- **Por que funciona:** o público aprende rápido a associar o som à pessoa, e o som sozinho passa a anunciar o personagem. Numa série, a assinatura ajuda a reconhecer a P2 no primeiro segundo.
- **Aplicar:**
  - **NOV:** cada personagem e objeto recorrente tem **um** arquivo fixo (a vilã é o clac do salto; o ovo de ouro, um "ting" cristalino; a avó, o chinelo arrastando), sempre o mesmo, em todos os episódios.
  - **CANAL_A:** o herói VC tem um "pop" de entrada, o contador tem um tique mecânico, e o "isso é real" leva um sub-drop.
  - **LON:** um tema de 3 notas para o CANAL_D, que volta no clímax.
- **Origem:** som orgânico (biblioteca do estúdio, `assets/sfx/`) em vez de sintético genérico. **Nunca** `meme` nem `musica-protegida`.
- **Erro comum:** SFX diferente a cada vez para a mesma ação, ou som de meme (o manual §6 proíbe o sax de meme).
- **Fonte:** entrevista de Burtt (starwars.com); CS Monitor (F24) [P].

#### DE-37 · Lei dos dois e meio: no máximo duas camadas e meia do mesmo tipo
- **Princípio:** no ensaio "Dense Clarity / Clear Density", Murch conta que o equilíbrio entre clareza e densidade aparece quando há "não exatamente três" camadas de alguma coisa. Daí a sua "lei dos dois e meio": mais que isso no mesmo grupo de sons, e a mistura vira barulho.
- **Por que funciona:** o ouvido separa poucas fontes do mesmo tipo ao mesmo tempo. A partir de três, tudo funde.
- **Aplicar (regra de mixagem):** a cada instante, cabem **1 voz + 1 música + até 2 SFX + 1 cama de ambiente**.
  - Nunca 3 SFX empilhados.
  - Nunca duas vozes inteiras ao mesmo tempo (a briga aceita uma sobreposição de 0,2–0,4 s).
  - **CANAL_A:** o `ese.py` põe SFX em cada movimento. Teto de **1 SFX a cada ~1,5–2 s em média** e nunca 3 juntos. Whoosh mais riser mais impacto no mesmo quadro estão proibidos.
  - **NOV:** som simples (manual §6). SFX só em contato, objeto e porta, **3–8 por episódio**, e nada de whoosh em troca de plano.
  - **LON:** a mesma regra. Nos trechos de narração densa, a música fica mais simples (sem bateria).
- **Erro comum:** confundir "rico" com "cheio".
- **Fonte:** Murch, via Designing Sound (F5) [P].

#### DE-38 · Silêncio antes do impacto
- **Princípio:** o contraste é a ferramenta mais forte do som (Thom). Um impacto precedido de um "vácuo" curto pesa muito mais. É a mesma lógica da quietude de câmera antes do clímax (Livro v2 §1.2).
- **Por que funciona:** o silêncio põe o ouvido em alerta, e o que vem depois chega com o dobro do peso.
- **Aplicar:**
  - **NOV:**
    - **revelação:** a música some **0,5 s antes**; a fala cai seca; vem 1 s de reação muda só com ambiente; e então a música nova entra (DE-40);
    - **cliff:** o vídeo acaba no meio do silêncio, ou num sting de uma nota só.
  - **CANAL_A:** no pico (~55%) e no soco final, **6–15 q** só com ambiente, depois o impacto mais o sub-drop.
  - **LON:** 0,5–1 s de vácuo antes de cada "isso é real" e antes dos grandes reengajamentos (~3 e ~6 min).
- **Limites:**
  - nunca silêncio digital total, que parece defeito; use ambiente a −45 dB;
  - nunca mais de ~1,5 s de silêncio sem a imagem contar a cena (é o buraco de sentido do estudo 04).
- **Erro comum:** música contínua por cima da revelação, que a dilui.
- **Fonte:** Thom (F23) [P]; Livro v2 [N]. A busca não confirmou uma fala de Rydstrom sobre o silêncio em *O Resgate do Soldado Ryan*; não citar.

#### DE-39 · SFX na sílaba tônica, dentro da tolerância de sincronia
- **Princípio:** a recomendação ITU-R BT.1359 mede quando o público percebe o som fora de sincronia com a imagem. Com o som **adiantado**, nota-se a partir de ~45 ms; com o som **atrasado**, só a partir de ~125 ms (a convenção de sinal varia entre as fontes). O som atrasado é mais tolerado porque na natureza o som chega depois da luz.
- **Por que funciona:** o som que antecede o contato parece falso, e o que cai junto ou logo depois parece físico.
- **Aplicar:**
  - **Impacto visual** (todas as frentes): o ataque do SFX cai **no quadro do contato ou até 2 q (~66 ms) depois**, nunca mais de 1 q antes.
  - **SFX na palavra** (som com som): o ataque cai **no início da sílaba tônica** ("bu-RA-co": no "RA"), achado na **energia do áudio** e não no tempo do whisper, que erra 0,1–0,3 s (regra da Edição v2).
  - **CANAL_A:** o `ese.py` alinha o SFX com o `words.json`. Falta refinar pela energia da sílaba.
  - **NOV:** contato, tapa e porta no quadro do contato.
  - **LON:** o mesmo, mais o gráfico que "bate" na palavra.
- **Erro comum:** SFX no começo da palavra pelo whisper, adiantado ou atrasado, ou o impacto antes da imagem.
- **Fonte:** ITU-R BT.1359-1 (1998); Wikipedia, "Audio-to-video synchronization" [E/P] — F25.

#### DE-40 · A música muda de emoção na virada, e só ali
- **Princípio:** a música é parte de uma paisagem sonora que evolui (Thom), e o tom emocional organiza a montagem (a montagem tonal de Eisenstein). **Uma troca, na virada** (45–60%), marca a mudança de mundo. A troca é seca, num tempo forte, depois de um silêncio (DE-38), e nunca num crossfade longo.
- **Por que funciona:** a troca de música é o sinal mais claro de "agora mudou". Se a música troca toda hora, o sinal perde valor.
- **Aplicar:**
  - **NOV (concilia as duas regras):**
    - faixa A (tensão leve, piano) do quadro 0 à virada;
    - 0,5 s de silêncio;
    - faixa B (dramática, grave) da virada ao cliff;
    - no cliff, a música corta seca no último quadro, ou um sting.
    - No máximo 2–3 faixas por episódio.
  - **CANAL_A:** 45 s não comportam duas faixas. Na virada, troca a **seção** da mesma faixa (drop ou parada), e no soco a música corta.
  - **LON:** 3–5 faixas em 10 min, uma por capítulo de tempo, cada troca com motivo.
- **Erro comum:** música trocando a cada cena; música alegre por cima de injustiça (só vale como contraponto proposital); crossfade de 3 s na virada.
- **Fonte:** Thom (F23); Eisenstein, montagem tonal (F8) [P]; autópsia do CANAL_B (manual §6) [N].

#### DE-41 · Ducking e volume: a voz manda
- **Princípio:** a música abaixa sob a voz (ducking, comandado pela própria voz em sidechain) e sobe nos buracos. Os números são ponto de partida, a acertar no ouvido:
  - abaixar **6–12 dB** (ou deixar a música **18–24 dB abaixo da voz** em vídeo muito narrado);
  - ataque de 30–80 ms;
  - soltura de 250–700 ms;
  - master final em torno de **−14 LUFS integrado** com pico real ≤ −1 dBTP. Os −14 LUFS são a normalização do YouTube, não uma exigência; para o TikTok não achei número oficial [H].
- **Por que funciona:** a voz carrega a história, e o ducking exagerado "bombeia", com o público ouvindo a automação antes da história.
- **Aplicar:**
  - **CANAL_A:** narração constante, com a música 20–24 dB abaixo da voz. Nos buracos de voz de ≥ 0,8 s, a música sobe +4 a +6 dB.
  - **NOV:**
    - cada clipe do Omni sai com um volume diferente, então **normalize cada fala por clipe** (alvo de curto prazo ~ −16 LUFS) antes de misturar;
    - música ~18 dB abaixo sob a fala, +6 dB nos planos mudos de espetáculo;
    - ambiente entre −35 e −40 dB.
  - **LON:** o mesmo da narração, com ambiente entre −30 e −40 dB.
- **Erro comum:** personagens com volumes diferentes entre si, ou ducking audível.
- **Fonte:** Descript, Overseeros, Adobe (F26) [P/H].

#### DE-42 · O bipe é uma batida, não um remendo
- **Princípio:** regra da casa: toda palavra da família *morrer* leva bipe (voz zerada só naquele trecho) e nunca aparece escrita por inteiro. E o palavrão do humor ganha bipe no fim da frase. Se o bipe é inevitável, ele vira **tempo de comédia ou de tensão**.
- **Por que funciona:** o bipe chama atenção. Bem colocado, é soco; mal colocado, é ruído que quebra o clima.
- **Aplicar:**
  - **Técnica:**
    - o bipe ocupa a duração exata da palavra, achada pela energia do áudio, com margem de 20–30 ms dos dois lados para não vazar sílaba;
    - tom senoidal de ~1 kHz, uns 6 dB abaixo do pico da voz, com fades de 5 ms;
    - na legenda, no máximo `M*RTE`.
  - **Comédia (CANAL_A e humor):** depois do bipe, segure 0,3–0,6 s de reação (DE-24) antes da próxima frase.
  - **Drama (NOV, LON):** o bipe numa cena triste vira piada sem querer. **O roteiro evita a palavra nas batidas dramáticas** ("partiu", "não voltou", "se foi", "perdeu a vida" passam sem bipe), e o bipe fica só onde ele ajuda.
- **Erro comum:** o bipe vazando o "mor-", ou um bipe em velório de mentira que quebra a emoção.
- **Fonte:** CLAUDE.md (censura); memória Humor do canal [N].

#### DE-43 · Cama de ambiente contínua: nunca silêncio digital
- **Princípio:** dentro de uma cena, o ambiente é **um só** e contínuo por baixo dos cortes. Ele muda quando a cena muda, de preferência em J-cut. A cegueira de corte depende do som (DE-09).
- **Por que funciona:** um ambiente que pula a cada corte denuncia cada emenda, e um ambiente contínuo faz o público "morar" no lugar.
- **Aplicar:**
  - **NOV:** cada clipe do Omni traz um ambiente próprio, e ele varia de clipe para clipe. Por isso:
    1. abaixe o som original fora das falas (gate ou corte pela energia);
    2. ponha **uma cama por lugar** (galinheiro, cozinha, rua), entre −35 e −40 dB, contínua;
    3. troque a cama só na troca de cena, 0,5–0,8 s antes da imagem.
  - **CANAL_A:** uma cama por cenário (vento, cidade, interior do corpo).
  - **LON:** a mesma regra, com a cama mudando junto com a cartela de tempo.
- **Erro comum:** o "picote" de ambiente a cada corte, ou silêncio absoluto entre falas.
- **Fonte:** Smith & Santacreu 2017 (F12) [E]; Thom (F23) [P].

### Bloco F · Ritmo, retenção e plataforma

#### DE-44 · Ritmo é informação nova a cada corte, não corte rápido
- **Princípio:** cada corte responde "o que este plano diz de novo?": um fato novo, uma reação nova ou uma pergunta nova. Se não diz nada, o plano anterior continua, ou o trecho sai.
- **Dados:**
  - **estudo 04:** os flops de fruta cortam mais (plano de 4,7 s) que os virais (5,8 s);
  - **AIR Media-Tech:** o MrBeast foi de 38 para 23 cortes num minuto amostrado (março de 2023 a março de 2024), e as views subiram [H, blog de fornecedor];
  - **Mario Joos** (ex-estrategista de retenção do MrBeast): o que importa é a velocidade com que a informação nova e progressiva chega, não a velocidade do corte;
  - nenhum estudo independente liga mais cortes por minuto a mais retenção.
- **Por que funciona:** a atenção paga por novidade, e o corte sem novidade gasta orientação (DE-08) sem entregar nada.
- **Aplicar:**
  - **CANAL_A:** a régua Zack (imagem nova a cada 1,0–1,3 s) só funciona porque **cada imagem é um fato**. Com ~180 palavras/min, há uma ideia a cada 1,5–2 s. Se o roteiro tem menos fatos, há menos cortes.
  - **NOV:** média de 5–6 s. O "mais ligeiro" de 18/11 tira a **pausa morta** (sobra de pose, respiro sem reação), não a informação. Um plano com fala que informa pode durar 6–8 s.
  - **LON:** explicação densa com troca a cada 2–4 s; espetáculo com holds de 15–40 s (AIR).
- **Erro comum:** "corte a cada 2 s" como lei; acelerar a voz sem cortar o trecho morto.
- **Fonte:** estudo 04 [N]; AIR; VidPros (Mario Joos) (F30) [H].

#### DE-45 · Pattern interrupt e zoom: um reflexo que se gasta
- **Princípio:** a "quebra de padrão" existe como fenômeno: é o reflexo de orientação (Lang). Mas o reflexo **se acostuma**: repetido a cada 2 s, vira fundo. Por isso a quebra vai **onde a curva cai**, ou seja, nos pontos de re-hook do manual (Short a cada 8–12 s, novela a cada 10–15 s, longo a cada 60–90 s), e na palavra-chave.
- **Por que funciona:** a novidade ativa a atenção; a novidade previsível, não.
- **Aplicar:**
  - **CANAL_A:**
    - punch-in na palavra tônica: 1,10–1,25× seco (cut-in) ou em 4–8 q com ease;
    - **teto de 1,4×** (regra de 01/11);
    - no máximo 1 a cada 5–8 s;
    - nunca zoom, whoosh e flash juntos (DE-37).
  - **NOV:** o `zoom` com `desde` da Edição v2 é **reenquadramento** (corrige o corpo inteiro), não efeito. A tensão vem de um push lento de 1,00 a 1,06–1,08 ao longo do plano de ameaça.
  - **LON:** a quebra é a troca de formato (gráfico, mapa, cartela, plano do personagem), uma a cada 60–90 s, e não um zoom a cada frase.
- **Erro comum:** zoom pulsando o tempo todo, ou quebra de padrão sem relação com o conteúdo.
- **Fonte:** LC4MP (F13) [E]; AIR (F30) [H]; memória Shorts v2 [N].

#### DE-46 · B-roll literal: ilustre o substantivo, não o relógio
- **Princípio:** a imagem nova chega **no substantivo** que a nomeia (no Livro v2, o meio do dissolve fica preso à palavra, entre −5 e +4 q). Ela mostra exatamente o que está sendo dito. "B-roll a cada X s" não é regra; regra é o conteúdo.
- **Por que funciona:** a imagem que bate com a palavra soma; a imagem genérica, "cinematográfica", divide a atenção. O MrBeast manda mostrar, não ilustrar de longe.
- **Aplicar:**
  - **LON:** mapeie cada substantivo e número do roteiro para uma imagem. A troca cai na palavra. Se a imagem explica, ela fica parada enquanto a explicação dura.
  - **CANAL_A:** os dados viram objetos do mundo (Livro v2 §1.5).
  - **NOV:** o insert do objeto entra no nome do objeto (DE-13).
- **Erro comum:** banco de imagens bonito que não mostra o que a voz diz.
- **Fonte:** Livro v2 [N]; documento MrBeast (F29) [P].

#### DE-47 · Longo: o 1º minuto paga a thumb, mostre em vez de anunciar, final abrupto
- **Princípio:** o documento interno do MrBeast (vazado em 2024, **autenticidade não confirmada**) diz:
  - "o primeiro minuto é o minuto mais importante" de cada vídeo, porque é onde mais gente sai, e ele entrega o que a thumb e o título prometeram;
  - nos minutos 1–3, mostrar em vez de anunciar e usar uma "progressão louca" (comprimir dias em minutos);
  - um **reengajamento aos ~3 min** (o espetáculo) e outro aos ~6 min (mais explicativo);
  - a segunda metade pode ser menos intensa, mas uma segunda metade fraca já matou vídeos;
  - **o final é abrupto** para proteger a retenção;
  - o editor sempre sabe em que minuto está.
- **Por que funciona:** quem passa da metade quase sempre termina, e o fim anunciado manda o público embora antes.
- **Aplicar:**
  - **LON:** o mapa de minutos vai num `MINUTOS.md` por vídeo:
    - 0:00–0:05, a imagem da thumb em movimento;
    - ~0:30, o primeiro "uau";
    - ~3:00, o espetáculo;
    - ~6:00, a grande explicação ou virada;
    - o fim ≤ 30 s depois do pagamento (manual §4), sem despedida.
    - Cada minuto tem uma linha: "o que de novo acontece aqui?".
  - **CANAL_A:** no Short, o equivalente é o primeiro segundo pagar o título e o soco ser o último quadro, sem tchau.
  - **NOV:** a P2 paga de novo a promessa no primeiro segundo (regra do episódio independente).
- **Erro comum:** "neste vídeo vamos ver…", ou uma despedida de 20 s.
- **Fonte:** Alexander Jarvis (texto do memo); Tubefilter (F29) [P].

#### DE-48 · O 1º quadro e o 1º segundo: composição e técnica
- **Princípio:** o manual já diz *o quê* (o 1º quadro conta a história sem som). Esta lição diz *como*:
  - nada de fade a partir do preto, nada de logo, nada de quadro escuro;
  - o quadro 0 é o quadro do gancho e, no TikTok, a capa ("capa só no 1º quadro", 18/11);
  - ele se lê em **tamanho de miniatura**: 1 rosto grande, 1 objeto ou conflito, contraste alto;
  - há movimento desde os quadros 1–3.

  O TikTok pede, nas diretrizes de anúncio, o gancho nos primeiros 6 s e a proposta nos primeiros 3 s. A métrica para medir é o **"Visualizado × Deslizou"** do Shorts no YouTube Studio.
- **Por que funciona:** a decisão de ficar acontece antes do som e antes da primeira palavra completa.
- **Aplicar:**
  - **CANAL_A:** no quadro 0, a câmera já se move (2–4%/q), com o herói e o objeto absurdo juntos no quadro e um SFX no quadro 0.
  - **NOV:** o quadro 0 é um `ABERTO` ou `FUNDO` com o conflito visível (a vilã com o bolo × a vítima), e a fala começa em 0,0 s. **Teste automático:** a luma média do 1º quadro do MP4 final passa de um limiar, e não há quadro preto.
  - **LON:** os 5 primeiros segundos são a thumb ganhando movimento.
- **Erro comum:** fade-in, personagem de costas, plano geral, título escrito sobre fundo parado.
- **Fonte:** TikTok, diretrizes de criativo (F31) [P]; YouTube Help (F33) [P]; manual e estudo 04 [N].

#### DE-49 · Loop: o último quadro e o último som emendam no primeiro
- **Princípio:** desde 31/03/2025, o YouTube conta como view do Shorts cada início **e** cada repetição. As "views engajadas" continuam valendo para monetização. Um vídeo que emenda sem costura ganha repetição, e qualquer cartão final quebra o loop.
- **Por que funciona:** sem ponto de saída, a pessoa vê de novo antes de decidir. Um cartão de 1 s já é a saída.
- **Aplicar:**
  - **CANAL_A:**
    - o último quadro tem a mesma composição do primeiro (herói na mesma posição, ±3%);
    - a última frase pede a primeira ("…e é por isso que você nunca deve" → "Se você encostar a mão…");
    - a música é cortada para que o último compasso emende no primeiro;
    - nada de silêncio no fim.
  - **NOV:** o cliff corta 1 s antes da resposta, então o loop não é a meta. Mesmo assim, o cartão "continua" fica com no máximo 0,5 s ou não entra (a CTA vira pergunta de lado, manual §6).
  - **LON:** não se aplica. A tela final do YouTube entra só depois do soco.
- **Erro comum:** uma tela de 2–3 s com "segue para a parte 2".
- **Fonte:** TechCrunch, mudança de contagem (F33); Vimeo sobre loops (F34) [P/H].

#### DE-50 · Legenda: protege quem vê sem som, não decide o viral
- **Princípio:** numa pesquisa da Verizon Media e da Publicis (2019, 5.616 adultos dos EUA), 69% disseram ver vídeo sem som em lugar público, e 80% disseram que **é mais provável** ver até o fim quando há legenda. É autodeclaração, não retenção medida. No estudo 04, a legenda queimada é **ruído** (50% dos virais e 40% dos flops usam).
- **Por que funciona:** a legenda dá acesso a quem está sem som; não cria interesse sozinha.
- **Aplicar:**
  - **CANAL_A:** **obrigatória**, porque o conteúdo é a narração:
    - 1–2 palavras por vez, com a palavra falada acesa (`ese.py` v2);
    - em y ≈ 60–68%, fora da zona da interface;
    - fonte grossa com contorno;
    - a palavra censurada nunca escrita.
  - **NOV:** opcional. Se usar, é uma palavra por vez, branca e grossa, no centro (molde do estudo 04), sem cobrir boca nem rosto. Legenda miúda (o caso do flop N10) é pior que nenhuma.
  - **LON:** a legenda automática do YouTube basta. Na tela, só os números-chave.
- **Erro comum:** legenda pequena, legenda atrás dos botões, legenda que esconde a boca de quem fala.
- **Fonte:** 3Play Media e NextTV sobre o estudo Verizon (F32) [E, autodeclaração]; estudo 04 [N].

### Bloco G · Direção para vídeo de IA

#### DE-51 · Uma fórmula de prompt por modelo
- **Princípio:** cada modelo tem a ordem que entende melhor. Em comum: **um sujeito, uma ação principal, um movimento de câmera, a luz com fonte, o som rotulado**.

| Modelo | Fórmula oficial | Particularidades úteis |
|---|---|---|
| **Veo 3.1** (Google) | [Cinematografia] + [Sujeito] + [Ação] + [Contexto] + [Estilo e ambiência] | fala entre aspas; `SFX:` e `Ambient noise:` rotulados; *timestamp prompting* `[00:00-00:02]` para várias batidas num clipe; primeiro e último quadro; "Ingredients" para consistência |
| **Gemini Omni** (Flow) | menos prescritivo: diga a intenção e o modelo completa | enquadramento + movimento ("gently or suddenly"); fonte e qualidade da luz com nome; `one continuous shot`/`oner`; `push in`, `punch in`, `dolly zoom`; aceita **storyboard** de batidas; edição por conversa preservando o resto |
| **Kling** | Sujeito + Movimento do sujeito + Cena (+ câmera, luz, atmosfera) | movimento simples, "que caiba em 5 s"; um movimento principal; fraco em contagem ("10 filhotes"); cenas em camadas e microexpressão de 1–2 detalhes |
| **Seedance 2.x** (via Higgsfield) | sujeito e ação → cena → estilo → câmera → áudio | "uma mudança de estado principal por etapa"; emoção com 2–4 sinais; `@Image 1 defines…` por papel; os tempos no prompt são orçamento, não ponto de corte |

- **Molde nosso para o Omni** (encaixa no campo de ação do gerador v3; texto em inglês):
  ```
  [PLANO] Medium close-up, head and shoulders, 3/4 front, eye level, slow push-in.
  [QUEM/ONDE] The pear-head woman (identical to the reference) on the LEFT of frame, facing screen-right, in the farmhouse kitchen, warm lamp from the left.
  [ATUAÇÃO] 0–0.8 s she listens, breathing; then she narrows her eyes and leans in; on the word "herança" she taps the table once; holds a cold half-smile for one second.
  [FALA] She says in Brazilian Portuguese, fast and low: "…".
  [OUVINTE] He stays off-screen right; no one else speaks.
  [SOM] Ambient noise: quiet kitchen, a clock ticking.
  ```
- **Erro comum:** colar o mesmo molde do Veo no Omni e no Kling sem ajustar, ou escrever um parágrafo de estilo sem ação.
- **Fonte:** Google Cloud, guia do Veo 3.1; DeepMind, guias do Veo e do Omni; Kling; Higgsfield/Seedance [P] — F35, F36, F37, F38.

#### DE-52 · Uma câmera por clipe, com começo, fim e velocidade
- **Princípio:** os guias concordam:
  - **um movimento principal** por clipe (VEED, Kling); movimentos opostos desestabilizam;
  - o Seedance pede que se diga **quem a câmera segue, onde o movimento começa e onde termina**;
  - nos termos incomuns, diga o alvo, a mudança visível, a relação entre frente e fundo e a velocidade.
- **Por que funciona:** o modelo segue uma trajetória por vez. "Cinematic camera" é vago, e cada geração inventa uma câmera diferente.
- **Intenção → câmera** (mesma lógica do Livro v2 §1.2, em palavras de prompt):

| Intenção | Prompt |
|---|---|
| chegar na emoção ou no objeto | `slow push-in from medium to close-up, ending on her eyes` |
| revelar o tamanho do problema | `slow pull-back revealing the whole flooded street` / `crane up from the egg to the whole henhouse` |
| seguir quem anda | `tracking shot at shoulder height following him from left to right` |
| tensão parada | `almost still camera with a very slow drift to the right` (no lugar de `locked off`, que congelou o corpo no nosso teste) |
| caos ou briga | `slightly handheld, small shakes` [H: no Omni, pode quebrar a consistência; testar 1 clipe] |

- **Aplicar:**
  - **NOV:** cada `PLANO` do gerador tem **uma** câmera padrão (a v3 já faz isso: push no close, dolly no médio, deriva no aberto). A ameaça troca para push-in e a revelação, para pull-back.
  - **CANAL_A:** a câmera é código; vale a mesma disciplina, com uma intenção por plano.
  - **LON:** idem.
- **Erro comum:** `dramatic dynamic camera movement`, ou push-in junto com órbita no mesmo clipe.
- **Fonte:** VEED (F39); Kling (F37); Higgsfield/Seedance (F38) [P/H]; REGRAS-FLOW §9 [N].

#### DE-53 · Fala, SFX e ambiente rotulados, e todo clipe transcrito
- **Princípio:** no Veo, a fala vai entre aspas com quem diz, o SFX vai rotulado (`SFX:`) e o ambiente também (`Ambient noise:`). O Seedance pede o idioma, o sotaque e a entrega antes da fala. Nos nossos testes, o Omni **inventa fala** quando não se diz nada, e repete grito (REGRAS-FLOW, itens 5 e 6).
- **Por que funciona:** o rótulo separa o que é fala, o que é efeito e o que é fundo. Sem ele, o modelo mistura.
- **Aplicar:**
  - **NOV:**
    - `She says in Brazilian Portuguese, fast and angry, almost a whisper: "…"`;
    - no grupo, **quem** fala e quem fica de boca fechada;
    - no clipe mudo, `no dialogue, no voice-over, no narration`;
    - **transcrever todo clipe antes de editar** (regra que já existe);
    - pedir o ambiente da cena (`Ambient noise: hens clucking softly far away`) ajuda a cama, mas a edição troca pela cama única (DE-43).
  - **CANAL_A e LON:** a narração é do ElevenLabs e não vem do vídeo. Peça os vídeos de banco (Seedance) sem áudio (`generate_audio: false`, como já fazemos).
- **Erro comum:** fala sem dono no grupo, ou confiar no relatório do operador sem ouvir.
- **Fonte:** Google Cloud (Veo 3.1) (F35); Higgsfield/Seedance (F38) [P]; REGRAS-FLOW [N].

#### DE-54 · Consistência: o mesmo nome sempre, e a referência amarrada a um papel
- **Princípio:** o Kling ensina a nomear o personagem uma vez e **repetir o mesmo nome** em todo o prompt ("the red sedan", nunca "the car" depois). O Seedance ensina a amarrar cada referência a **um** papel (`@Image 1 defines the pear-head woman`) e a evitar "as imagens 1 a 4 definem quatro personagens"; material demais pode reduzir a consistência. O Omni mantém o personagem com referência (Nano Banana) e preserva o vídeo nas emendas por conversa.
- **Por que funciona:** sinônimos viram pessoas diferentes para o modelo.
- **Aplicar:**
  - **NOV:**
    - cada personagem tem **um** nome em inglês fixo na bíblia (`the pear-head woman`, `the old coconut man`), usado em toda frase;
    - uma referência por personagem;
    - quando trocar de personagem, abrir sessão nova com a imagem do EP anterior e `IDÊNTICA à` (memória Flow, consistência por sessão).
  - **CANAL_A:** não se aplica ao 3D (o personagem é o mesmo modelo). Vale para os fundos gerados por imagem.
  - **LON:** a thumb por IA usa o personagem do vídeo como referência (memória Thumb do longo).
- **Erro comum:** "the pear", "the woman", "she", "the fruit lady" em quatro frases do mesmo prompt.
- **Fonte:** Kling (F37); Higgsfield/Seedance (F38); guia do Omni (F36) [P].

#### DE-55 · Diga o que quer ver antes do que não quer
- **Princípio:** o guia do Veo manda descrever o que se quer em vez de listar exclusões ("uma paisagem deserta sem prédios nem estradas" funciona melhor que "sem estruturas humanas"). O Kling, segundo fontes secundárias, prefere positivos com poucos negativos.
- **Por que funciona:** o negativo ainda põe a palavra na cabeça do modelo, e o positivo dá o alvo.
- **Aplicar:**
  - **NOV:** a lista negativa da v3 (frozen character, stiff puppet…) continua. Cada negativo ganha **o seu positivo** no campo de ação: `her whole body stays alive: breathing, small weight shifts, a blink every two or three seconds`. No figurante: em vez de só "no extra characters", `exactly three characters: A, B and C, and an empty yard behind them`.
  - **CANAL_A:** nos fundos gerados (Seedream), descreva o cenário vazio (`an empty street at dawn`) em vez de "no people".
  - **LON:** idem para as imagens da thumb.
- **Erro comum:** um prompt com 15 "no X" e duas linhas do que deve acontecer.
- **Fonte:** Google Cloud, guia do Veo 3.1 (F35); Kling, via fontes secundárias (F37) [P/H].

#### DE-56 · O tempo no prompt é orçamento, e o corte é na edição
- **Princípio:** o guia do Seedance avisa que os tempos no prompt **distribuem** o tempo entre eventos e não são pontos de corte exatos. Pedir frequência ("pisca 5 vezes em 2 s") não funciona, e janela lotada gera corte extra ou evento perdido. No Omni, corte dentro do clipe troca o cenário (REGRAS-FLOW, item 1). O Veo aceita vários planos num clipe, mas isso custa consistência.
- **Por que funciona:** o modelo não tem relógio de quadros, e a precisão está no `montar.py`.
- **Aplicar:**
  - **NOV:**
    - **um plano por clipe**;
    - o tempo no prompt só posiciona a batida dentro do plano (`0–0.8 s listens; 0.8–3 s says the line; then holds the expression`), o que a v3 já faz;
    - na edição, corte pela energia do áudio;
    - duração pela fala: 4 s até 9 palavras, 6 s até 14 (REGRAS-FLOW, item 8).
  - **CANAL_A:** o tempo é exato porque é código. Use o `words.json` refinado pela energia (DE-39).
  - **LON:** a mesma regra da NOV quando usar IA de vídeo no longo.
- **Erro comum:** esperar que a fala caia no segundo pedido, ou pedir "cut to" dentro do clipe.
- **Fonte:** Higgsfield/Seedance (F38); Google Cloud, Veo (F35) [P]; REGRAS-FLOW [N].

---

## 3. Gramática de decupagem para a novelinha de IA

Uso: cada fala ou batida do roteiro recebe uma linha desta tabela. As durações são **na edição**: o clipe gerado pode ser maior, e a sobra vira reação ou sai. Os planos são os do gerador (`_flow_prompts.py`).

| Batida | Plano principal | Ângulo e câmera | Duração na edição | Apoio (planos vizinhos) | Erro a evitar |
|---|---|---|---|---|---|
| **Gancho (quadro 0)** | `ABERTO` (cintura para cima) ou `FUNDO` com o conflito visível | altura dos olhos ou levemente baixo no agressor; push-in lento | 2,0–4,0 s | reação da vítima logo depois (1,2–2 s) | geral, costas, cumprimento, fade |
| **Situar o lugar** | `GRUPO` | deriva lateral lenta | 2–3 s, depois do gancho (6–12 s) | — | fala importante no geral (rosto pequeno) |
| **Fala de ameaça** | `CLOSE` do vilão, ¾ frontal | contra-plongée leve (câmera no peito); push-in 1,00→1,06 | 2,5–4,0 s | `REACAO` da vítima 1,2–2,0 s; volta ao vilão na última palavra | vilão olhando para a câmera; música alta por cima |
| **Revelação** | `INSERT` da prova (1,0–1,5 s) + `CLOSE+` de quem descobre | insert estático ou push curto; close com push rápido 1,00→1,10 | insert 1,0–1,5 s; reação 1,5–2,5 s | corte para o receptor 0,2 s antes da palavra-chave | revelar só pela fala; não mostrar o objeto |
| **Reação** | `REACAO` (close mudo) | altura dos olhos; push quase imperceptível | 1,2–2,0 s (até 2,5 na grande) | sempre depois do estímulo (Kuleshov) | reação inteira num quadro; olhar para o lado errado |
| **Piada** | `ABERTO` (o corpo conta) | parado ou deriva mínima | fala 2–3 s + hold mudo 0,8–1,5 s | deadpan de quem ouviu | música por cima do soco; cortar sem respiro |
| **Chegada** | som fora de quadro → `INSERT` do pé ou da porta → `ABERTO` em contra-plongée | J-cut de 1–2 s; contra-plongée | insert 0,8–1,2 s; pessoa 2–3 s | `GRUPO` ou `REACAO` dos presentes 1,5 s | entrar pela porta e cumprimentar (abertura neutra) |
| **Briga** | `OMBRO` alternados (plano e contraplano) | eixo de 180° fixo; câmera levemente mais baixa em quem ataca | 2,5 → 2,0 → 1,5 → 1,2 s (métrica) | contato (empurrão) em `ABERTO` 0,8–1,2 s; reação 2 s | inverter o lado dos personagens; 3 vozes juntas |
| **Ironia dramática / segredo** | `FUNDO` (vítima alheia na frente, vilã agindo atrás) ou colisão `CLOSE` + `INSERT` | altura dos olhos; foco na frente, ação nítida atrás | 3–5 s (FUNDO) ou 2 s + 1,2 s (colisão) | lembrete do perigo a cada 8–12 s | a vítima "olhar para trás" e estragar o segredo |
| **Virada (~55%)** | `CLOSE+` de quem ganha o status | **inverte os ângulos**: quem era filmado de cima passa a ser de baixo; a luz muda | 2–3 s | silêncio de 0,5–1 s antes; reação do outro 1,5 s | virada só no texto, com tudo igual na imagem |
| **Perda / choro** | `CLOSE` com espaço vazio de um lado | plongée leve; câmera parada ou pull-back lento | 3–5 s | um `INSERT` do objeto perdido | choro com som de meme; SFX |
| **Contato (beijo, abraço, puxão)** | `ABERTO` da cintura para cima, com o contato desenhado na imagem | parado ou deriva | 2–4 s | reação de quem viu 1,2 s | contato em plano geral (some) |
| **Troca de lugar ou de tempo** | `INSERT` do lugar (opcional, 1 por episódio) | estático | 1,0–1,5 s | fusão de 0,3 s + J-cut do ambiente 0,5–0,8 s | cartão "meses depois" parado (buraco de sentido) |
| **Cliff (último segundo)** | `CLOSE+` de quem vai responder ou do vilão | push-in rápido 1,00→1,15 em ~1 s | 1,5–2,5 s; corta **1 s antes** da resposta | o silêncio ou um sting | responder; cartão "continua" longo |

**Prompts de câmera e atuação por batida** (em inglês, para colar no campo de ação; ajuste nomes e lados):

- **Ameaça:**
  ```
  Low-angle medium close-up, camera at chest height, slow push-in. The plum-head woman on the RIGHT, facing screen-left. She leans in slowly, chin down, eyes locked just off-camera left; on the last word she lifts one eyebrow and stays still. She says in Brazilian Portuguese, low and certain: "…".
  ```
- **Revelação (receptor):**
  ```
  Close-up, the face fills the frame, quick push-in. For half a second she is still; then her eyes widen and her breath stops; her lips part but no sound comes out; she holds the shocked look. Mouth closed after that, no words.
  ```
- **Piada (deadpan):**
  ```
  Medium shot from the waist up, almost still camera. After the line he freezes with a wide-eyed blank stare and blinks once, slowly.
  ```
- **Chegada:**
  ```
  Low-angle medium shot. The tall coconut man steps into frame from the left and stops in the doorway, backlit, shoulders square; everyone else turns their heads toward him at once.
  ```
- **Briga (contraplano):**
  ```
  Over-the-shoulder shot, back of the pear-head woman's head in the left foreground, the apple-head man's face fills two thirds of the frame, reverse angle of the same argument, same kitchen, same light. He points at her and shouts fast: "…".
  ```
- **Ironia (FUNDO):**
  ```
  Medium shot. In front, the kiwi-head girl smiles at the camera, unaware. Two steps behind her, in focus, her aunt quietly swaps the envelope and hides the real one behind her back.
  ```
- **Cliff:**
  ```
  Close-up, fast push-in. The old lemon-head man opens his mouth as if to answer, eyes wide, and the clip ends before he speaks.
  ```
  O vídeo pode gerar a fala; na edição, **corte antes dela**.

---

## 4. Mapa de som

**Camadas em todo momento:** voz, ambiente (cama do lugar), música, SFX. Teto: 1 voz + 1 música + 2 SFX + ambiente (DE-37).

| Batida | Voz | Ambiente | Música | SFX | Silêncio | Bipe |
|---|---|---|---|---|---|---|
| **Quadro 0 / gancho** | fala em 0,0 s | cama do lugar desde o quadro 0 | faixa A entra no quadro 0 a ~−18 dB sob a voz (CANAL_A: em 0,5 s) | 1 impacto no quadro 0 (CANAL_A); NOV, só se houver objeto | — | — |
| **Situar** | fala curta ou nenhuma | sobe +3 dB no plano mudo | +6 dB se o plano for mudo | — | — | — |
| **Ameaça** | voz seca, próxima | cama baixa (−40 dB) | abaixa (ducking) | assinatura do vilão (salto, anel) antes da fala | 0,2–0,3 s antes da última palavra (opcional) | — |
| **Revelação** | fala seca | só a cama | **some 0,5 s antes** | insert do objeto: 1 SFX orgânico no contato | 0,5 s antes + 1 s de reação muda | evitar a palavra proibida aqui |
| **Reação** | L-cut da fala anterior | contínua | segue | nenhum | — | — |
| **Piada** | fala | contínua | abaixa ou sai 0,4–0,8 s | 1 som de corpo (tropeço), se houver | hold de 0,8–1,5 s | palavrão com bipe no **fim** da frase, + hold de 0,3–0,6 s |
| **Chegada** | — | o som da chegada **1–2 s antes da imagem** (J) | abaixa | assinatura do personagem | — | — |
| **Briga** | sobreposição de 0,2–0,4 s | contínua | faixa A mais densa ou B (se já passou da virada) | contato: 1 SFX no quadro do contato (até +2 q) | — | — |
| **Ironia / segredo** | fala doce do vilão | contínua | tensão baixa | o som da ação escondida bem baixo (papel, vidro) | — | — |
| **Virada** | a fala da virada sai seca | só a cama | **faixa A corta → 0,5 s de silêncio → faixa B no tempo forte** | 1 impacto grave opcional (CANAL_A: sub-drop) | 0,5–1,0 s | — |
| **Perda / choro** | fala baixa ou nenhuma | cama mais vazia | faixa B baixa, sem percussão | nenhum | pode ter 1–1,5 s se a imagem contar | evitar a palavra; usar "partiu", "não voltou" |
| **Troca de lugar** | a fala da nova cena pode entrar já em curso | **cama nova 0,5–0,8 s antes da imagem** | segue (não troca aqui) | nenhum whoosh | — | — |
| **Cliff** | a pergunta ou ameaça final | contínua | **corta seca** no último quadro ou sting de 1 nota | — | o vídeo pode acabar no silêncio | — |
| **Soco final (CANAL_A)** | frase do soco + "Me segue" colado | contínua | corta no soco | impacto + sub-drop na sílaba tônica | 6–15 q antes do soco | palavrão com bipe no fim da frase |

**Linha do tempo de som por frente:**

- **NOV (75 s, Escada da Injustiça do manual §5):**

| Tempo | O que toca |
|---|---|
| 0,0 s | ataque falado, faixa A a −18 dB, cama do lugar |
| ≤ 12 s | ironia (som da ação escondida, bem baixo) |
| ~25 s | loop reaberto ("Mas…"): sem SFX; a música pode ganhar uma camada |
| ~41 s (55%) | **virada**: faixa A para, 0,5 s de silêncio, fala seca, faixa B |
| fundo do poço | faixa B baixa, zero SFX |
| mini-troco | 1 SFX de contato |
| últimos 1–2 s | cliff, a música corta seca e o vídeo acaba |

  Total de SFX no episódio: 3–8.

- **CANAL_A (~40 s):**

| Tempo | O que toca |
|---|---|
| q0 | impacto + voz; música a partir de 0,5 s, 20–24 dB abaixo da voz |
| a cada 8–12 s | re-hook com riser curto (0,5–1 s) terminando na palavra |
| ~55% | 6–15 q de silêncio, depois impacto + sub-drop |
| soco | a música corta, bipe do palavrão (se houver) no fim da frase, hold de 0,3–0,6 s, "Me segue" colado |
| fim | o último compasso emenda no primeiro (loop) |

  SFX: ~1 a cada 1,5–2 s, nunca 3 juntos.

- **LON (10 min):**

| Tempo | O que toca |
|---|---|
| abertura | som do lugar 1–2 s antes da imagem |
| primeiro minuto | faixa de tensão |
| a cada cartela de tempo (60–90 s) | sting + cama nova em J |
| ~3 min e ~6 min | 0,5–1 s de vácuo e troca de faixa |
| clímax | tema do herói (3 notas) |
| fim | a música resolve ou corta seca ≤ 30 s depois do pagamento |

---

## 5. Checklist de 20 itens antes de postar

**Imagem e montagem**
1. **Quadro 0:** sem fade, sem preto, sem logo; tirando o som, ele conta quem sofre e por quê; legível em miniatura? (DE-48)
2. **Primeiro segundo:** existe movimento nos quadros 1–3, e a fala ou o impacto cai em 0,0 s? (DE-48)
3. **Abertura:** a cena começa no meio da ação (nada de cumprimento, entrada ou geral neutro)? (DE-20)
4. **Novidade por corte:** todo corte traz um fato, uma reação ou uma pergunta nova? Algum plano sem nada novo foi encurtado ou tirado? (DE-44)
5. **Ondas:** a lista de durações varia em ondas? Não há 4 planos seguidos com a mesma duração (±0,3 s)? (DE-07)
6. **Duração por leitura:** close entre 0,8 e 2,5 s, geral só para situar, nenhuma fala importante em plano geral? (DE-10)
7. **Pausa morta:** zero sobra de pose parada no fim dos clipes; o corte cai 0,25–0,5 s depois que a expressão assenta? (DE-02)
8. **Reação:** cada revelação corta para quem recebe? Há pelo menos 6 reações (NOV) ou o rosto do herói em cada degrau (CANAL_A)? (DE-28)
9. **Eixo e olhar:** cada personagem fica do mesmo lado e olha para o lado certo? Ninguém olha para a câmera sem intenção? (DE-15, DE-16)
10. **Escada de planos:** o close mais fechado ficou guardado para a virada e o cliff (no máximo 2–3 CLOSE+)? (DE-12)
11. **Objeto-chave:** apareceu grande (insert de 1,0–1,5 s) na palavra que o nomeia? (DE-13)
12. **Atuação:** nenhum personagem congelado; toda troca de expressão tem gatilho; o "parado%" de cada clipe é ≤ 15 (régua v3)? (DE-26)

**Som**

13. **Cama contínua:** um ambiente só por lugar, sem picote nos cortes, trocando em J na mudança de cena? (DE-43, DE-18)
14. **Camadas:** em nenhum instante há mais de 1 voz + 1 música + 2 SFX? Nada de whoosh em troca de plano (NOV)? (DE-37)
15. **SFX na hora:** cada SFX cai na sílaba tônica ou no quadro do contato (até +2 q), conferido pela energia e não pelo whisper? (DE-39)
16. **Silêncio e música:** há silêncio de 0,5–1 s antes da revelação ou do soco? A música troca só na virada (no máximo 2–3 faixas)? (DE-38, DE-40)
17. **Volume:** as falas estão normalizadas entre clipes; a música fica sob a voz sem bombear; o master está perto de −14 LUFS com pico ≤ −1 dBTP? (DE-41)
18. **Censura:** toda palavra da família *morrer* tem bipe sem vazar sílaba, e nenhuma aparece escrita (no máximo `M*RTE`)? O bipe não caiu em cena triste? (DE-42)

**Plataforma**

19. **Legenda e interface:** a legenda (se houver) é grossa, fica em y ≈ 60–68% e não cobre boca nem botões? O rosto está fora da zona da interface? (DE-50, DE-31)
20. **Final:** termina em cliff 1 s antes da resposta (NOV), em loop que emenda no quadro 0 (CANAL_A) ou em soco abrupto (LON), sem cartão longo, com a pergunta de lado colada ao soco? (DE-49, DE-47)

---

## 6. Fontes

**Montagem e direção**
- **F1 · Murch, regra dos seis:**
  - https://www.studiobinder.com/blog/walter-murch-rule-of-six/
  - https://nofilmschool.com/2016/11/6-rules-good-cutting-according-oscar-winning-editor-walter-murch
- **F2 · Trilha do olhar no conteúdo rápido:**
  - https://nofilmschool.com/2018/08/editing-eye-trace-mind-rule-six-incorrect
- **F3 · Murch e Huston, o corte no piscar:**
  - https://www.webofstories.com/play/56382
  - https://www.nofilmschool.com/2016/05/not-sure-where-cut-editor-walter-murch-says-answer-may-be-eyes
  - https://www.theparisreview.org/blog/?p=25943
- **F4 · Edição brasileira, *Num piscar de olhos* (Zahar, 2004):**
  - https://www.companhiadasletras.com.br/livro/9788571107823/num-piscar-de-olhos
- **F5 · Murch, "Dense Clarity / Clear Density" e a lei dos dois e meio:**
  - https://designingsound.org/2009/10/15/walter-murch-special-womb-tone-and-dense-clarityclear-density/
- **F6 · Efeito Kuleshov e réplicas:**
  - https://en.wikipedia.org/wiki/Kuleshov_effect
  - https://pubmed.ncbi.nlm.nih.gov/27056181/ (Barratt et al. 2016)
  - https://www.frontiersin.org/articles/10.3389/fpsyg.2017.01684/full (Calbi et al. 2017)
- **F7 · Hitchcock demonstra o Kuleshov (1964):**
  - https://www.openculture.com/2012/05/alfred_hitchcock_on_the_essential_filmmakers_tool_the_great_kuleshov_effect.html
- **F8 · Eisenstein, métodos de montagem:**
  - https://www.videomaker.com/how-to/directing/film-history/sergei-eisenstein-the-man-the-method-the-montage/
  - https://www.studiobinder.com/blog/soviet-montage-theory/
- **F9 · Cutting, DeLong e Nothelfer (2010), duração dos planos e 1/f:**
  - https://news.cornell.edu/node/271563
  - https://www.psychologicalscience.org/journals/psychological-science/0956797610361679/
- **F10 · Cutting et al. (2018), 295 filmes:**
  - https://rd.springer.com/content/pdf/10.1186/s41235-018-0091-x.pdf
- **F11 · Cutting e Armstrong (2016), tamanho do rosto, poluição e duração:**
  - https://pmc.ncbi.nlm.nih.gov/articles/PMC4819543/
  - https://news.cornell.edu/node/285439
- **F12 · Smith e Henderson (2008), cegueira de corte:**
  - https://doi.org/10.16910/jemr.2.2.6
  - Smith e Martin-Portugues Santacreu (2017, *Media Psychology*), citado nos resumos de Smith em https://ualresearchonline.arts.ac.uk/id/eprint/21187/2/6679.pdf
- **F13 · Lang, LC4MP, reflexo de orientação e sobrecarga:**
  - https://en.wikipedia.org/wiki/LC4MP
  - https://www.uky.edu/~ngrant/CJT780/readings/Day%2010/Niederdeppe2005.pdf
- **F14 · Regra de Hitchcock (tamanho = importância):**
  - https://nofilmschool.com/directing-lessons-from-alfred-hitchcock
  - https://www.reverseshot.org/archive/entry/2909/notorious
- **F15 · A bomba debaixo da mesa:**
  - https://scalar.usc.edu/works/hitchcocktruffaut/suspensesurprise
  - https://www.futilitycloset.com/2023/12/20/hitchcocks-bomb-theory/
- **F16 · Mascelli e o uso do close:**
  - https://www.animatedspirit.com/category/filmbookanalysis/page/6/
  - https://www.adobe.com/creativecloud/video/production/cinematography/camera-shots-and-angles/close-up-shot.html
- **F17 · Regra dos 180° e direção de tela:**
  - https://www.studiobinder.com/blog/what-is-the-180-degree-rule/
  - https://www.studiobinder.com/blog/what-is-screen-direction-in-film/
  - https://en.wikipedia.org/wiki/Reverse_angle
- **F18 · Linha de olhar:**
  - https://www.studiobinder.com/blog/what-is-an-eyeline-match/
  - https://nofilmschool.com/actor-gaze-180-degree-rule
- **F19 · J-cut e L-cut:**
  - https://www.studiobinder.com/blog/what-is-a-j-cut/
  - https://www.studiobinder.com/blog/what-is-an-l-cut
  - https://www.studiobinder.com/blog/how-to-edit-a-dialogue-scene/
  - https://www.premiumbeat.com/blog/what-is-j-cut-and-l-cut-in-video-editing/
- **F20 · Plano de reação:**
  - https://www.studiobinder.com/blog/what-is-a-reaction-shot/
  - https://larryjordan.com/store/199-the-power-of-reaction-shots/
  - https://www.videomaker.com/article/c03/17656-how-to-edit-dialog/

**Atuação**
- **F21 · Os 12 princípios da animação (Thomas e Johnston, 1981):**
  - https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation
  - https://www.studiobinder.com/blog/what-are-the-12-principles-of-animation/
- **F22 · Ed Hooks, *Acting for Animators*:**
  - https://adweaver.blogspot.com/2012/12/7-acting-principle-ed-hooks.html (resumo dos 7 princípios)
  - https://www.routledge.com/Acting-for-Animators/Hooks/p/book/9781003289753

**Som**
- **F23 · Randy Thom, "Designing a Movie for Sound":**
  - https://filmsound.org/articles/designing_for_sound.htm
- **F24 · Ben Burtt, som orgânico:**
  - https://www.starwars.com/news/empire-at-40-ben-burtt-interview
  - https://csmonitor.com/The-Culture/Movies/2008/0829/p13s01-almo.html
- **F25 · Sincronia de som e imagem:**
  - https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf
  - https://en.wikipedia.org/wiki/Audio-to-video_synchronization
- **F26 · Ducking e níveis:**
  - https://www.descript.com/blog/article/how-to-set-the-perfect-audio-levels-for-video
  - https://www.overseeros.com/blog/background-music-volume-under-voiceover
  - https://helpx.adobe.com/ro/premiere-pro/how-to/automatic-audio-ducking.html

**Luz e cor**
- **F27 · Luz e emoção:**
  - https://www.studiobinder.com/blog/what-is-low-key-lighting
  - https://www.studiobinder.com/blog/what-is-high-key-lighting/
  - https://nofilmschool.com/2017/06/guide-how-use-light-communicate-emotion-film
- **F28 · Cor por personagem (*Divertida Mente*):**
  - https://www.creativebloq.com/design/graphic-design/inside-out-infographic-shows-the-power-of-colour
  - https://graphics.pixar.com/library/InsideOut2Shade/paper.pdf

**Retenção e plataformas**
- **F29 · Documento de produção do MrBeast (2024, autenticidade não confirmada):**
  - https://www.alexanderjarvis.com/memo-how-to-succeed-in-mrbeast-production/
  - https://www.tubefilter.com/2024/09/17/mrbeast-internal-production-guide-leaked-key-points/
- **F30 · Edição de retenção (fornecedores):**
  - https://air.io/en/youtube-glossary/what-is-retention-editing
  - https://vidpros.com/retention-editing-what-you-can-learn-from-mario-joos/
- **F31 · TikTok, diretrizes de criativo:**
  - https://ads.tiktok.com/help/article/creative-best-practices
  - https://ads.tiktok.com/business/library/Creative_Codes_ENG.pdf
- **F32 · Estudo Verizon Media e Publicis (2019) sobre som e legenda:**
  - https://www.3playmedia.com/blog/verizon-media-and-publicis-media-find-viewers-want-captions/
  - https://www.nexttv.com/news/mobile-videos-often-watched-without-audio-study-finds
- **F33 · YouTube Shorts ("Visualizado × Deslizou" e a contagem de views desde 31/03/2025):**
  - https://support.google.com/youtube/answer/12220281
  - https://techcrunch.com/2025/03/26/youtube-is-changing-how-youtube-shorts-views-are-counted
- **F34 · Loop:**
  - https://vimeo.com/blog/post/does-looping-video-increase-views

**Direção de vídeo de IA**
- **F35 · Google Veo:**
  - https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1
  - https://deepmind.google/models/veo/prompt-guide/
  - https://docs.cloud.google.com/vertex-ai/generative-ai/docs/video/video-gen-prompt-guide
- **F36 · Gemini Omni (Flow):**
  - https://deepmind.google/models/gemini-omni/prompt-guide/
  - https://ai.google.dev/gemini-api/docs/omni
- **F37 · Kling:**
  - https://kling.ai/quickstart/text-to-video-prompt-guide
  - https://kling.ai/blog/ai-video-prompts-advanced-techniques-realistic
  - https://kling.ai/blog/kling-ai-prompt-guide
- **F38 · Seedance:**
  - https://higgsfield.ai/enterprise-help-center/platform/seedance-prompt-guides
  - https://docs.byteplus.com/docs/ModelArk/1587797 (guia oficial do 1.0 Pro; só a introdução foi lida)
- **F39 · Comunidade (um movimento de câmera por clipe; excesso de microexpressão):**
  - https://www.veed.io/learn/veo-3-1-prompts
  - https://artlist.io/blog/artlist-video-veo-3-prompts/

**Internos (não repetidos aqui, só aprofundados)**
- `MANUAL-VIRAL.md`
- `YOUTUBE/CANAL_B/REGRAS-FLOW.md` (§9, Animação v3)
- `YOUTUBE/CANAL_B/APRENDIZADOS-MODELO-FRUTAS.md` (Edição v2)
- `referencias/viral-2026-11-19/04-engenharia-reversa/ESTUDO.md`
- `referencias/ricks-clips/LIVRO-DE-REGRAS-v2.md`

**Lacunas desta pesquisa** (o limite de buscas acabou):
- a diretriz oficial de zona segura do TikTok (DE-31, números [H]);
- um estudo sobre o efeito do ângulo de câmera (DE-17, tratado como convenção);
- a entrevista completa de Burtt sobre o WALL-E;
- uma fala de Rydstrom sobre o silêncio;
- o texto original de Lang (1999), de onde vem o teto de ~10 trocas em 30 s;
- a sintaxe oficial de multi-shot do Seedance na BytePlus.

Pedir uma rodada curta de checagem antes de transformar esses números em regra fixa do gerador.
