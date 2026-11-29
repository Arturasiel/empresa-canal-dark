# Acervo livre: vídeo e imagem da internet sem dor de cabeça (25/11/2026)

Pedido do dono: "criar sempre não precisa". Meta no CANAL_C: ~25 clipes novos, 250 a 300 créditos por vídeo (era ~936); ver iris.md.

## Regra de bolso: o que é de quem
| Licença | Pode monetizar? | Crédito? | Usamos? |
|---|---|---|---|
| CC0 / domínio público (USGS, NPS, muita coisa do Commons) | sim | cortesia | **sim, 1ª escolha** |
| Pexels, Pixabay, Coverr (arquivo grátis) | sim | não | **sim** |
| CC BY | sim | **obrigatório** (título, autor, link, licença) na descrição | sim, poucos |
| NASA | uso editorial/educativo; nada de parecer endosso, sem logo, cuidado com pessoa | citar NASA | sim, caso a caso |
| CC BY-SA | a obra adaptada pode ter que sair com a mesma licença | obrigatório | **não** |
| NC, ND, "uso editorial", sem licença escrita | não | | **nunca** |
| Vídeo de outro canal do YouTube, Google Imagens, TikTok, filme, documentário | não | | **nunca**, mesmo dando crédito |
Mixkit: a licença é por arquivo (existe "Restricted"); ler antes. Videvo: página redirecionou, não lida; não usar.

## YouTube (página de políticas de monetização, lida 25/11)
- Reaproveitar sem mudança substancial ou sem narração própria = conteúdo reutilizado, **mesmo com permissão do autor**. Com história, narração e edição próprias, pode.
- Slideshow de imagem com pouca narração não monetiza.
- Licença livre não impede reivindicação errada do Content ID: por isso guardamos a prova.

## Receita (CANAL_C e canal dark)
1. **Nosso** (Flow): o bicho-herói, bicho extinto e tudo dos primeiros 60 s.
2. **Acervo:** vulcão, mar, floresta, gelo, céu, espaço, recife. Só o que existe hoje; bicho extinto não existe em acervo.
3. **Código:** mapa, placar, régua, gráfico; foto com câmera 2,5D.
4. Teto: **até ~30% do tempo** em acervo, cada plano ≤ 6 s, nunca 3 seguidos (régua nossa, não é regra do YouTube).
5. **Transformar sempre:** corte novo, velocidade, cor da nossa paleta, grão, vinheta, som e legenda nossos.
6. Conferir a época (sem cerca, estrada, gente, bicho errado), marca d'água/logo fora do quadro e nitidez em 1080p.
7. Gente reconhecível, criança, marca, animal ferido: fora.
8. Áudio do clipe: sempre descartado.

## Ferramenta: `scripts/acervo.py`
```
python scripts/acervo.py busca "lava flow"            # vídeo; prancha em _acervo/busca.jpg
python scripts/acervo.py busca "Hippopotamus" --foto
python scripts/acervo.py baixa 7 "PASTA/DO/VIDEO/acervo"   # baixa + CREDITOS.csv (autor, licença, página, data)
```
- Busca em Commons, NASA e Openverse, sem conta. Descarta sozinho BY-SA, NC, ND e licença vazia.
- Buscar em inglês; pra bicho, o nome científico acha melhor.
- Pexels e Pixabay (os melhores pra paisagem) exigem chave grátis: o **o dono** cria a conta e põe em variável de ambiente `PEXELS_API_KEY` e `PIXABAY_API_KEY` (nunca no chat nem em arquivo do projeto). Limites: Pexels 200/hora; Pixabay 100/min, sem baixar em massa, e a versão em resolução máxima de FOTO exige aprovação. Os dois pedem mostrar de onde veio: o CREDITOS.csv + linha na descrição resolvem.
- Antes de usar, abrir a página do arquivo e conferir a licença (o catálogo pode errar). Tirar print da página = prova.

## Teste de hoje (exemplos na pasta `_acervo/`)
- Lava: 17 de 30 vídeos do Commons em domínio público; peguei um do USGS e fiz um plano (`teste/plano-lava.mp4`).
- Recife: muito vídeo CC BY (científico, nem sempre bonito). Floresta: fraco no Commons (satélite e aula), precisa Pexels/Pixabay. Crocodilo: boas fotos em alta; vídeo quase só BY-SA.

Fontes: pexels.com/license · pixabay.com/service/license-summary · coverr.co/license · nasa.gov/nasa-brand-center/images-and-media · commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia/licenses · creativecommons.org/faq (parcial) · support.google.com/youtube/answer/1311392

## Dinossauro e bicho extinto (teste de 25/11)
- **Ilustração (Commons, quase tudo CC BY):** Spinosaurus, T. rex, Deinosuchus e Dunkleosteus com imagem grande (vários em 4.000 px ou mais). Estilos misturados: serve pra ficha, régua e "reconstrução", não pra se passar pelo nosso visual realista. Fósseis e esqueletos (CC0/CC BY): ótimos pra prova.
- **Modelo 3D animado (Sketchfab, filtro CC0/CC BY):** tem T. rex, Spinosaurus, Megalodon, Titanoboa, Dunkleosteus. Dá pra animar no nosso estúdio 3D. Baixar exige conta (do dono). **Cuidado:** muita cópia de jogo/filme com licença "CC BY" falsa (ex.: títulos com "JWA", "HSE", "Sea of Thieves", "Indominus"). Se o nome ou a cara lembra jogo/filme, fora.
- **Vídeo:** quase nada útil no Commons (notícia, filme mudo). Não achei filmagem pronta.
- Nenhuma licença do autor garante que ele é mesmo o autor: conferir o perfil e a página.
