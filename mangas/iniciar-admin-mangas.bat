@echo off
cd /d "%~dp0"
title GL Panels - Admin de mangas
if not exist "admin-mangas.html" (
  echo No encuentro admin-mangas.html en esta carpeta.
  echo Pon este archivo en la misma carpeta que admin-mangas.html.
  echo.
  pause
  exit /b
)
where npx >nul 2>nul
if errorlevel 1 (
  echo Falta Node.js en este ordenador. Se descarga gratis en https://nodejs.org
  echo.
  pause
  exit /b
)
echo Iniciando el servidor local...
echo El admin de mangas se abre solo en unos segundos. Deja esta ventana abierta mientras trabajas.
echo.
start "" /min cmd /c "timeout /t 5 /nobreak >nul & start "" http://localhost:3000/admin-mangas.html"
call npx --yes serve . -l 3000
pause
