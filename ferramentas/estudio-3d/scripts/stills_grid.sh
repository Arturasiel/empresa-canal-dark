#!/usr/bin/env bash
# Uso: bash scripts/stills_grid.sh <sandbox> <Comp> <pasta/prefixo> <grade.jpg> <cols> <quadros,separados,por,virgula> [escala]
set -e
BRIDGE_ENTRY=src/sandboxes/$1/index.tsx COMP=$2 REMOTION_TMP=E:/remotion-tmp node scripts/bridge-stills.mjs "$3" "$6" "${7:-0.33}" 2>&1 | tail -1
fs=""; for n in ${6//,/ }; do fs="$fs $3$n.jpg"; done
python scripts/grid.py "$4" "$5" $fs
