#!/bin/bash
# Двойной клик: пересобирает облегчённые копии фото (photo/web) и список js/photos.js по папке photo/
# Оригиналы не трогаются. bio_pic.* — только для раздела «Био», в полароиды не попадает.
cd "$(dirname "$0")"
mkdir -p photo/web
rm -f photo/web/*.jpg
# уменьшает до max px по длинной стороне (маленькие не увеличивает)
toweb(){ local src="$1" dst="$2" max="$3" q="$4" w h z
  w=$(sips -g pixelWidth "$src" | awk '/pixelWidth/{print $2}'); h=$(sips -g pixelHeight "$src" | awk '/pixelHeight/{print $2}')
  z=$(( w>h ? w : h )); [ "$z" -gt "$max" ] && z=$max
  sips -s format jpeg -s formatOptions "$q" -Z "$z" "$src" --out "$dst" >/dev/null 2>&1; }
slug(){ printf '%s' "$1" | LC_ALL=C tr 'A-Z' 'a-z' | LC_ALL=C sed -E 's/[^a-z0-9_-]+/-/g; s/^-+//; s/-+$//'; }
# фото для био
for f in photo/bio_pic.*; do
  [ -f "$f" ] && toweb "$f" photo/web/bio_pic.jpg 1400 80
done
# полароиды
out="/* список фото — пересобирается скриптом update-photos.command (w/h — размеры веб-копии) */
window.PHOTOS = ["
first=1
while read -r f; do
  n="$(slug "${f%.*}")"
  [ -z "$n" ] && n="photo-$RANDOM"
  toweb "photo/$f" "photo/web/$n.jpg" 1000 78 || continue
  w=$(sips -g pixelWidth "photo/web/$n.jpg" | awk '/pixelWidth/{print $2}')
  h=$(sips -g pixelHeight "photo/web/$n.jpg" | awk '/pixelHeight/{print $2}')
  [ $first = 1 ] || out="$out,"
  out="$out
  {\"src\":\"photo/web/$n.jpg\",\"w\":$w,\"h\":$h}"
  first=0
done < <(ls photo | grep -iE '\.(jpe?g|png|webp|heic)$' | grep -viE '^bio_pic\.' | sort)
printf '%s\n];\n' "$out" > js/photos.js
echo "Готово: $(grep -c '"src"' js/photos.js) фото + bio_pic"
