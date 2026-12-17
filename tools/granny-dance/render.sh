#!/usr/bin/env bash
# Higgsfield で作ったブレイクダンスの動画を、起動の演出で使える形（images/kozuyu-onbachan/dance.mp4）にする
#   使い方: tools/granny-dance/render.sh <Higgsfield の mp4> [出力先]
# - 最初の止まっている所を切り、少し速くして、キビキビ踊らせる
# - 背景を真っ白にする（画面では mix-blend-mode: multiply で生成りの背景に重ねるため、白でないと四角く見える）
# - 最後の 1 枚の大きさと位置を front.webp に合わせる（止まった画像に切り替わったとき、跳ばないように）
# 数値は作った動画ごとに違う。最後の 1 枚と front.webp を重ねて見て決める（README.md）
set -euo pipefail
src=$1
out=${2:-"$(dirname "$0")/../../images/kozuyu-onbachan/dance.mp4"}
SKIP=${SKIP:-0.4}      # 最初に切る秒数
SPEED=${SPEED:-1.4}    # 速さ
SIZE=${SIZE:-663}      # 拡大したあとの一辺（出力は 640）
CROP_X=${CROP_X:-14}   # 拡大したあと、左から切る
CROP_Y=${CROP_Y:-7}    # 拡大したあと、上から切る
ffmpeg -v error -y -ss "$SKIP" -i "$src" -an \
  -vf "setpts=PTS/${SPEED},scale=${SIZE}:${SIZE}:flags=lanczos,crop=640:640:${CROP_X}:${CROP_Y},colorlevels=rimax=0.94:gimax=0.94:bimax=0.94,fps=30,format=yuv420p" \
  -c:v libx264 -preset slow -crf 25 -movflags +faststart "$out"
ls -la "$out"
