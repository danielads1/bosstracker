@echo off
cd /d "%~dp0"
title Boss Query

if not exist node_modules (
  echo Instalando dependencias pela primeira vez, aguarde...
  call npm install
  if errorlevel 1 (
    echo.
    echo Falha ao instalar as dependencias. Verifique se o Node.js esta instalado.
    pause
    exit /b 1
  )
)

echo Iniciando Boss Query...
start "" http://localhost:3000
call npm start

echo.
echo O servidor foi encerrado ou nao conseguiu iniciar. Veja a mensagem acima.
pause
