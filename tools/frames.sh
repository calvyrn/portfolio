#!/usr/bin/env bash
# Turn a short continuous clip into scroll-scrub frames.
# usage: tools/frames.sh clip.mp4 out_dir [count=150] [width=1600] [quality=78]
set -euo pipefail
in=$1; out=$2; n=${3:-150}; w=${4:-1600}; q=${5:-78}
mkdir -p "$out"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
fps=$(python3 -c "print(round($n/$dur,4))")
ffmpeg -v error -y -i "$in" -vf "fps=$fps,scale=$w:-2:flags=lanczos" -c:v libwebp -quality "$q" -compression_level 6 "$out/f_%04d.webp"
mw=$((w*55/100)); mkdir -p "$out/m"
for f in "$out"/f_*.webp; do ffmpeg -v error -y -i "$f" -vf "scale=$mw:-2" -c:v libwebp -quality "$q" "$out/m/$(basename "$f")"; done
echo "$(ls "$out"/f_*.webp | wc -l) frames, $(du -sh "$out" | cut -f1)"
