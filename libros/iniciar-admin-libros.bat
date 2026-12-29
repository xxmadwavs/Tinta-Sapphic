@echo off
cd /d "%~dp0"
title La Estanteria - Admin de libros
if not exist "admin-libros.html" (
  echo No encuentro admin-libros.html en esta carpeta.
  echo Pon este archivo en la misma carpeta que admin-libros.html.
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
echo El admin de libros se abre solo en unos segundos. Deja esta ventana abierta mientras trabajas.
echo.
start "" /min cmd /c "timeout /t 5 /nobreak >nul & start "" http://localhost:3001/admin-libros.html"
call npx --yes serve . -l 3001
pause
