#!/bin/bash
# Двойной клик: все WAV из папки tracks → MP3 320 kbps (рядом, в той же папке) + список js/originals-files.js.
# WAV НЕ удаляются — это мастера. Уже сконвертированные (MP3 новее WAV) пропускаются.
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { echo "Нет ffmpeg: brew install ffmpeg"; exit 1; }
mkdir -p tracks
slug(){ printf '%s' "$1" | LC_ALL=C tr 'A-Z' 'a-z' | LC_ALL=C sed -E 's/[^a-z0-9_-]+/-/g; s/^-+//; s/-+$//'; }
fmt(){ python3 -c "t=int(float('$1')+.5);h,m,s=t//3600,t%3600//60,t%60;print(f'{h}:{m:02d}:{s:02d}' if h else f'{m}:{s:02d}')"; }
out="/* пишется скриптом convert-tracks.command — руками не править */
window.ORIGINAL_FILES = ["
first=1
while read -r f; do
  name="${f%.*}"; n="$(slug "$name")"; [ -z "$n" ] && n="track-$RANDOM"
  mp3="tracks/$n.mp3"
  if [ ! -f "$mp3" ] || [ "tracks/$f" -nt "$mp3" ]; then
    echo "→ $f"
    ffmpeg -nostdin -v error -y -i "tracks/$f" -vn -c:a libmp3lame -b:a 320k "$mp3.part.mp3" && mv "$mp3.part.mp3" "$mp3" || { echo "  ошибка: $f"; continue; }
  fi
  dw=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "tracks/$f")
  dm=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$mp3")
  ok=$(python3 -c "print(1 if abs($dw-$dm)<0.5 else 0)")
  [ "$ok" = 1 ] || { echo "  длительность не совпала: $f"; continue; }
  title=$(printf '%s' "$name" | sed 's/\\/\\\\/g; s/"/\\"/g')
  [ $first = 1 ] || out="$out,"
  out="$out
  {\"file\":\"$mp3\",\"title\":\"$title\",\"len\":\"$(fmt "$dm")\"}"
  first=0
done < <(ls tracks | grep -iE '\.wav$' | sort)
printf '%s\n];\n' "$out" > js/originals-files.js
echo "Готово: $(grep -c '"file"' js/originals-files.js) трек(ов) в js/originals-files.js"
