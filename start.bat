@echo off
setlocal
cd /d "%~dp0"
title GLASS STUDIO
color 0B
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale a versao LTS em https://nodejs.org/
  pause
  exit /b 1
)
if not exist package.json (
  echo package.json nao encontrado. Extraia a pasta completa do projeto.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Instalando dependencias...
  call npm install
  if errorlevel 1 (
    echo Falha ao instalar dependencias.
    pause
    exit /b 1
  )
)
echo Iniciando Glass Studio...
start "" cmd /c "timeout /t 3 /nobreak >nul & start "" http://127.0.0.1:5173/"
call npm run dev -- --host 127.0.0.1
pause
