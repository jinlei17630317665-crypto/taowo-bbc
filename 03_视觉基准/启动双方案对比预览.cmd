@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动 韬沃 BBC 多商户商城系统｜双视觉方案对比预览（端口 4100）...
start "" "http://127.0.0.1:4100/"
node preview_ab_server.mjs
