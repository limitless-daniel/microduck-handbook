@echo off
chcp 65001 >nul
cd /d "%~dp0"
title MicroDuck 手搓手册 · 本地服务

where node >nul 2>nul
if errorlevel 1 (
  echo 未检测到 Node.js，改用浏览器直接打开离线单文件……
  if exist "dist\index.html" (
    start "" "dist\index.html"
  ) else (
    echo 找不到 dist\index.html，请先安装 Node.js 并运行 npm install ^&^& npm run build。
    pause
  )
  exit /b
)

if not exist "dist\index.html" (
  echo 首次使用，正在构建离线页面……
  call npm install
  call npm run build
)

node serve.mjs 4173
pause
