#!/bin/sh
# 사용: sh shot.sh 페이지 저장이름 가로 세로 [배경]
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; D="$(cd "$(dirname "$0")" && pwd -W)"
timeout ${6:-100} "$E" --headless=new --no-first-run --user-data-dir="$TEMP/bt-edge-$2" --allow-file-access-from-files --enable-unsafe-swiftshader --hide-scrollbars --default-background-color=${5:-00000000} --window-size=$3,$4 --screenshot="$D/$2.png" "file:///$D/$1$7" 2>&1 | grep -E "written|ERROR.*GL" | head -5
