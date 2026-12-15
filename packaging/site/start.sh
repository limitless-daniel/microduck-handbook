#!/usr/bin/env bash
# 在 macOS / Linux 上启动本地预览。用法：bash start.sh
set -e
cd "$(dirname "$0")"

if [ ! -f index.html ]; then
  echo "找不到 index.html。请确认已完整解压，并在 site 目录里运行本脚本。"
  exit 1
fi

PORT="${PORT:-4173}"

if command -v node >/dev/null 2>&1; then
  echo "使用 Node.js 启动本地服务…"
  exec node serve.mjs "$PORT"
fi

if command -v python3 >/dev/null 2>&1; then
  echo "使用 Python 3 启动本地服务…"
  exec python3 serve.py "$PORT"
fi

echo "未检测到 Node.js 或 Python，直接用浏览器打开 index.html…"
if command -v open >/dev/null 2>&1; then
  open index.html
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open index.html
else
  echo "请手动用浏览器打开：$(pwd)/index.html"
fi
