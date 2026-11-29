# Motion Edit Pack — pro Claude Code

Tudo que aprendi das referências (2 Pinterest motion, 3 Klickpin, o antes/depois do Ultimate Editors e os teus 3 CTVs) num sistema reaproveitável em HyperFrames + Higgsfield.

## O que tem aqui
- `SKILL.md`: a skill. Copia pra `.claude/skills/motion-edit-hyperframes/SKILL.md` no teu projeto (ou em `~/.claude/skills/`) e leva junto as pastas `references/`, `scripts/` e `templates/`.
- `references/`:
  - `style-dna.md`: as 7 referências decodificadas (cores, fontes, layout, motion, transições).
  - `pacing-and-layout.md`: os números (tempo por palavra, ritmo, zonas seguras do 9:16, regras do meio a meio).
  - `sound-design.md`: método do Joseph (whoosh, textura, riser) + níveis.
  - `asset-prompts.md`: prompts do Higgsfield que funcionaram (cutouts, b-roll, voz PT-BR) e custos.
  - `hyperframes-notes.md`: setup, as regras que deram erro e o loop lint → snapshot → render.
- `templates/primos/`: o vídeo de teste inteiro.
  - `gen.py`: gera o projeto HyperFrames, com 10 cenas e 33 SFX.
  - `STORYBOARD.md`: o roteiro cena a cena.
  - `data/`: tempos das falas e as URLs dos assets no Higgsfield.
- `scripts/`:
  - `build_vo.py`: junta as falas com respiro curto.
  - `transcribe_words.py`: tempo de cada palavra.
  - `fetch_assets.sh`: baixa os assets.
  - `analyze_reference.sh`: decodifica uma referência nova.
  - `align_edit_to_raw.py`: descobre os cortes comparando bruto e editado.
  - `contact_sheet.py` e `make_grain.py`
- `legacy/remotion-kit.tsx`: o kit Remotion da primeira skill, caso prefira Remotion.

## Rodar o template na tua máquina
```bash
mkdir primos && cp templates/primos/gen.py primos/ && cd primos
bash ../scripts/fetch_assets.sh ../templates/primos/data/assets.json .
python3 ../scripts/build_vo.py assets/vo --long-gap-after 1,5,6,8   # gera assets/vo/vo.wav + lines.json
python3 ../scripts/transcribe_words.py assets/vo/vo.wav assets/vo/words.json --lang pt
python3 ../scripts/make_grain.py assets/img/grain.png
python3 gen.py && npx hyperframes lint && npx hyperframes preview
npx hyperframes render --quality delivery --output out/primos.mp4
```

## Instalar as skills oficiais do HyperFrames no Code
```bash
git clone --depth 1 https://github.com/heygen-com/hyperframes /tmp/hf && cp -r /tmp/hf/skills/* ~/.claude/skills/
```
