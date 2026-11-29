#!/bin/sh
# Prancha + medição de arte de uma comp de teste (N planos x SHOT q). Uso: sh scripts/arte_medir.sh COMP prefixo "q1,q2,..." 
# Gera stills em escala 1, um mp4 de 10 q por still (para o detalhe.py --yt), a prancha e o JSON.
COMP=$1; PRE=$2; FR=$3
mkdir -p "$(dirname "$PRE")"
COMP=$COMP REMOTION_TMP=E:/remotion-tmp node scripts/bridge-stills.mjs "${PRE}_" "$FR" 1 2>&1 | grep -E "^still|rror" 
LIST="${PRE}_list.txt"; : > "$LIST"; SH=""; i=0
for f in $(echo "$FR" | tr ',' ' '); do echo "file '$(basename ${PRE})_$f.jpg'" >> "$LIST"; echo "duration 0.3333" >> "$LIST"; SH="$SH$((i*10)),"; i=$((i+1)); done
echo "file '$(basename ${PRE})_$f.jpg'" >> "$LIST"; echo "duration 0.3333" >> "$LIST"; echo "file '$(basename ${PRE})_$f.jpg'" >> "$LIST"
( cd "$(dirname "$PRE")" && ffmpeg -y -v error -f concat -safe 0 -i "$(basename $LIST)" -vf "fps=30,format=yuv420p" -c:v libx264 -crf 14 "$(basename ${PRE}).mp4" )
python scripts/grid.py "${PRE}_grid.jpg" 4 $(for f in $(echo "$FR" | tr ',' ' '); do printf "%s " "${PRE}_$f.jpg"; done) >/dev/null
python scripts/detalhe.py "${PRE}.mp4" --yt --shots "${SH}$((i*10))" --json "${PRE}.json" | tail -12
