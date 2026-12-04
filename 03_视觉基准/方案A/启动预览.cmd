@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动 韬沃 BBC 多商户商城系统｜视觉基准方案 A（端口 4101）...
start "" "http://127.0.0.1:4101/admin.html"
node server.mjs
