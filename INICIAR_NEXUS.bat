@echo off
setlocal
cd /d "%~dp0"
title Cosmic Nexus Infinity
echo.
echo  ==============================================
echo       COSMIC NEXUS INFINITY - THREE.JS
echo  ==============================================
echo.
where py >nul 2>nul
if %errorlevel%==0 (
  start "" "http://localhost:5500"
  py -m http.server 5500
  goto :eof
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://localhost:5500"
  python -m http.server 5500
  goto :eof
)
echo No se encontro Python. Instala Python 3 y marca "Add Python to PATH".
pause
