#!/bin/sh
# From the portfolio directory, pass the render folder and optionally "covers" or "server".
set -eu
src="${1:?Supply the render directory}"
server="server-0 server-1 server-2 server-3"
covers="quantniti quizgenai guardian-ai brain-mri"
case "${2:-all}" in
  server) names="$server" ;;
  covers) names="$covers" ;;
  all) names="$server $covers" ;;
  *) echo "Expected server, covers or all" >&2; exit 1 ;;
esac
mkdir -p public/images
for name in $names
do
  case "$name" in
    server-*) quality=92 ;;
    *) quality=85 ;;
  esac
  convert "$src/$name.png" -define webp:method=6 -quality "$quality" "public/images/$name.webp"
  convert "$src/$name.png" -resize 800x -define webp:method=6 -quality "$quality" "public/images/$name-800.webp"
done
