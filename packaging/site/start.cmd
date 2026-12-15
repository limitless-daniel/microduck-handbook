@echo off
chcp 65001 >nul
cd /d "%~dp0"
title MicroDuck 手搓手册 · 本地预览

if not exist "index.html" (
  echo 找不到 index.html。请确认已完整解压压缩包，并在 site 目录里运行本脚本。
  pause
  exit /b 1
)

where node >nul 2>nul
if not errorlevel 1 (
  echo 使用 Node.js 启动本地服务……
  node serve.mjs 4173
  pause
  exit /b
)

where py >nul 2>nul
if not errorlevel 1 (
  echo 使用 Python 启动本地服务……
  py -3 serve.py 4173
  pause
  exit /b
)

where python >nul 2>nul
if not errorlevel 1 (
  echo 使用 Python 启动本地服务……
  python serve.py 4173
  pause
  exit /b
)

echo 未检测到 Node.js 或 Python，直接用浏览器打开离线页面……
start "" "index.html"
echo 提示：也可以把 site 文件夹上传到任意静态托管（见 DEPLOY.md）。
pause
