---
name: encontrar-o-que-funciona-canal
description: Método do dono para descobrir o que funciona num canal quando ninguém sabe ainda - varrer formatos em alta, comparar hit e fraco da MESMA conta quadro a quadro, testar 1 vídeo por formato com régua combinada antes, ler por dados e decidir (repetir, campeão, matar). Use quando ele pedir "testar formato novo", "achar o que funciona", "varredura", "o que está em alta", "analisa esse canal/vídeo", "validar canal", ou antes de produzir um lote.
---

# Encontrar o que funciona num canal

Princípio: **a gente não sabe o que funciona.** Formato, tema e título são hipóteses; opinião (minha, do dono ou de guru) não decide, a régua decide. Um degrau por vez.

## 0. Antes
- Foco: qual canal, qual língua, quantas frentes abertas. Frente nova com outra em teste = avisar em 1 linha.
- Base do canal: mediana dos últimos ~20 (não a média), posts comparados na mesma idade (7 dias), testes já feitos (`TESTES-CANAL_A.md`).

## 1. Varrer LARGO (formato não é tema)
- 25+ formatos, PT/EN/ES, sempre **mediana e máximo** dos ~20 últimos, nunca só o hit. Canal novo (até 90 dias) com views desproporcionais = sinal.
- Marcar nascendo / pico / caindo. Dizer o que falhou (captcha, login, 429: parar a via; sem cookie).

## 2. Par hit × fraco da MESMA conta
Isola a conta e parte do estilo. Baixar os dois e a transcrição; apagar os vídeos depois.
1. `python scripts/medir_quadros.py video.mkv saida.json` (feito para 16:9; para 9:16 inverter 480×270 e os centros): cortes/min, plano mediano, câmera parada %, movimento local, congelado %.
2. Prancha: 1 quadro/s no 1º minuto, 1 a cada 8 s no resto; 30 fps só nos 3 s iniciais e nas transições.
3. Declarar: quadros medidos × vistos; som ouvido ou não.

## 3. Dissecar
| camada | perguntas |
|---|---|
| embalagem | título, thumb, promessa; a fraca usa a mesma? (se usa, ela não explica) |
| abertura | ação ou explicação? o poder/conflito é PROVADO em 10 s? o que muda na tela em 3 s? |
| roteiro | regra, limite, "na 1ª vez… agora…", vitória que cria problema, virada, caráter no clímax, eco |
| edição | zonas fixas, 1 ideia por tela, cena que evolui, transição, legenda, HUD |
| tema | memória coletiva? dor universal? cabe na outra língua? |

Saída: o que SEPARA o hit do fraco e o que os dois têm (isso não explica). Correlação, amostra pequena, viés de sobrevivência. Copiar estrutura; nunca arte, nomes, cenas ou título.

## 4. Nota do formato (0–10)
Prova 30 · novidade na língua 20 · custo por código 20 · estoque de ideias 20 · risco 10 (inautêntico, direitos, violência, política, isca).

## 5. Testar
- **1 vídeo por formato**, com 1ª frase, 1º quadro e sinal escritos ANTES. Até 2 por dia, 4 h entre posts, nada duplicado na mesma conta.
- Roteiro passa no Portão com leitor frio que não escreveu; nota menor vale; reprovado não gasta crédito. Mostrar custo antes. Agendar só com "pode agendar".
- Mudar formato E tema juntos acha sinal, não explica causa.

## 6. Ler (48 h e 7 dias)
- YouTube Shorts (exemplo com base ~2,3 mil; use a mediana da SUA conta): 2× = fazer mais 2; 5× = campeão, 3 variações; abaixo de 0,5× = uma nova tentativa com outro tema; 2 de 2 abaixo = descarta. TikTok (exemplo com base ~129): 260 repete, 1.000 fura o teto. Recalcular a base a cada leitura.
- Retenção: % aos 2 s (DIAMANTE 65%, Pilha ~47%), tempo médio, curva, % Para você. "A maioria saiu em 0:01" aparece até em hit: não é régua. ~200 views = ±7 pontos.
- Longo: Test & Compare (3 opções, ganha tempo assistido), 30 s iniciais, regiões do público, bloco de 4 vídeos.
- Separar sempre **MEDI / LI / INFIRO / NÃO SEI**. Um vídeo nunca é prova.

## 7. Decidir e registrar
Repetir, campeão (70% variações reais, 30% novos), matar (2 de 2) ou refazer o gancho. Anotar em `TESTES-CANAL_A.md` ou `CANAL.md` com o motivo. Errou? Corrigir a regra na hora e dizer ao dono.

## Armadilhas já pagas
- Ir fundo em 1 canal em vez de varrer; confundir hit com mediana; alegação virar regra; mudar 3 coisas no teste; postar várias por dia e não ler; prometer 12 min e entregar 8; culpar a conta antes de olhar a retenção; validar uma abertura pela tabela sem ver o print.
- Fora: conta comprada, VPN ou identidade falsa, view paga, isca, reupload, política, sangue, sexual, família "morrer/die" (ver `REGRAS-PALAVRAS.md`).

Referências: `referencias/varredura-formatos-2026-11-24/` (40 formatos, 12 pares, testes T1–T8), `short-zil04-2026-11-24/` (estilo limpo), `imagina-so-2026-11-24/` (stickman), `estudo-ganchos-2026-11-23/`.
