@echo off
title MegaMU Boss Tracker - Servidor Online
color 0b
cls
echo =========================================================
echo       MEGAMU BOSS TRACKER - SERVIDOR OFICIAL
echo =========================================================
echo.
echo [1/2] Iniciando o servidor local (Porta 3000)...
start /b node server.js
timeout /t 2 /nobreak >nul

echo [2/2] Gerando link publico seguro na nuvem (Cloudflare)...
start /b .\cloudflared.exe tunnel --url http://localhost:3000

echo.
echo =========================================================
echo   SISTEMA NO AR COM SUCESSO!
echo   Acesse localmente em: http://localhost:3000
echo =========================================================
echo.
echo Para fechar o servidor, basta fechar esta janela.
pause
