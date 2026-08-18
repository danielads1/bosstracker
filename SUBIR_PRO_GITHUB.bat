@echo off
title MegaMU Boss Tracker - Publicar no GitHub e Nuvem
color 0a
cls
echo =========================================================
echo    MEGAMU BOSS TRACKER - DEPLOY 24/7 NA NUVEM
echo =========================================================
echo.
echo Este assistente vai preparar seu projeto para ficar
echo online 24h por dia no Render.com (100%% Gratuito).
echo.
set /p REPO_URL="Cole o link do seu repositorio GitHub (ex: https://github.com/usuario/megamu-tracker.git): "

if "%REPO_URL%"=="" (
    echo Nenhum link informado. Operacao cancelada.
    pause
    exit /b
)

echo.
echo [1/4] Inicializando Git...
git init
git branch -M main

echo [2/4] Adicionando todos os arquivos...
git add .

echo [3/4] Criando commit da versao oficial...
git commit -m "MegaMU Boss Tracker com Hall da Fama e Banco Historico"

echo [4/4] Enviando para o GitHub...
git remote remove origin >nul 2>&1
git remote add origin %REPO_URL%
git push -u origin main --force

echo.
echo =========================================================
echo  PROJETO ENVIADO COM SUCESSO PARA O GITHUB!
echo =========================================================
echo.
echo Agora para deixar online 24h:
echo 1. Acesse: https://render.com (Entrar com GitHub)
echo 2. Clique em "New +" -> "Web Service"
echo 3. Escolha seu repositorio e clique em "Deploy"!
echo.
pause
