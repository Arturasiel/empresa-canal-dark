#!/usr/bin/env bash
# usage: scripts/analyze_reference.sh ref.mp4 outdir
# What Claude used to decode the references: metadata, scene cuts, loudness, 2 fps timestamped contact sheets,
# and 10 fps close-up strips of chosen windows (pass WINDOWS="0:1.6 5.2:1.6").
set -euo pipefail
V=$1; O=$2; mkdir -p "$O"
ffprobe -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate -of compact "$V" | tee "$O/meta.txt"
ffmpeg -i "$V" -vf "select='gt(scene,0.2)',showinfo" -vsync vfr -f null - 2>&1 | grep -o "pts_time:[0-9.]*" | sed 's/pts_time://' | tr '\n' ' ' > "$O/cuts.txt"; echo >> "$O/cuts.txt"
ffmpeg -i "$V" -af volumedetect -vn -f null - 2>&1 | grep -E "mean_volume|max_volume" > "$O/loudness.txt" || true
ffmpeg -v error -y -i "$V" -vf "fps=2,scale=216:-1,drawtext=text='%{pts\:hms}':x=4:y=4:fontsize=16:fontcolor=yellow:box=1:boxcolor=black,tile=8x3" "$O/sheet_%02d.jpg"
for w in ${WINDOWS:-}; do s=${w%%:*}; d=${w##*:}; ffmpeg -v error -y -ss "$s" -t "$d" -i "$V" -vf "fps=10,scale=240:-1,drawtext=text='%{pts\:flt}':x=5:y=5:fontsize=16:fontcolor=yellow:box=1:boxcolor=black,tile=8x2" -frames:v 1 "$O/zoom_$s.jpg"; done
echo "cuts: $(cat "$O/cuts.txt")"; ls "$O"
